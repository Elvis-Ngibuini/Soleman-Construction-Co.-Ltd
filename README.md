# Soleman Construction Co. Ltd - High-End Portfolio

This is a premium Next.js application built for Soleman Construction, featuring a high-end architectural portfolio and an integrated admin management dashboard.

## Tech Stack & Languages

- **Primary Language**: [TypeScript](https://www.typescriptlang.org/) (Strict mode)
- **UI Framework**: [Next.js 15](https://nextjs.org/) (App Router)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) & [Shadcn UI](https://ui.shadcn.com/)
- **Backend Service**: [Firebase](https://firebase.google.com/) (Firestore, Auth, Storage)
- **AI Integration**: [Genkit](https://firebase.google.com/docs/genkit)
- **Icons**: [Lucide React](https://lucide.dev/)

## First-Time Setup: Super Admin Bootstrap

To access the dashboard, you must manually create a Super Admin in the Firebase Console:

1. **Create User**: Go to Firebase Console -> Authentication -> Add User (Email/Password).
2. **Copy UID**: Copy the UID of the newly created user.
3. **Firestore Entry**:
   - Go to Firestore Database.
   - Create a collection named `admins`.
   - Create a document with the **ID as the copied UID**.
   - Add fields:
     - `uid`: (string) [The UID]
     - `email`: (string) [The User Email]
     - `role`: (string) `superadmin`
     - `createdAt`: (timestamp) [Current Date]

## Project Structure

- `src/app`: Next.js page routes and layouts.
- `src/components`: Reusable UI components (Home, Admin, Layout, UI).
- `src/firebase`: Firebase configuration, hooks, and non-blocking update utilities.
- `src/types`: TypeScript interfaces for the application's data models.
- `docs/backend.json`: The source-of-truth blueprint for data entities and database structure.

## Getting Started

To view the site, explore the landing page at `/`. To manage content, navigate to the `/admin` page.
