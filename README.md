# Soleman Construction Co. Ltd - High-End Portfolio

This is a premium Next.js application built for Soleman Construction, featuring a high-end architectural portfolio and an integrated admin management dashboard.

## 🚀 FIRST-TIME SETUP: Super Admin Bootstrap

To access the dashboard, you MUST manually authorize your account in the Firebase Console. This is a security measure to prevent public sign-ups.

1.  **Create User**:
    *   Go to [Firebase Console](https://console.firebase.google.com/) -> **Authentication** -> **Users**.
    *   Click **Add User** and enter an email/password.
    *   **Copy the UID** of the newly created user (e.g., `X1pGoLz2cBdcjLm4m4n8CE3kHn12`).

2.  **Authorize in Firestore**:
    *   Go to **Firestore Database**.
    *   Click **Start collection** named `Admins` (CASE SENSITIVE - MUST BE CAPITALIZED).
    *   **CRITICAL STEP**: When the "Add document" window appears:
        *   **DO NOT click "Auto-ID"**.
        *   **PASTE the UID** (from Step 1) directly into the **Document ID** field (the name of the document).
    *   Add the following fields:
        *   `uid` (string): [Paste the UID here again]
        *   `email` (string): [The user email]
        *   `role` (string): `superadmin`
        *   `createdAt` (timestamp): [Select "Server timestamp"]

3.  **Verify Case Sensitivity**:
    *   Ensure the collection name is `Admins`, not `admins` or `ADMINS`.
    *   Ensure the role is `superadmin` exactly as written.

4.  **Login**:
    *   Return to the app and login at `/login`. 
    *   *Check your browser's developer console (F12) for detailed logs if access is still denied.*

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS & Shadcn UI
- **Backend**: Firebase (Firestore, Auth, Storage)
- **AI**: Genkit (Gemini 2.5 Flash)
- **Icons**: Lucide React