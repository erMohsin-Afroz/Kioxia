
import { prisma } from "../config/database.js";

export const findAddressByUserId = async (
  userId: string,
) => {
  return prisma.address.findUnique({
    where: { userId },
  });
};

export const updateAddressByUserId = async (
  userId: string,
  data: {
    addressLine1?: string;
    addressLine2?: string | null;
    landmark?: string | null;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
  },
) => {
  return prisma.address.update({
    where: { userId },
    data,
  });
};
