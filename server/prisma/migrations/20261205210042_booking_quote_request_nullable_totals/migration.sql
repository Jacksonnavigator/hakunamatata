-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Booking" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "reference" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "tourId" TEXT,
    "tourTitle" TEXT NOT NULL,
    "startDate" DATETIME NOT NULL,
    "adults" INTEGER NOT NULL,
    "children" INTEGER NOT NULL DEFAULT 0,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "country" TEXT,
    "message" TEXT,
    "totalEstimateUsd" INTEGER,
    "depositUsd" INTEGER,
    "paymentProvider" TEXT,
    "paymentRef" TEXT,
    "internalNotes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Booking_tourId_fkey" FOREIGN KEY ("tourId") REFERENCES "Tour" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Booking" ("adults", "children", "country", "createdAt", "depositUsd", "email", "id", "internalNotes", "message", "name", "paymentProvider", "paymentRef", "phone", "reference", "startDate", "status", "totalEstimateUsd", "tourId", "tourTitle", "updatedAt") SELECT "adults", "children", "country", "createdAt", "depositUsd", "email", "id", "internalNotes", "message", "name", "paymentProvider", "paymentRef", "phone", "reference", "startDate", "status", "totalEstimateUsd", "tourId", "tourTitle", "updatedAt" FROM "Booking";
DROP TABLE "Booking";
ALTER TABLE "new_Booking" RENAME TO "Booking";
CREATE UNIQUE INDEX "Booking_reference_key" ON "Booking"("reference");
CREATE INDEX "Booking_status_createdAt_idx" ON "Booking"("status", "createdAt");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
