import { prisma } from "../config/database.js";

export interface GuestInput {
  name: string;
  mobile: string;
  email: string;
  age: number;
  dateOfBirth: Date;
  gender: string;
  addressLine1: string;
  addressLine2?: string | null;
  landmark?: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

interface GetGuestRecordsParams {
  page: number;
  limit: number;
  search: string;
  status: string;
}

// Normalize values before database operations.
const normalizeMobile = (mobile: string) => mobile.trim();

const normalizeEmail = (email: string) => email.trim().toLowerCase();

const normalizeName = (name: string) => name.trim();

// Create a new guest invitation.
export const createGuestRecord = (data: GuestInput) =>
  prisma.guestInvitation.create({
    data: {
      ...data,
      name: normalizeName(data.name),
      mobile: normalizeMobile(data.mobile),
      email: normalizeEmail(data.email),
      status: "INVITED",
    },
  });

// Find guest invitation by ID.
export const findGuestById = (id: string) =>
  prisma.guestInvitation.findUnique({
    where: { id },
  });

// Find guest using mobile number or email.
export const findGuestByMobileOrEmail = (
  mobile: string,
  email: string,
) =>
  prisma.guestInvitation.findFirst({
    where: {
      OR: [
        { mobile: normalizeMobile(mobile) },
        { email: normalizeEmail(email) },
      ],
    },
  });

// Get paginated guest records with statistics.
export const getGuestRecords = async ({
  page,
  limit,
  search,
  status,
}: GetGuestRecordsParams) => {
  const normalizedSearch = search.trim();

  const where = {
    ...(status ? { status } : {}),
    ...(normalizedSearch
      ? {
          OR: [
            { name: { contains: normalizedSearch } },
            { mobile: { contains: normalizedSearch } },
            { email: { contains: normalizedSearch } },
          ],
        }
      : {}),
  };

  const [
    totalGuests,
    registeredGuests,
    filteredTotal,
    guests,
  ] = await prisma.$transaction([
    // Total guest invitations.
    prisma.guestInvitation.count(),

    // Guests who completed registration.
    prisma.guestInvitation.count({
      where: {
        status: "REGISTERED",
      },
    }),

    // Total records matching current filters.
    prisma.guestInvitation.count({
      where,
    }),

    // Paginated guest records.
    prisma.guestInvitation.findMany({
      where,
      orderBy: {
        createdAt: "desc",
      },
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  return {
    totalGuests,
    registeredGuests,
    filteredTotal,
    guests,
  };
};

// Get all guest records for CSV export.
export const getAllGuestRecords = (search = "") => {
  const normalizedSearch = search.trim();

  return prisma.guestInvitation.findMany({
    where: normalizedSearch
      ? {
          OR: [
            { name: { contains: normalizedSearch } },
            { email: { contains: normalizedSearch } },
            { mobile: { contains: normalizedSearch } },
          ],
        }
      : {},
    orderBy: {
      createdAt: "desc",
    },
  });
};

// Update guest invitation details.
export const updateGuestRecord = (
  id: string,
  data: Partial<GuestInput>,
) =>
  prisma.guestInvitation.update({
    where: { id },
    data: {
      ...data,
      ...(data.name !== undefined
        ? { name: normalizeName(data.name) }
        : {}),
      ...(data.mobile !== undefined
        ? { mobile: normalizeMobile(data.mobile) }
        : {}),
      ...(data.email !== undefined
        ? { email: normalizeEmail(data.email) }
        : {}),
    },
  });

// Delete guest invitation.
export const deleteGuestRecord = (id: string) =>
  prisma.guestInvitation.delete({
    where: { id },
  });

// Find an invited guest during registration.
export const findGuestForRegistration = (
  name: string,
  mobile: string,
) =>
  prisma.guestInvitation.findFirst({
    where: {
      name: {
        equals: normalizeName(name),
      },
      mobile: normalizeMobile(mobile),
      status: "INVITED",
      claimedUserId: null,
    },
  });

// Claim guest invitation against the newly created User.
export const claimGuestInvitation = (
  guestId: string,
  userId: string,
) =>
  prisma.guestInvitation.updateMany({
    where: {
      id: guestId,
      status: "INVITED",
      claimedUserId: null,
    },
    data: {
      claimedUserId: userId,
    },
  });

// Mark guest as registered after successful registration.
export const markGuestRegistered = (userId: string) =>
  prisma.guestInvitation.updateMany({
    where: {
      claimedUserId: userId,
      status: "INVITED",
      otpVerifiedAt: {
        not: null,
      },
    },
    data: {
      status: "REGISTERED",
      registeredAt: new Date(),
    },
  });

// Find guest invitation linked to a User.
export const findGuestByClaimedUserId = (userId: string) =>
  prisma.guestInvitation.findUnique({
    where: {
      claimedUserId: userId,
    },
  });

// Mark guest OTP as verified after successful OTP verification.
export const markGuestOtpVerified = (userId: string) =>
  prisma.guestInvitation.updateMany({
    where: {
      claimedUserId: userId,
      status: "INVITED",
    },
    data: {
      otpVerifiedAt: new Date(),
    },
  });