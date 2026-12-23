# MillLedger AI 🏭🎙️

An AI-powered, voice-first, bilingual (Urdu/English RTL) MERN stack ledger web application designed for spinning mill contractors and workers with simplified, icon-driven UX.

## ✨ Key Features
- **Voice-to-JSON AI:** Speak in Roman Urdu or Urdu to log attendance and advances using **Google Gemini 2.5 Flash**.
- **Parchi / Register Scanner (OCR):** Upload handwritten attendance slips to extract structured records with Gemini Vision.
- **Bilingual & Accessible UI:** Instant **Urdu (RTL)** / **English (LTR)** language toggle and **Dark / Light (Black & White)** theme toggle.
- **Visual Analytics:** Live Bar Chart, Pie Chart, and Overview Table built with **Recharts**.
- **Real-World Mill Logic:** Compound Unique Indexes (prevents duplicate attendance), Upsert logic, Soft Delete, and automatic monthly net salary calculation with 80% advance alerts.

## 🛠️ Tech Stack
- **Frontend:** React, Vite, Tailwind CSS v4, Axios, Lucide React, Recharts
- **Backend:** Node.js, Express.js, MongoDB Atlas, Mongoose, Multer
- **AI:** Google Gemini API (`@google/genai`)

## 🚀 Run Locally
1. Clone the repo and install dependencies in both `server/` and `client/`.
2. Add `MONGO_URI`, `PORT=5000`, and `GEMINI_API_KEY` in `server/.env`.
3. Run backend: `cd server && npm run dev`
4. Run frontend: `cd client && npm run dev`
