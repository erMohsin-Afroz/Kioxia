-- CreateTable
CREATE TABLE "GuestInvitation" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "mobile" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "age" INTEGER NOT NULL,
    "dateOfBirth" DATETIME NOT NULL,
    "gender" TEXT NOT NULL,
    "addressLine1" TEXT NOT NULL,
    "addressLine2" TEXT,
    "landmark" TEXT,
    "city" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "postalCode" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'INVITED',
    "claimedUserId" TEXT,
    "registeredAt" DATETIME,
    "otpCodeHash" TEXT,
    "otpExpiresAt" DATETIME,
    "otpAttempts" INTEGER NOT NULL DEFAULT 0,
    "otpVerifiedAt" DATETIME,
    "otpLastSentAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "GuestInvitation_mobile_key" ON "GuestInvitation"("mobile");

-- CreateIndex
CREATE UNIQUE INDEX "GuestInvitation_email_key" ON "GuestInvitation"("email");

-- CreateIndex
CREATE UNIQUE INDEX "GuestInvitation_claimedUserId_key" ON "GuestInvitation"("claimedUserId");

-- CreateIndex
CREATE INDEX "GuestInvitation_status_idx" ON "GuestInvitation"("status");

-- CreateIndex
CREATE INDEX "GuestInvitation_name_idx" ON "GuestInvitation"("name");

-- CreateIndex
CREATE INDEX "GuestInvitation_createdAt_idx" ON "GuestInvitation"("createdAt");
