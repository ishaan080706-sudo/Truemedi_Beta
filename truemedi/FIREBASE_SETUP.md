# 🔥 Firebase Setup Guide for TrueMedi

This guide walks you through setting up Firebase Authentication for real Google Sign-In and Phone OTP login.

**Time required:** ~5 minutes

---

## Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Create a project"** (or "Add project")
3. Name it `truemedi` (or anything you like)
4. Disable Google Analytics (optional, not needed for auth)
5. Click **"Create Project"**

---

## Step 2: Register a Web App

1. In your Firebase project dashboard, click the **web icon** `</>` (Add app)
2. App nickname: `TrueMedi Web`
3. ❌ Don't check "Firebase Hosting" (not needed)
4. Click **"Register app"**
5. You'll see a config block like this:

```javascript
const firebaseConfig = {
    apiKey: "AIzaSyB...",
    authDomain: "truemedi-xxxxx.firebaseapp.com",
    projectId: "truemedi-xxxxx",
    storageBucket: "truemedi-xxxxx.appspot.com",
    messagingSenderId: "123456789",
    appId: "1:123456789:web:abc123"
};
```

6. **Copy these values** into `js/firebase-config.js`

---

## Step 3: Enable Authentication Methods

### Google Sign-In:
1. Go to **Build → Authentication → Sign-in method**
2. Click **Google**
3. Toggle **Enable** to ON
4. Set a support email (your email)
5. Click **Save**

### Phone (SMS OTP):
1. Same page — click **Phone**
2. Toggle **Enable** to ON
3. Click **Save**

### Email/Password:
1. Same page — click **Email/Password**
2. Toggle **Enable** to ON
3. Click **Save**

---

## Step 4: Add Authorized Domains

1. Go to **Build → Authentication → Settings**
2. Under **Authorized domains**, add:
   - `localhost` (already there by default)
   - If deploying, add your domain (e.g., `truemedi.example.com`)

> **Note for local file:// usage:** Firebase Auth may not work when opening HTML files directly with `file://` protocol. Use a local server instead:
> ```
> npx serve .
> ```
> or
> ```
> python -m http.server 8000
> ```

---

## Step 5: Update the Config File

Open `js/firebase-config.js` and replace the placeholders:

```javascript
const FIREBASE_CONFIG = {
    apiKey: "AIzaSyB...",           // Your API key
    authDomain: "truemedi-xxxxx.firebaseapp.com",
    projectId: "truemedi-xxxxx",
    storageBucket: "truemedi-xxxxx.appspot.com",
    messagingSenderId: "123456789",
    appId: "1:123456789:web:abc123"
};
```

---

## ✅ Done!

Open `login.html` in a local server and you should be able to:

- **Sign in with Google** — Opens real Google OAuth popup
- **Phone OTP** — Sends real SMS to a real phone number
- **Email/Password** — Create accounts and sign in
- **Password Reset** — Sends real reset emails

---

## 🧪 Testing Phone OTP (Free)

Firebase provides **test phone numbers** so you don't use SMS quota during development:

1. Go to **Authentication → Sign-in method → Phone**
2. Scroll down to **"Phone numbers for testing"**
3. Add a test number, e.g., `+91 9876543210` with code `123456`
4. During testing, this number won't send a real SMS — it'll auto-verify with the code you set

---

## 💰 Pricing

Firebase Authentication is **free** for:
- Unlimited Google sign-ins
- Unlimited email/password sign-ins
- **10,000 SMS verifications/month** (free tier)
- After 10K: ~$0.06 per SMS (India)

No credit card required for the free tier.
