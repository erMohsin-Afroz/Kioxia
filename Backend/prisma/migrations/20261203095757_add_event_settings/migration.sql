-- CreateTable
CREATE TABLE "EventSetting" (
    "id" TEXT NOT NULL PRIMARY KEY DEFAULT 'main',
    "eventDateTime" DATETIME NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
