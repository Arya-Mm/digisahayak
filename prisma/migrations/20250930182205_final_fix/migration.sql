-- CreateTable
CREATE TABLE "Institute" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Manifest" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "batch" TEXT NOT NULL,
    "studentCount" INTEGER NOT NULL,
    "merkleRoot" TEXT NOT NULL,
    "txHash" TEXT NOT NULL,
    "isApproved" BOOLEAN NOT NULL DEFAULT false,
    "instituteId" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Manifest_instituteId_fkey" FOREIGN KEY ("instituteId") REFERENCES "Institute" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Certificate" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "rollNo" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "course" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "did" TEXT NOT NULL,
    "txHash" TEXT NOT NULL,
    "manifestId" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Certificate_manifestId_fkey" FOREIGN KEY ("manifestId") REFERENCES "Manifest" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "LegacyCertificate" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "rollNo" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "institute" TEXT NOT NULL,
    "year" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "txHash" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateIndex
CREATE UNIQUE INDEX "Institute_name_key" ON "Institute"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Manifest_merkleRoot_key" ON "Manifest"("merkleRoot");

-- CreateIndex
CREATE UNIQUE INDEX "Manifest_txHash_key" ON "Manifest"("txHash");

-- CreateIndex
CREATE INDEX "Manifest_instituteId_idx" ON "Manifest"("instituteId");

-- CreateIndex
CREATE UNIQUE INDEX "Certificate_rollNo_key" ON "Certificate"("rollNo");

-- CreateIndex
CREATE UNIQUE INDEX "Certificate_hash_key" ON "Certificate"("hash");

-- CreateIndex
CREATE UNIQUE INDEX "Certificate_did_key" ON "Certificate"("did");

-- CreateIndex
CREATE UNIQUE INDEX "Certificate_txHash_key" ON "Certificate"("txHash");

-- CreateIndex
CREATE INDEX "Certificate_manifestId_idx" ON "Certificate"("manifestId");

-- CreateIndex
CREATE UNIQUE INDEX "LegacyCertificate_rollNo_key" ON "LegacyCertificate"("rollNo");
