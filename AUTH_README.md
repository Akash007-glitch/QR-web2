# QR Menu Authentication System

Complete authentication system with email verification, JWT tokens, password reset, and user profile management.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- PostgreSQL 14+
- Gmail account (for email service) or SMTP server

### 1. Database Setup

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE qr_web2;

# Run schema and migration
\c qr_web2
\i database/schema.sql
\i database/auth_migration.sql
```

### 2. Backend Setup

```bash
cd server

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your configuration:
# - DATABASE_URL: Your PostgreSQL connection string
# - JWT_SECRET: Random secret key (use: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
# - EMAIL_USER: Your Gmail address
# - EMAIL_PASSWORD: Gmail app password (see instructions below)

# Start backend server
npm run dev
```

#### Gmail App Password Setup

1. Go to Google Account → Security
2. Enable 2-Factor Authentication
3. Go to App Passwords
4. Generate password for "Mail" application
5. Copy password to .env EMAIL_PASSWORD

### 3. Frontend Setup

```bash
# From root directory
npm install

# Start development server
npm run dev
```

## 📚 API Endpoints

### Authentication

- **POST** `/api/auth/register` - Register new user
- **POST** `/api/auth/verify-email` - Verify email with token
- **POST** `/api/auth/resend-verification` - Resend verification email
- **POST** `/api/auth/login` - Login with credentials
- **POST** `/api/auth/logout` - Logout and invalidate tokens
- **POST** `/api/auth/refresh` - Refresh access token
- **POST** `/api/auth/forgot-password` - Request password reset
- **POST** `/api/auth/reset-password` - Reset password with token

### User Profile (Protected)

- **GET** `/api/users/profile` - Get current user profile
- **PUT** `/api/users/profile` - Update profile (name, phone)
- **PUT** `/api/users/email` - Update email (requires re-verification)
- **PUT** `/api/users/password` - Change password

## 🔐 Security Features

- **Password Hashing**: bcrypt with 12 salt rounds
- **JWT Tokens**: 7-day access tokens, 30-day refresh tokens
- **HTTP-Only Cookies**: Secure refresh token storage
- **Token Rotation**: Refresh tokens rotated on each use
- **Email Verification**: Required before login
- **Rate Limiting**: 10 requests per 15 minutes for auth endpoints
- **CORS**: Configured for frontend origin only
- **SQL Injection Protection**: Parameterized queries

## 🧪 Testing

### Manual Testing Flow

1. **Registration**:
   - Go to http://localhost:5173/register
   - Fill form and submit
   - Check email for verification link

2. **Email Verification**:
   - Click link in email
   - Should auto-login and redirect to dashboard

3. **Login**:
   - Go to http://localhost:5173/login
   - Use verified credentials
   - Should redirect to dashboard

4. **Password Reset**:
   - Click "Forgot password?" on login page
   - Enter email
   - Check email for reset link
   - Set new password
   - Login with new password

5. **Profile Management**:
   - Go to dashboard → Profile
   - Update name/phone
   - Change password

### Test User

After running database migrations, you can create a test user:

```sql
-- Create test user (password: testpassword123)
INSERT INTO users (email, password_hash, full_name, email_verified, subscription_plan)
VALUES (
  'test@example.com',
  '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5zzaOsKL5mN3S',
  'Test User',
  TRUE,
  'premium'
);
```

## 📁 Project Structure

```
e:\QR-web2\
├── server/                    # Backend API
│   ├── config/
│   │   └── database.js       # PostgreSQL connection
│   ├── middleware/
│   │   └── auth.js          # JWT authentication middleware
│   ├── routes/
│   │   ├── auth.js          # Auth routes (register, login, verify)
│   │   ├── authActions.js   # Auth actions (logout, refresh, reset)
│   │   └── users.js         # User profile routes
│   ├── utils/
│   │   ├── email.js         # Email service (Nodemailer)
│   │   └── tokens.js        # JWT/token generation
│   ├── server.js            # Express app entry point
│   ├── package.json
│   └── .env                 # Environment variables (create from .env.example)
│
├── components/
│   ├── auth/
│   │   ├── AuthContext.tsx       # React auth context
│   │   ├── ProtectedRoute.tsx    # Route protection HOC
│   │   ├── LoginPage.tsx         # Login UI
│   │   ├── RegisterPage.tsx      # Registration UI
│   │   ├── VerifyEmailPage.tsx   # Email verification handler
│   │   ├── ForgotPasswordPage.tsx
│   │   ├── ResetPasswordPage.tsx
│   │   └── UserProfilePage.tsx   # Profile management
│   └── ...
│
├── services/
│   └── api.ts               # Axios API client with auto-refresh
│
├── database/
│   ├── schema.sql           # Base database schema
│   └── auth_migration.sql   # Authentication tables
│
├── App.tsx                  # Main app with routing
├── package.json
└── .env                     # Frontend environment (VITE_API_URL)
```

## 🔧 Environment Variables

### Backend (.env in server/)

```env
DATABASE_URL=postgresql://user:password@localhost:5432/qr_web2
JWT_SECRET=your-32-character-random-secret
JWT_EXPIRES_IN=7d
JWT_REFRESH_EXPIRES_IN=30d
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-gmail-app-password
EMAIL_FROM=QR Menu <noreply@qrmenu.com>
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
EMAIL_VERIFY_TOKEN_EXPIRES=24h
PASSWORD_RESET_TOKEN_EXPIRES=1h
```

### Frontend (.env in root)

```env
VITE_API_URL=http://localhost:5000/api
```

## 🎨 Frontend Routes

- `/login` - Login page
- `/register` - Registration page
- `/verify-email` - Email verification handler
- `/forgot-password` - Password reset request
- `/reset-password` - Password reset confirmation
- `/profile` - User profile (protected)
- `/dashboard` - Main dashboard (protected)

## 📝 JWT Payload Structure

Access tokens contain:
```json
{
  "user_id": "uuid-here",
  "subscription_plan": "free|basic|premium|enterprise",
  "iat": 1234567890,
  "exp": 1234567890
}
```

## 🐛 Troubleshooting

### Backend won't start
- Check PostgreSQL is running: `pg_isready`
- Verify DATABASE_URL is correct
- Check email credentials are valid

### Emails not sending
- Verify Gmail app password is correct
- Check 2FA is enabled on Google Account
- Look at backend console for email errors

### Token expired errors
- Refresh token should auto-refresh
- If persists, clear browser cookies and localStorage
- Check JWT_SECRET is consistent

### CORS errors
- Verify FRONTEND_URL in backend .env matches your frontend URL
- Check both servers are running

## 📦 Deployment

### Backend (Node.js)
- Set NODE_ENV=production
- Use strong JWT_SECRET (32+ random characters)
- Configure production database
- Enable HTTPS for production
- Use environment-based email service (SendGrid/Mailgun for production)

### Frontend (Vite)
- Build: `npm run build`
- Deploy dist/ folder to static hosting
- Update VITE_API_URL to production backend URL

## 🤝 Contributing

For questions or issues, please contact the development team.

## 📄 License

Proprietary - All Rights Reserved
