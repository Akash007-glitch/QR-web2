-- Firebase Google Sign-In Migration
-- Adds support for OAuth authentication providers

-- Add OAuth provider columns to users table
ALTER TABLE users ADD COLUMN IF NOT EXISTS auth_provider VARCHAR(20) DEFAULT 'email';
ALTER TABLE users ADD COLUMN IF NOT EXISTS google_id VARCHAR(255);
ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_picture TEXT;

-- Make password optional (Google users don't have passwords)
ALTER TABLE users ALTER COLUMN password_hash DROP NOT NULL;

-- Add indexes for efficient lookups
CREATE INDEX IF NOT EXISTS idx_users_google_id ON users(google_id);
CREATE INDEX IF NOT EXISTS idx_users_auth_provider ON users(auth_provider);

-- Add unique constraint on google_id
ALTER TABLE users ADD CONSTRAINT unique_google_id UNIQUE (google_id);

-- Add check constraint for auth_provider
ALTER TABLE users ADD CONSTRAINT check_auth_provider 
CHECK (auth_provider IN ('email', 'google'));

-- Comment the columns
COMMENT ON COLUMN users.auth_provider IS 'Authentication method: email or google';
COMMENT ON COLUMN users.google_id IS 'Google OAuth user ID (sub claim from token)';
COMMENT ON COLUMN users.profile_picture IS 'URL to user profile picture from OAuth provider';

-- Google users are automatically email-verified
-- Backend will set email_verified = TRUE for Google sign-ins
