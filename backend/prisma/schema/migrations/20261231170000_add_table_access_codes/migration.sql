-- Add secure table access credential columns to TableSession
ALTER TABLE "TableSession"
  ADD COLUMN "accessCodeHash" TEXT,
  ADD COLUMN "accessCodeSalt" TEXT,
  ADD COLUMN "accessCodeIssuedAt" TIMESTAMP(3),
  ADD COLUMN "accessCodeExpiresAt" TIMESTAMP(3),
  ADD COLUMN "accessCodeRevokedAt" TIMESTAMP(3);
