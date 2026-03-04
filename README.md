© 2026 Elvis. All rights reserved. No part of this project may be modified, redistributed, or used without explicit permission from the author.

# Soleman Construction Co. Ltd - High-End Architectural Suite

This is a premium, production-ready Next.js 15 application built for Soleman Construction. It serves as both a high-end architectural portfolio and a comprehensive administrative command center.

## 🏛️ Project Vision
The application is designed to reflect the precision and luxury of Soleman's architectural projects. It bridges the gap between technical blueprinting and realized masterpieces through interactive storytelling and AI-enhanced management.

## 🚀 Key Features
- **Interactive Hero**: A "Blueprint-to-Reality" slider comparing technical drawings with finished photography.
- **AI Architectural Writer**: Built-in Gemini AI that transforms basic project notes into sophisticated, high-end copy.
- **Lead Pipeline**: Integrated "Quick Quote" estimate requests and testimonial submission systems.
- **Personnel Security**: Multi-tier administrative system (Super Admin vs. Staff) with real-time session verification.

## 📡 GOING LIVE: STEP-BY-STEP

### Step 1: Push to GitHub
Run these commands in your terminal **one by one**. Do NOT copy the ``` symbols. If you see the error `bash: __vsc_prompt_cmd_original: command not found`, it means you pasted the formatting symbols by mistake. 

Copy only the text of the command:

1. `git init`
2. `git add .`
3. `git commit -m "Finalize high-end architectural suite"`
4. `git branch -M main`
5. `git remote add origin https://github.com/Elvis-Ngibuini/Soleman-Construction-Co.-Ltd.git`
6. `git push -u origin main`

### Step 2: Connect Firebase App Hosting
1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Select your project and navigate to **App Hosting**.
3. Click "Get Started" and connect the repository you just pushed to.
4. Firebase will automatically build and deploy your Next.js site.

### Step 3: Authorize Admin Account (CRITICAL)
To access the `/dashboard`, you must manually authorize your account:
1. Sign in to your site's `/login` page using your email.
2. Note your **Auth UID** from the error message that appears.
3. In the Firebase Console, go to **Firestore Database**.
4. Create a collection named **`Admins`** (case-sensitive).
5. Create a document where the **Document ID** is exactly your UID.
6. Add these fields: 
   - `email`: (Your email)
   - `role`: "superadmin"
   - `createdAt`: (Server Timestamp)

---
© 2026 Soleman Construction Co. Ltd. Engineered for Architectural Excellence.