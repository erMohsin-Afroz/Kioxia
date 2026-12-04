/*
  Warnings:

  - Made the column `passwordHash` on table `User` required. This step will fail if there are existing NULL values in that column.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "mobile" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "age" INTEGER NOT NULL,
    "dateOfBirth" DATETIME NOT NULL,
    "gender" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "registrationStatus" TEXT NOT NULL DEFAULT 'PENDING',
    "emailVerifiedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_User" ("age", "createdAt", "dateOfBirth", "email", "emailVerifiedAt", "gender", "id", "mobile", "name", "passwordHash", "registrationStatus", "role", "updatedAt") SELECT "age", "createdAt", "dateOfBirth", "email", "emailVerifiedAt", "gender", "id", "mobile", "name", "passwordHash", "registrationStatus", "role", "updatedAt" FROM "User";
DROP TABLE "User";
ALTER TABLE "new_User" RENAME TO "User";
CREATE UNIQUE INDEX "User_mobile_key" ON "User"("mobile");
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE INDEX "User_role_idx" ON "User"("role");
CREATE INDEX "User_registrationStatus_idx" ON "User"("registrationStatus");
CREATE INDEX "User_emailVerifiedAt_idx" ON "User"("emailVerifiedAt");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
