
import { getAdminDashboardRecords } from "../repositories/admin.repository.js";

const DAY_IN_MS = 24 * 60 * 60 * 1000;

const getDateKey = (date: Date): string => {
  return [
    date.getUTCFullYear(),
    String(date.getUTCMonth() + 1).padStart(2, "0"),
    String(date.getUTCDate()).padStart(2, "0"),
  ].join("-");
};

const getUpcomingBirthday = (
  dateOfBirth: Date,
  today: Date,
): Date => {
  const month = dateOfBirth.getUTCMonth();
  const day = dateOfBirth.getUTCDate();

  let birthday = new Date(
    Date.UTC(
      today.getUTCFullYear(),
      month,
      day,
    ),
  );

  // If this year's birthday has passed,
  // calculate the next year's birthday.
  if (birthday.getTime() < today.getTime()) {
    birthday = new Date(
      Date.UTC(
        today.getUTCFullYear() + 1,
        month,
        day,
      ),
    );
  }

  return birthday;
};

export const getAdminDashboardData = async () => {
  const now = new Date();

  const today = new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate(),
    ),
  );

  // Seven calendar days including today.
  const startDate = new Date(
    today.getTime() - 6 * DAY_IN_MS,
  );

  const endDate = new Date(
    today.getTime() + DAY_IN_MS,
  );

  const records = await getAdminDashboardRecords(
    startDate,
    endDate,
  );

  // Prepare all seven days, including zero-registration days.
  const registrationCountMap = new Map<string, number>();

  for (const record of records.registrationRecords) {
    const dateKey = getDateKey(record.createdAt);

    registrationCountMap.set(
      dateKey,
      (registrationCountMap.get(dateKey) ?? 0) + 1,
    );
  }

  const registrationsLast7Days = Array.from(
    { length: 7 },
    (_, index) => {
      const date = new Date(
        startDate.getTime() + index * DAY_IN_MS,
      );

      const dateKey = getDateKey(date);

      return {
        date: dateKey,
        count: registrationCountMap.get(dateKey) ?? 0,
      };
    },
  );

  // Calculate birthdays in the next 30 days.
  const upcomingBirthdays = records.birthdayUsers
    .map((user) => {
      const nextBirthday = getUpcomingBirthday(
        user.dateOfBirth,
        today,
      );

      const daysUntilBirthday = Math.round(
        (nextBirthday.getTime() - today.getTime()) /
          DAY_IN_MS,
      );

      return {
        id: user.id,
        name: user.name,
        dateOfBirth: user.dateOfBirth.toISOString(),
        nextBirthday: nextBirthday.toISOString(),
        daysUntilBirthday,
      };
    })
    .filter(
      (birthday) =>
        birthday.daysUntilBirthday >= 0 &&
        birthday.daysUntilBirthday <= 30,
    )
    .sort(
      (a, b) =>
        a.daysUntilBirthday - b.daysUntilBirthday,
    );

  return {
    totalRegistrations: records.totalRegistrations,

    // Marketing consent field does not exist in the current schema.
    marketingOptIns: null,

    feedbackResponses: records.feedbackResponses,

    averageRating:
      records.averageRating === null
        ? null
        : Number(records.averageRating.toFixed(2)),

    // Always return all five ratings, including zero counts.
    ratingDistribution: [1, 2, 3, 4, 5].map((rating) => {
      const existing = records.ratingDistribution.find(
        (item) => item.rating === rating,
      );

      return {
        rating,
        count: existing?.count ?? 0,
      };
    }),

    registrationsLast7Days,

    registrations: records.recentRegistrations.map(
      (user) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        createdAt: user.createdAt.toISOString(),
      }),
    ),

    upcomingBirthdays,
  };
};
