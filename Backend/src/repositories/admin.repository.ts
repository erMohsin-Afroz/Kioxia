
import { prisma } from "../config/database.js";

const completedUserWhere = {
  role: "USER",
  registrationStatus: "COMPLETED",
};

// -----------------------------------------------------
// ADMIN DASHBOARD
// -----------------------------------------------------

export const getAdminDashboardRecords = async (
  startDate: Date,
  endDate: Date,
) => {
  const [
    totalRegistrations,
    feedbackAggregate,
    ratingGroups,
    registrationRecords,
    recentRegistrations,
    birthdayUsers,
  ] = await Promise.all([
    prisma.user.count({
      where: completedUserWhere,
    }),

    prisma.feedback.aggregate({
      _count: {
        _all: true,
      },
      _avg: {
        rating: true,
      },
    }),

    prisma.feedback.groupBy({
      by: ["rating"],
      _count: {
        _all: true,
      },
    }),

    prisma.user.findMany({
      where: {
        ...completedUserWhere,
        createdAt: {
          gte: startDate,
          lt: endDate,
        },
      },
      select: {
        createdAt: true,
      },
    }),

    prisma.user.findMany({
      where: completedUserWhere,
      orderBy: {
        createdAt: "desc",
      },
      take: 10,
      select: {
        id: true,
        name: true,
        email: true,
        mobile: true,
        createdAt: true,
      },
    }),

    prisma.user.findMany({
      where: completedUserWhere,
      select: {
        id: true,
        name: true,
        dateOfBirth: true,
      },
    }),
  ]);

  return {
    totalRegistrations,
    feedbackResponses: feedbackAggregate._count._all,
    averageRating: feedbackAggregate._avg.rating,

    ratingDistribution: ratingGroups.map((item) => ({
      rating: item.rating,
      count: item._count._all,
    })),

    registrationRecords,
    recentRegistrations,
    birthdayUsers,
  };
};

// -----------------------------------------------------
// REGISTERED USERS LIST
// -----------------------------------------------------

interface GetAdminUsersInput {
  page: number;
  limit: number;
  search: string;
}

export const getAdminUsersRecords = async ({
  page,
  limit,
  search,
}: GetAdminUsersInput) => {
  const where = {
    ...completedUserWhere,
    ...(search
      ? {
          OR: [
            { name: { contains: search } },
            { email: { contains: search } },
            { mobile: { contains: search } },
          ],
        }
      : {}),
  };

  const [
    totalRegisteredUsers,
    filteredTotal,
    users,
  ] = await prisma.$transaction([
    prisma.user.count({
      where: completedUserWhere,
    }),

    prisma.user.count({
      where,
    }),

    prisma.user.findMany({
      where,
      orderBy: {
        createdAt: "desc",
      },
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        name: true,
        email: true,
        mobile: true,
        createdAt: true,
        emailVerifiedAt: true,
      },
    }),
  ]);

  return {
    users,
    totalRegisteredUsers,
    filteredTotal,
  };
};

// -----------------------------------------------------
// SINGLE REGISTERED USER DETAILS
// -----------------------------------------------------

export const getAdminUserRecordById = async (id: string) => {
  return prisma.user.findFirst({
    where: {
      id,
      ...completedUserWhere,
    },
    select: {
      id: true,
      name: true,
      email: true,
      mobile: true,
      age: true,
      dateOfBirth: true,
      gender: true,
      role: true,
      registrationStatus: true,
      emailVerifiedAt: true,
      createdAt: true,

      address: {
        select: {
          addressLine1: true,
          addressLine2: true,
          landmark: true,
          city: true,
          state: true,
          postalCode: true,
          country: true,
        },
      },

      feedbacks: {
        orderBy: {
          createdAt: "desc",
        },
        select: {
          id: true,
          rating: true,
          category: true,
          message: true,
          createdAt: true,
        },
      },
    },
  });
};

// -----------------------------------------------------
// ADMIN FEEDBACK LIST
// GET /api/v1/admin/feedback
// -----------------------------------------------------

interface GetAdminFeedbackInput {
  page: number;
  limit: number;
  search: string;
  category: string;
  rating: number | null;
}

export const getAdminFeedbackRecords = async ({
  page,
  limit,
  search,
  category,
  rating,
}: GetAdminFeedbackInput) => {
  const where = {
    ...(category ? { category } : {}),
    ...(rating !== null ? { rating } : {}),
    ...(search
      ? {
          OR: [
            {
              message: {
                contains: search,
              },
            },
            {
              category: {
                contains: search,
              },
            },
            {
              user: {
                is: {
                  name: {
                    contains: search,
                  },
                },
              },
            },
            {
              user: {
                is: {
                  email: {
                    contains: search,
                  },
                },
              },
            },
            {
              user: {
                is: {
                  mobile: {
                    contains: search,
                  },
                },
              },
            },
          ],
        }
      : {}),
  };

  const [
    totalFeedback,
    filteredTotal,
    aggregate,
    feedbacks,
  ] = await prisma.$transaction([
    // Total feedback without filters.
    prisma.feedback.count(),

    // Total feedback after applying filters.
    prisma.feedback.count({
      where,
    }),

    // Overall average rating.
    prisma.feedback.aggregate({
      _avg: {
        rating: true,
      },
    }),

    // Paginated feedback with user details.
    prisma.feedback.findMany({
      where,
      orderBy: {
        createdAt: "desc",
      },
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        rating: true,
        category: true,
        message: true,
        createdAt: true,

        user: {
          select: {
            id: true,
            name: true,
            email: true,
            mobile: true,
          },
        },
      },
    }),
  ]);

  return {
    feedbacks,
    totalFeedback,
    filteredTotal,
    averageRating: aggregate._avg.rating,
  };
};

// -----------------------------------------------------
// PERMANENT USER DELETE
// -----------------------------------------------------

export const permanentlyDeleteAdminUser = async (
  id: string,
) => {
  return prisma.user.deleteMany({
    where: {
      id,
      ...completedUserWhere,
    },
  });
};


// -----------------------------------------------------
// PERMANENT FEEDBACK DELETE
// -----------------------------------------------------

export const permanentlyDeleteAdminFeedback = async (
  id: string,
) => {
  return prisma.feedback.deleteMany({
    where: {
      id,
    },
  });
};


// -----------------------------------------------------
// EXPORT ALL REGISTERED USERS FOR CSV
// -----------------------------------------------------

interface ExportAdminUsersInput {
  search: string;
}

export const getAdminUsersExportRecords = async ({
  search,
}: ExportAdminUsersInput) => {
  const where = {
    ...completedUserWhere,
    ...(search
      ? {
          OR: [
            { name: { contains: search } },
            { email: { contains: search } },
            { mobile: { contains: search } },
          ],
        }
      : {}),
  };

  return prisma.user.findMany({
    where,
    orderBy: {
      createdAt: "desc",
    },
    select: {
      id: true,
      name: true,
      email: true,
      mobile: true,
      age: true,
      dateOfBirth: true,
      gender: true,
      role: true,
      registrationStatus: true,
      emailVerifiedAt: true,
      createdAt: true,

      address: {
        select: {
          addressLine1: true,
          addressLine2: true,
          landmark: true,
          city: true,
          state: true,
          postalCode: true,
          country: true,
        },
      },
    },
  });
};
