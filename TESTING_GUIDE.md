# 🧪 Quick Testing Guide - Authentication System

## ⚡ 5-Minute Quick Start

### 1. Update Your main.tsx (or index.tsx)

**TEMPORARILY** replace your App import to test auth:

```typescript
// In main.tsx or index.tsx
import AuthTestApp from './AuthTestApp'  // Change this line

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthTestApp />  {/* Use AuthTestApp instead of App */}
  </React.StrictMode>,
)
```

### 2. Configure Backend .env

Edit `server/.env` and update these lines:
```env
DATABASE_URL=postgresql://YOUR_USER:YOUR_PASSWORD@localhost:5432/qr_web2
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-16-char-app-password
```

### 3. Run Database Migration

```bash
psql -U postgres -d qr_web2 -f e:/QR-web2/database/auth_migration.sql
```

### 4. Both Servers Running?

✅ Backend: http://localhost:5000 (you started this)
✅ Frontend: http://localhost:5173 (already running)

---

## 🎯 Testing Flow (10 minutes)

### Test 1: Registration ✍️

1. Go to: **http://localhost:5173/register**
2. Fill the form:
   - Name: Test User
   - Email: test@example.com  
   - Password: TestPassword123
3. Submit → See "Check your email" screen

**Manual Email Verification** (since Gmail not configured yet):
```bash
psql -U postgres -d qr_web2
```
```sql
UPDATE users SET email_verified = TRUE WHERE email = 'test@example.com';
\q
```

### Test 2: Login 🔐

1. Go to: **http://localhost:5173/login**
2. Login:
   - Email: test@example.com
   - Password: TestPassword123
3. **Success!** → Redirects to `/dashboard` with "Authentication Working!" message

### Test 3: Protected Routes 🛡️

1. **Logout** first (clear browser localStorage or click logout)
2. Try to access: **http://localhost:5173/dashboard**
3. **Expected**: Auto-redirect to `/login` ✅

### Test 4: Profile Update 👤

1. Login again
2. Go to: **http://localhost:5173/profile**
3. Try:
   - Update name/phone → Save
   - Switch to "Security" tab → Change password

### Test 5: Token Refresh 🔄

1. While logged in, open DevTools → Application → Local Storage
2. Delete `accessToken`
3. Refresh the page
4. **Expected**: Token auto-refreshes, you stay logged in ✅

---

## 🔍 Troubleshooting

### Backend won't start
```bash
# Check if database is running
pg_isready

# Check .env file exists
ls server/.env

# Try connecting to database
psql -U postgres -d qr_web2
```

### "Cannot find module react-router-dom"
The dependencies were already installed. Try:
```bash
npm install
```

### Email errors in backend console
**This is normal!** Email isn't configured yet. Use manual verification:
```sql
UPDATE users SET email_verified = TRUE WHERE email = 'YOUR_EMAIL';
```

### Login redirects to blank page
Check browser console for errors. Make sure you're using `AuthTestApp` in your main.tsx

---

## ✅ What's Working?

- ✅ User registration
- ✅ Login with JWT tokens
- ✅ Protected routes
- ✅ Profile management
- ✅ Password change
- ✅ Token refresh
- ✅ Logout

## 🎓 Full Email Testing (Optional)

If you want to test email verification/password reset:

1. **Get Gmail App Password**:
   - Google Account → Security → 2-Step Verification → App Passwords
   - Create password for "Mail"
   - Copy 16-character password

2. **Update server/.env**:
   ```env
   EMAIL_USER=your-actual-email@gmail.com
   EMAIL_PASSWORD=xxxx xxxx xxxx xxxx
   ```

3. **Restart backend server**

4. **Test**:
   - Register with real email → Check inbox
   - Forgot password → Check inbox

---

## 🔄 Restore Your Original App

After testing, restore main.tsx:
```typescript
import App from './App'  // Back to original

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
```

---

## 📝 Database Quick Checks

```sql
-- View all users
SELECT user_id, email, full_name, email_verified, created_at FROM users;

-- View refresh tokens
SELECT token_id, user_id, expires_at, created_at FROM refresh_tokens;

-- Manually verify a user
UPDATE users SET email_verified = TRUE WHERE email = 'YOUR_EMAIL';

-- Delete test users
DELETE FROM users WHERE email = 'test@example.com';
```

---

## 🎯 Next: Integration with Main App

See the [walkthrough.md](file:///C:/Users/Lenovo/.gemini/antigravity/brain/e98b098f-eeb0-4e23-9824-bdf9ea0e7826/walkthrough.md) for:
- Integrating auth into your existing App.tsx
- Adding logout button to Header.tsx  
- Protecting your QR menu routes
- Adding user info display

---

**Quick Status Check:**
- [ ] Backend server running on port 5000
- [ ] Frontend server running on port 5173
- [ ] Database migration executed
- [ ] Test user created and verified
- [ ] Successfully logged in
- [ ] Viewed protected dashboard

Need help? Check the [full walkthrough](file:///C:/Users/Lenovo/.gemini/antigravity/brain/e98b098f-eeb0-4e23-9824-bdf9ea0e7826/walkthrough.md) or [AUTH_README.md](file:///e:/QR-web2/AUTH_README.md)!
