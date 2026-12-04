# Lajwanth V N P Ravuri — Developer Portfolio

Recruiter-focused developer portfolio built with **vanilla HTML5, CSS3, ES6+ JavaScript**, a **Python Flask** backend API, and **Firebase** (Cloud Firestore, Authentication, Storage, and Hosting).

- **Live Portfolio (GitHub Pages):** https://rlvnphanindra.github.io/Lajwanth-Portofolio/
- **Repository:** https://github.com/rlvnPhanindra/Lajwanth-Portofolio
- **Contact:** lajwanthvnpravuri@gmail.com | [LinkedIn](https://www.linkedin.com/in/lajwanth-v-n-p-ravuri) | [GitHub](https://github.com/rlvnPhanindra)

---

## Architecture Overview

```text
Lajwanth-Portofolio/
├── public/                        # Static frontend (Firebase Hosting & GitHub Pages)
│   ├── index.html                 # 10-section responsive portfolio
│   ├── admin.html                 # Firebase Auth + Firestore project manager
│   ├── 404.html                   # Custom fallback route
│   ├── resume.pdf                 # Latest resume PDF
│   ├── css/                       # Design tokens, base reset, grid layout, components
│   ├── js/
│   │   ├── config/                # portfolio-data.js + firebase-config.js
│   │   ├── services/              # api-service.js, firestore-service.js, auth-service.js
│   │   └── ui/                    # theme, navbar, projects, credentials, modal, contact
│   └── assets/
│       ├── images/                # Portrait avatar, OG card, architectural SVG diagrams
│       ├── docs/                  # Ravuri_Lajwanth_Resume.pdf
│       └── certifications/        # All 44 verified certificates & awards
├── backend/
│   ├── app.py                     # Flask REST API (/api/health, /api/projects, /api/contact)
│   ├── seed_firestore.py          # Idempotent Firestore project seeder
│   ├── requirements.txt           # Flask, flask-cors, firebase-admin, pytest, gunicorn
│   ├── .env.example               # Safe environment template
│   └── tests/test_app.py          # Pytest endpoint & validation suite
├── firebase.json                  # Hosting, headers, Firestore & Storage rule mappings
├── firestore.rules                # Validated public writes + owner-only admin security rules
├── storage.rules                  # Public read + admin write rules
└── .github/workflows/deploy.yml   # GitHub Pages CI/CD for ./public
```

---

## Running Locally (Frontend + Python Flask API)

```powershell
# 1. Create virtual environment & install dependencies
python -m venv backend/.venv
.\backend\.venv\Scripts\Activate.ps1
pip install -r backend/requirements.txt

# 2. Configure local environment (optional Firebase Admin & SMTP credentials)
Copy-Item backend/.env.example backend/.env

# 3. Start the Flask development server
python backend/app.py
```

Open `http://127.0.0.1:5000` in your browser.

### Run Backend Automated Tests

```powershell
.\backend\.venv\Scripts\python.exe -m pytest -v backend/tests/test_app.py
```

---

## Connecting Your Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/) and click **Create a project**.
2. Enable **Cloud Firestore**, **Firebase Authentication** (Email/Password provider), and **Firebase Hosting**.
3. Create your admin user under **Authentication -> Users** matching `lajwanthvnpravuri@gmail.com`.
4. Copy your Web App SDK config into `public/js/config/firebase-config.js` (`FIREBASE_CONFIG`). *(Web SDK config keys are intentionally public and protected by `firestore.rules`.)*
5. Copy `.firebaserc.example` to `.firebaserc` and put your Firebase Project ID.
6. Deploy security rules & hosting:
   ```bash
   firebase login
   firebase deploy --only firestore:rules,storage,hosting
   ```
7. *(Optional)* To use Firebase Admin SDK in Flask or seed projects via script:
   - Download a Service Account JSON from **Project Settings -> Service Accounts** and save it as `backend/serviceAccountKey.json` (gitignored).
   - Run:
     ```powershell
     .\backend\.venv\Scripts\python.exe backend/seed_firestore.py
     ```

---

## Deploying Static Frontend to GitHub Pages

Pushing changes to `main` automatically triggers `.github/workflows/deploy.yml`, which uploads and publishes `./public` directly to GitHub Pages without requiring a Node/Vite build step.
