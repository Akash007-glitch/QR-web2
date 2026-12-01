# 🚀 Deployment Guide

Complete guide for deploying the QR Menu application to production.

## Prerequisites

- [ ] Node.js 18+ installed
- [ ] Git repository set up
- [ ] Backend API deployed (or update `.env.production` for backend URL)
- [ ] Firebase project configured

## Quick Start

### Option 1: Deploy to Vercel (Recommended)

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Build and test locally**
   ```bash
   npm run build:prod
   npm run preview
   ```

3. **Deploy**
   ```bash
   vercel
   ```

4. **Set Environment Variables** in Vercel Dashboard:
   - `VITE_API_URL` - Your backend API URL
   - `VITE_FIREBASE_API_KEY` - Firebase API key
   - `VITE_FIREBASE_AUTH_DOMAIN` - Firebase auth domain
   - `VITE_FIREBASE_PROJECT_ID` - Firebase project ID
   - `VITE_FIREBASE_STORAGE_BUCKET` - Firebase storage bucket
   - `VITE_FIREBASE_MESSAGING_SENDER_ID` - Firebase messaging sender ID
   - `VITE_FIREBASE_APP_ID` - Firebase app ID

### Option 2: Deploy to Netlify

1. **Install Netlify CLI**
   ```bash
   npm install -g netlify-cli
   ```

2. **Build and test locally**
   ```bash
   npm run build:prod
   npm run preview
   ```

3. **Deploy**
   ```bash
   netlify deploy --prod
   ```

4. **Set Environment Variables** in Netlify Dashboard:
   Same as Vercel (see above)

## Environment Configuration

### Production Environment Variables

Update `.env.production` with your production values:

```env
# Backend API URL (replace with your deployed backend)
VITE_API_URL=https://your-backend.herokuapp.com/api

# Firebase Configuration (from Firebase Console)
VITE_FIREBASE_API_KEY=AIzaSyATYaRTuyAbrNBVsm5Au2ASYXOfhORFZXg
VITE_FIREBASE_AUTH_DOMAIN=qr-menu-saas-98eb7.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=qr-menu-saas-98eb7
VITE_FIREBASE_STORAGE_BUCKET=qr-menu-saas-98eb7.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=783261460901
VITE_FIREBASE_APP_ID=1:783261460901:web:b2b91357658e4c396c204c
```

## Post-Deployment Steps

### 1. Test All Routes

Visit your deployed URL and test:
- ✅ **Landing page**: `https://your-domain.com/`
- ✅ **Customer menu**: `https://your-domain.com/customer?table=1`
- ✅  **Kitchen dashboard**: `https://your-domain.com/kitchen`
- ✅ **Owner dashboard**: `https://your-domain.com/owner`

### 2. Generate Production QR Codes

1. Go to `https://your-domain.com/`
2. Click "Generate QR" for each table
3. Download and print QR codes
4. Place them on physical restaurant tables

### 3. Configure Firebase

1. Add your production domain to **Authorized domains**:
   - Go to [Firebase Console](https://console.firebase.google.com/project/qr-menu-saas-98eb7)
   - Navigate to **Authentication** → **Settings** → **Authorized domains**
   - Click **Add domain** and enter `your-domain.com`

### 4. Test Backend Integration

1. Try placing an order from customer view
2. Check if order appears in kitchen dashboard
3. Verify order status updates work

## Troubleshooting

### Routes returning 404

**Problem**: Direct navigation to `/customer`, `/kitchen`, or `/owner` returns 404.

**Solution**: 
- For Vercel: Check that `vercel.json` exists with rewrite rules
- For Netlify: Check that `netlify.toml` exists with redirect rules

### Firebase not working

**Problem**: Google Sign-in or Firebase features not working.

**Solution**:
1. Verify all Firebase environment variables are set correctly
2. Add production domain to Firebase authorized domains
3. Check browser console for specific Firebase errors

### Backend API not connecting

**Problem**: Orders not saving, API errors in console.

**Solution**:
1. Verify `VITE_API_URL` is set correctly in production environment
2. Check CORS settings on backend to allow production domain
3. Ensure backend API is deployed and accessible

### Old QR codes not working

**Problem**: Previously generated QR codes redirect incorrectly.

**Solution**:
- Old QR codes use legacy URL format and will auto-redirect
- For best experience, regenerate QR codes with production URLs

## Build Optimization

The production build includes:
- ✅ Code minification with Terser
- ✅ Chunk splitting (vendor, firebase)
- ✅ Tree shaking for smaller bundle size
- ✅ Asset optimization

## Monitoring

After deployment, monitor:
- Page load times
- Error rates in browser console
- Order placement success rate
- User feedback

## Updating the Deployment

To deploy updates:

```bash
# Pull latest changes
git pull

# Test locally
npm run dev

# Build production
npm run build:prod

# Preview before deploying
npm run preview

# Deploy
vercel --prod  # or netlify deploy --prod
```

## Support

For issues:
1. Check browser console for errors
2. Verify all environment variables are set
3. Test in production preview mode locally first
4. Check Firebase and backend service status
