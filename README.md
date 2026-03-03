# Soleman Construction Co. Ltd - High-End Portfolio

This is a premium Next.js application built for Soleman Construction, featuring a high-end architectural portfolio and an integrated admin management dashboard.

## 🚀 FIRST-TIME SETUP: Super Admin Bootstrap

To access the dashboard, you MUST manually authorize your account in the Firebase Console. This is a security measure to prevent public sign-ups.

1.  **Create User**:
    *   Go to [Firebase Console](https://console.firebase.google.com/) -> **Authentication** -> **Users**.
    *   Click **Add User** and enter an email/password.
    *   **Copy the UID** of the newly created user.

2.  **Authorize in Firestore**:
    *   Go to **Firestore Database**.
    *   Click **Start collection** (if it doesn't exist) named `admins`.
    *   Click **Add document** and use the **copied UID** as the **Document ID**.
    *   Add the following fields:
        *   `uid` (string): [Paste the UID here]
        *   `email` (string): [The user email]
        *   `role` (string): `superadmin`
        *   `createdAt` (timestamp): [Select "Server timestamp" or a date]

3.  **Login**:
    *   Return to the app and login at `/login`. You will now have full access.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS & Shadcn UI
- **Backend**: Firebase (Firestore, Auth, Storage)
- **AI**: Genkit (Gemini 2.5 Flash)
- **Icons**: Lucide React

## Project Structure

- `src/app`: Routes and layouts.
- `src/components`: UI components (Home, Admin, Layout).
- `src/firebase`: Firebase configuration and hooks.
- `docs/backend.json`: Data models and database structure.
