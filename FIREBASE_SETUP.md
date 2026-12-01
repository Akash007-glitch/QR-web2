# 🔥 Firebase Google Sign-In Setup Guide

## Quick Setup Checklist

- [ ] Create Firebase project
- [ ] Install dependencies
- [ ] Run database migration
- [ ] Configure Firebase (Frontend)
- [ ] Configure Firebase Admin (Backend)
- [ ] Test Google Sign-in

---

## 1. Create Firebase Project (5 minutes)

### Step 1.1: Create Project
1. Go to https://console.firebase.google.com
2. Click "Add project"
3. Enter project name: `qr-web2-auth` (or your choice)
4. Accept terms → Continue
5. Disable Google Analytics (optional) → Create project

### Step 1.2: Enable Google Authentication
1. In Firebase Console, go to **Build** → **Authentication**
2. Click "Get started"
3. Go to **Sign-in method** tab
4. Click on **Google** provider
5. Toggle **Enable**
6. Enter support email (your email)
7. Click **Save**

### Step 1.3: Add Authorized Domain
1. Still in **Sign-in method**, scroll to **Authorized domains**
2. `localhost` should already be there ✅
3. Later add your production domain

---

## 2. Get Firebase Configuration

### For Frontend (.env)

1. In Firebase Console, click gear icon ⚙️ → **Project settings**
2. Scroll to **Your apps** section
3. Click Web icon (`</>`) to add a web app
4. Enter app nickname: "QR Web Frontend"
5. **Don't** check Firebase Hosting
6. Click **Register app**
7. Copy the `firebaseConfig` object values

**Update `e:\QR-web2\.env`:**
```env
VITE_FIREBASE_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXX
VITE_FIREBASE_AUTH_DOMAIN=qr-web2-auth.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=qr-web2-auth
VITE_FIREBASE_STORAGE_BUCKET=qr-web2-auth.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789012
VITE_FIREBASE_APP_ID=1:123456789012:web:xxxxxxxxxxxxxx
```

### For Backend (Firebase Admin)

1. In Firebase Console → **Project settings**
2. Go to **Service Accounts** tab
3. Click **Generate new private key**
4. Confirm by clicking **Generate key**
5. A JSON file will download

**Update `e:\QR-web2\server\.env`:**

Open the downloaded JSON file and copy these values:

```env
FIREBASE_PROJECT_ID=qr-web2-auth
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG...(your full key)...Vw==\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@qr-web2-auth.iam.gserviceaccount.com
```

> **Important**: Keep the quotes around FIREBASE_PRIVATE_KEY and ensure `\n` characters are preserved!

---

## 3. Install Dependencies

```bash
# Frontend
cd e:\QR-web2
npm install firebase

# Backend  
cd e:\QR-web2\server
npm install firebase-admin
```

---

## 4. Run Database Migration

```bash
psql -U postgres -d qr_web2 -f e:/QR-web2/database/oauth_migration.sql
```

This adds:
- `auth_provider` column (email/google)
- `google_id` column (Google user ID)
- `profile_picture` column (Google profile photo URL)
- Makes `password_hash` optional (Google users don't have passwords)

---

## 5. Restart Servers

Both servers need to reload environment variables:

```bash
# Stop both servers (Ctrl+C)

# Restart backend
cd e:\QR-web2\server
npm run dev

# Restart frontend
cd e:\QR-web2
npm run dev
```

---

## 6. Test Google Sign-In

1. Open http://localhost:5173/login
2. You should see a white **"Continue with Google"** button with Google logo
3. Click it → Google account selection popup should appear
4. Select your Google account
5. Should redirect to `/dashboard` with "🎉 Authentication Working!"

### Check Database

```sql
SELECT user_id, email, full_name, auth_provider, google_id, email_verified 
FROM users 
WHERE auth_provider = 'google';
```

You should see your Google account with:
- `auth_provider = 'google'`
- `google_id` populated
- `email_verified = true`

---

## 🐛 Troubleshooting

### "Firebase not installed" error
```bash
cd e:\QR-web2
npm install firebase
```

### "Cannot find module firebase-admin"
```bash
cd e:\QR-web2\server
npm install firebase-admin
```

### Popup blocked
- Allow popups for `localhost:5173`
- Try again

### "Invalid Firebase configuration"
- Double-check `.env` values match Firebase Console exactly
- Restart dev servers after changing `.env`

### Backend error: "Firebase Admin initialization error"
- Verify `FIREBASE_PRIVATE_KEY` has quotes and `\n` characters
- Check `FIREBASE_PROJECT_ID` matches your project
- Ensure service account JSON values are correct

### "auth/popup-closed-by-user"
- User cancelled the sign-in (this is normal, not an error)

---

## 📝 What's Been Implemented

### Frontend
- ✅ Firebase SDK configuration (`firebase/config.ts`)
- ✅ Google Sign-in button on login page
- ✅ `loginWithGoogle()` function in AuthContext
- ✅ Dynamic imports to prevent errors if Firebase not installed
- ✅ Error handling for popup blocked/cancelled

### Backend
- ✅ Firebase Admin SDK setup (`server/config/firebase-admin.js`)
- ✅ `/api/auth/google` endpoint
- ✅ Google ID token verification
- ✅ Auto-create user accounts from Google
- ✅ Auto-link existing email accounts with Google ID
- ✅ JWT token generation for Google users

### Database
- ✅ `auth_provider` column (tracks sign-in method)
- ✅ `google_id` column (unique per Google account)
- ✅ `profile_picture` column (stores Google photo URL)
- ✅ Optional `password_hash` (Google users don't need passwords)

---

## 🎯 Next Steps

After testing Google Sign-in:
1. Integrate authentication with your main QR menu app
2. Add Google Sign-in to Register page (optional)
3. Display user profile picture in header
4. Add account linking UI (let email users connect Google)

---

## 🔒 Security Notes

- ✅ Google ID tokens verified on backend (not trusted from frontend)
- ✅ Firebase Admin uses service account (secure)
- ✅ Refresh tokens still use HTTP-only cookies
- ✅ Same JWT authentication as email/password users
- ✅ Email automatically verified for Google users

**Never commit `.env` files to Git!** Already in `.gitignore`.
