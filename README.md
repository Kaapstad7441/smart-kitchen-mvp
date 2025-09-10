Smart Kitchen — Clickable MVP (demo)
====================================

This folder contains a React demo of Smart Kitchen with a mandatory Tinder-style onboarding flow.

How to run locally:
1. Unzip the folder.
2. In the project root run:
   npm install
   npm start
3. The app opens at http://localhost:3000

Notes:
- The demo uses react-tinder-card for onboarding swipes.
- Minimal styling provided in src/index.css (no Tailwind build required).
- Onboarding is mandatory each page load (as requested).
- Data (inventory, meals, cart, shared list) persist in localStorage.
