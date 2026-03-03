# Soleman Construction Co. Ltd - High-End Portfolio

This is a premium Next.js application built for Soleman Construction, featuring a high-end architectural portfolio and an integrated admin management dashboard.

## Tech Stack & Languages

- **Primary Language**: [TypeScript](https://www.typescriptlang.org/) (Strict mode)
- **UI Framework**: [Next.js 15](https://nextjs.org/) (App Router)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) & [Shadcn UI](https://ui.shadcn.com/)
- **Backend Service**: [Firebase](https://firebase.google.com/) (Firestore, Auth, Storage)
- **AI Integration**: [Genkit](https://firebase.google.com/docs/genkit)
- **Icons**: [Lucide React](https://lucide.dev/)

## 🚀 First-Time Setup: Super Admin Bootstrap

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

## Project Structure

- `src/app`: Next.js page routes and layouts.
- `src/components`: Reusable UI components (Home, Admin, Layout, UI).
- `src/firebase`: Firebase configuration, hooks, and non-blocking update utilities.
- `src/types`: TypeScript interfaces for the application's data models.
- `docs/backend.json`: The source-of-truth blueprint for data entities and database structure.

## Getting Started

To view the site, explore the landing page at `/`. To manage content, navigate to the `/admin` page (redirects to `/dashboard`).
