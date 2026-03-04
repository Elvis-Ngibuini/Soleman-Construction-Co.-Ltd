# Soleman Construction Co. Ltd - High-End Portfolio

This is a premium Next.js application built for Soleman Construction, featuring a high-end architectural portfolio and an integrated AI-powered admin management dashboard.

## 🚀 DEPLOYMENT: GitHub + Firebase App Hosting (Free Tier)

This app is optimized for **Firebase App Hosting**, which automatically handles Next.js SSR and provides a global CDN via GitHub integration.

### Step 1: Push to GitHub
1. Create a new repository on GitHub.
2. Push this code to your repository:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <your-repo-url>
   git push -u origin main
   ```

### Step 2: Connect to Firebase
1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Select **Build** -> **App Hosting** from the left sidebar.
3. Click **Get Started** and select your GitHub account.
4. Choose the repository you just created.
5. Firebase will automatically detect the Next.js framework. Use the default settings.
6. Click **Finish and Deploy**.

### Step 3: AI Configuration (Optional)
If you want to use the **AI Architectural Writer**, you must add your Gemini API Key:
1. In the Firebase Console, go to **App Hosting** -> **Settings**.
2. Under **Environment Variables**, add `GEMINI_API_KEY`.
3. Firebase will securely store this in the Google Cloud Secret Manager.

## 🔑 FIRST-TIME SETUP: Authorize Your Admin Account

To access the `/dashboard`, you MUST manually create an Admin record in Firestore. Without this, you will see a "Security Protocol" error.

1. **Create User**: 
   - Navigate to your live site's `/login` page and sign in (or use Firebase Auth in the console to create an account).
   - Note your **UID** (displayed in the dashboard error message if you haven't authorized yet).

2. **Authorize in Firestore**:
   - Go to **Firestore Database** in the Firebase console.
   - Create a collection named **`Admins`** (Capital "A").
   - Add a document where the **Document ID** is your exact **Auth UID**.
   - Add these fields:
     - `email` (string): your email
     - `role` (string): `superadmin`
     - `createdAt` (timestamp): Current server time

3. **Access Dashboard**: Refresh your dashboard. You now have full executive access.

## Tech Stack
- **Framework**: Next.js 15 (App Router)
- **Backend**: Firebase (Firestore, Auth, Storage)
- **AI**: Genkit + Gemini 2.5 Flash
- **Styling**: Tailwind CSS & Framer Motion for architectural animations
