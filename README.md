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
- **CI/CD**: GitHub Actions (Build Verification)

## 📡 GOING LIVE: STEP-BY-STEP

### Step 1: Push to GitHub
Run these commands in your terminal one by one to sync your local code with your repository. Ensure the `remote add` command is on a single line:

```bash
git init
git add .
git commit -m "Finalize high-end architectural suite"
git branch -M main
git remote add origin https://github.com/Elvis-Ngibuini/Soleman-Construction-Co.-Ltd.git
git push -u origin main
```

### Step 2: Connect Firebase App Hosting
1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Select your project and navigate to **App Hosting**.
3. Click "Get Started" and connect the repository you just pushed to.
4. Firebase will automatically build and deploy your Next.js site.

### Step 3: Environment Variables (AI Features)
To enable the **AI Architectural Writer**, add your `GEMINI_API_KEY` as a secret in the Firebase App Hosting settings.

### Step 4: Authorize Admin Account
To access the `/dashboard`, you must manually authorize your account in Firestore:
1. Sign in to your site's `/login` page.
2. Note your **Auth UID** from the error message that appears.
3. In the Firebase Console, go to **Firestore Database**.
4. Create a collection named **`Admins`**.
5. Create a document where the **Document ID** is exactly your UID.
6. Add these fields: 
   - `email`: (Your email)
   - `role`: "superadmin"
   - `createdAt`: serverTimestamp()

---
© 2026 Soleman Construction Co. Ltd. Engineered for Architectural Excellence.