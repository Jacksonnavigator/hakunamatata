-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_KilimanjaroRoute" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "minDays" INTEGER NOT NULL,
    "maxDays" INTEGER NOT NULL,
    "successRate" INTEGER NOT NULL,
    "successRateConfirmed" BOOLEAN NOT NULL DEFAULT false,
    "difficulty" INTEGER NOT NULL,
    "summary" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "itinerary" JSONB NOT NULL,
    "packingList" JSONB NOT NULL,
    "heroImage" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isPlaceholder" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_KilimanjaroRoute" ("createdAt", "description", "difficulty", "heroImage", "id", "isPlaceholder", "itinerary", "maxDays", "minDays", "name", "packingList", "slug", "sortOrder", "successRate", "summary", "updatedAt") SELECT "createdAt", "description", "difficulty", "heroImage", "id", "isPlaceholder", "itinerary", "maxDays", "minDays", "name", "packingList", "slug", "sortOrder", "successRate", "summary", "updatedAt" FROM "KilimanjaroRoute";
DROP TABLE "KilimanjaroRoute";
ALTER TABLE "new_KilimanjaroRoute" RENAME TO "KilimanjaroRoute";
CREATE UNIQUE INDEX "KilimanjaroRoute_slug_key" ON "KilimanjaroRoute"("slug");
CREATE TABLE "new_Park" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "circuit" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "wildlife" JSONB NOT NULL,
    "bestMonths" JSONB NOT NULL,
    "activities" JSONB NOT NULL,
    "heroImage" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isPlaceholder" BOOLEAN NOT NULL DEFAULT true,
    "unescoSite" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Park" ("activities", "bestMonths", "circuit", "createdAt", "description", "heroImage", "id", "isPlaceholder", "name", "slug", "sortOrder", "summary", "type", "updatedAt", "wildlife") SELECT "activities", "bestMonths", "circuit", "createdAt", "description", "heroImage", "id", "isPlaceholder", "name", "slug", "sortOrder", "summary", "type", "updatedAt", "wildlife" FROM "Park";
DROP TABLE "Park";
ALTER TABLE "new_Park" RENAME TO "Park";
CREATE UNIQUE INDEX "Park_slug_key" ON "Park"("slug");
CREATE INDEX "Park_circuit_idx" ON "Park"("circuit");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
