# Soleman Construction Co. Ltd - High-End Portfolio

This is a premium Next.js application built for Soleman Construction, featuring a high-end architectural portfolio and an integrated AI-powered admin management dashboard.

## 🚀 DEPLOYMENT: Firebase App Hosting (Free Tier)

This app is optimized for **Firebase App Hosting**, which automatically handles Next.js SSR and provides a global CDN.

1.  **Firebase Console**: Go to [Firebase Console](https://console.firebase.google.com/).
2.  **App Hosting**: Select **Build** -> **App Hosting** from the sidebar.
3.  **Connect**: Connect your GitHub repository and follow the wizard.
4.  **Automatic Detection**: Firebase will detect Next.js and apply the correct build settings.
5.  **Secrets**: For AI features, add `GEMINI_API_KEY` to the Firebase secrets manager in the App Hosting dashboard.

## 🔑 FIRST-TIME SETUP: Authorize Your Admin Account

To access the `/dashboard`, you MUST manually create an Admin record in Firestore. Without this, you will see a "Security Protocol" error.

1.  **Create User**:
    *   Navigate to your live site's `/login` page.
    *   Since you don't have an account yet, you may need to enable "Email/Password" in the Firebase Console -> Authentication -> Sign-in method.
    *   Add a user manually in the Auth tab or use the login form (it will fail, but it will show you your **UID** in the error message if configured).

2.  **Authorize in Firestore**:
    *   Go to **Firestore Database** in the console.
    *   Create a collection named **`Admins`** (Note the capital "A").
    *   Click "Add Document". 
    *   **IMPORTANT**: Set the **Document ID** to your exact **Auth UID** (e.g., `X1pGoLz2...`). Do NOT use Auto-ID.
    *   Add these fields:
        *   `email` (string): your email address
        *   `role` (string): `superadmin`
        *   `createdAt` (timestamp): Current server time

3.  **Access Dashboard**:
    *   Refresh your login page and enter your credentials. You now have full executive access to manage the architecture portfolio.

## Tech Stack
- **Framework**: Next.js 15 (App Router)
- **Backend**: Firebase (Firestore, Auth, Storage)
- **AI**: Genkit + Gemini 2.5 Flash
- **Styling**: Tailwind CSS & Framer Motion for high-end animations
