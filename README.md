© 2026 Elvis. All rights reserved. No part of this project may be modified, redistributed, or used without explicit permission from the author.

# Soleman Construction Co. Ltd - High-End Architectural Suite

This is a premium, production-ready Next.js 15 application built for Soleman Construction. It serves as both a high-end architectural portfolio and a comprehensive administrative command center.

## 🏛️ Project Vision
The application is designed to reflect the precision and luxury of Soleman's architectural projects. It bridges the gap between technical blueprinting and realized masterpieces through interactive storytelling and AI-enhanced management.

## 🚀 Key Features

### 💎 For Clients (Frontend)
- **Interactive Hero**: A "Blueprint-to-Reality" slider comparing technical drawings with finished photography.
- **Architectural Portfolio**: A curated gallery of projects with deep-dive modals detailing locations, timelines, and status.
- **Plot-to-Keys Roadmap**: An interactive journey through the Soleman construction process.
- **Lead Pipeline**: Integrated "Quick Quote" estimate requests and testimonial submission systems.

### 🛠️ For Staff (Admin Dashboard)
- **AI Architectural Writer**: Built-in Gemini AI that transforms basic project notes into sophisticated, high-end copy.
- **Real-time CMS**: Full control over site headlines, hero images, services, and the project roadmap.
- **Lead Management**: Centralized registries for inquiries and construction estimates with status tracking.
- **Personnel Security**: Multi-tier administrative system (Super Admin vs. Staff) with real-time session verification.

## 💻 Tech Stack
- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS + ShadCN UI + Framer Motion
- **Backend**: Firebase (Firestore, Auth, Storage)
- **AI**: Genkit + Gemini 2.5 Flash
- **Deployment**: Firebase App Hosting (GitHub Integrated)

## 🔑 DEPLOYMENT & BOOTSTRAP

### Step 1: Push to GitHub
Connect your repository to **Firebase App Hosting** in the Firebase Console.

### Step 2: Environment Variables
Add your `GEMINI_API_KEY` to the Firebase App Hosting environment variables for AI features.

### Step 3: Authorize Admin Account
To access the `/dashboard`, you must manually create a record in Firestore:
1. Sign in to your site's `/login` page.
2. Note your **Auth UID** from the error message.
3. In Firestore, create a collection named **`Admins`**.
4. Create a document with the **Document ID** as your UID.
5. Add fields: `email`, `role: "superadmin"`, and `createdAt: serverTimestamp()`.

---
© 2024 Soleman Construction Co. Ltd. Engineered for Architectural Excellence.
