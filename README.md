# Soleman Construction Co. Ltd - High-End Portfolio

This is a premium Next.js application built for Soleman Construction, featuring a high-end architectural portfolio and an integrated admin management dashboard.

## 🚀 DEPLOYMENT: Firebase App Hosting (Free Tier)

This app is designed to run on **Firebase App Hosting**. 

1.  **Firebase Console**: Go to [Firebase Console](https://console.firebase.google.com/).
2.  **Build**: Select **App Hosting** from the sidebar.
3.  **Connect**: Connect your GitHub repository.
4.  **Settings**: Firebase will automatically detect the Next.js configuration.
5.  **Environment Variables**: Ensure `GEMINI_API_KEY` is set in the Firebase secrets manager if you use AI features in production.

## 🔑 FIRST-TIME SETUP: Authorize Your Admin Account

To access the dashboard, you MUST manually authorize your account in the Firestore Database.

1.  **Create User**:
    *   Go to **Authentication** -> **Users**.
    *   Click **Add User** and enter your email/password.
    *   **Copy the UID** of the new user.

2.  **Authorize in Firestore**:
    *   Go to **Firestore Database**.
    *   Create a collection named **`Admins`** (Capital "A").
    *   **CRITICAL**: When adding the document, **do NOT use "Auto-ID"**.
    *   **Paste your UID** as the **Document ID**.
    *   Add fields:
        *   `email` (string): your email
        *   `role` (string): `superadmin`
        *   `createdAt` (timestamp): Server timestamp
        *   `uid` (string): your UID

3.  **Login**:
    *   Navigate to `/login` on your deployed URL and enter your credentials.

## Tech Stack
- **Framework**: Next.js 15 (App Router)
- **Backend**: Firebase (Firestore, Auth, Storage)
- **AI**: Genkit (Gemini 2.5 Flash)
- **Styling**: Tailwind CSS & Shadcn UI
