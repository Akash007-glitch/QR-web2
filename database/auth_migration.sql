-- ================================================
-- Authentication System Database Migration
-- ================================================
-- Run this after the base schema.sql

-- Add authentication fields to users table
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS email_verified BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS verification_token VARCHAR(255),
ADD COLUMN IF NOT EXISTS verification_token_expires TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS password_reset_token VARCHAR(255),
ADD COLUMN IF NOT EXISTS password_reset_token_expires TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS last_login TIMESTAMP WITH TIME ZONE;

-- Create indexes for token lookups
CREATE INDEX IF NOT EXISTS idx_users_verification_token ON users(verification_token);
CREATE INDEX IF NOT EXISTS idx_users_password_reset_token ON users(password_reset_token);
CREATE INDEX IF NOT EXISTS idx_users_email_verified ON users(email_verified);

-- ================================================
-- TABLE: refresh_tokens
-- ================================================
CREATE TABLE IF NOT EXISTS refresh_tokens (
    token_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    token VARCHAR(500) UNIQUE NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    ip_address VARCHAR(45),
    user_agent TEXT,
    
    CONSTRAINT fk_refresh_token_user FOREIGN KEY (user_id)
        REFERENCES users(user_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);

-- Indexes for refresh_tokens table
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user_id ON refresh_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_token ON refresh_tokens(token);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_expires ON refresh_tokens(expires_at);

-- ================================================
-- Function: Clean up expired refresh tokens
-- ================================================
CREATE OR REPLACE FUNCTION delete_expired_refresh_tokens()
RETURNS void AS $$
BEGIN
    DELETE FROM refresh_tokens WHERE expires_at < CURRENT_TIMESTAMP;
    RAISE NOTICE 'Deleted expired refresh tokens';
END;
$$ LANGUAGE plpgsql;

-- ================================================
-- Function: Clean up expired verification and reset tokens
-- ================================================
CREATE OR REPLACE FUNCTION clean_expired_user_tokens()
RETURNS void AS $$
BEGIN
    UPDATE users 
    SET 
        verification_token = NULL,
        verification_token_expires = NULL
    WHERE verification_token_expires < CURRENT_TIMESTAMP;
    
    UPDATE users 
    SET 
        password_reset_token = NULL,
        password_reset_token_expires = NULL
    WHERE password_reset_token_expires < CURRENT_TIMESTAMP;
    
    RAISE NOTICE 'Cleaned up expired user tokens';
END;
$$ LANGUAGE plpgsql;

-- ================================================
-- Note: For automatic cleanup, install pg_cron extension
-- Then schedule these functions to run periodically:
-- 
-- SELECT cron.schedule('delete-expired-tokens', '0 2 * * *', 
--   'SELECT delete_expired_refresh_tokens()');
-- 
-- SELECT cron.schedule('clean-user-tokens', '0 3 * * *', 
--   'SELECT clean_expired_user_tokens()');
-- ================================================
