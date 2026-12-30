-- Invite links already sent keep working: the app now looks them up by their SHA-256 hash
UPDATE "Tenant"
SET "inviteToken" = encode(sha256(convert_to("inviteToken", 'UTF8')), 'hex')
WHERE "inviteToken" IS NOT NULL;

-- These last an hour at most, so people can simply ask for a new link
DELETE FROM "PasswordResetToken";
DELETE FROM "VerificationToken";
