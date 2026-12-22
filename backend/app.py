"""Python Flask Backend for Lajwanth V N P Ravuri's Portfolio.

Supports:
- Static serving of public/ during development or container deployment
- Health check (/api/health)
- Project retrieval & authenticated publishing (/api/projects)
- Contact form validation, rate limiting, and Firestore / JSON persistence (/api/contact)
- Resume download with Content-Disposition attachment header (/resume.pdf)
"""

from __future__ import annotations

import json
import os
import re
import smtplib
import threading
import time
from datetime import datetime, timezone
from email.message import EmailMessage
from pathlib import Path
from typing import Any

from dotenv import load_dotenv
from flask import Flask, jsonify, request, send_file, send_from_directory
from flask_cors import CORS

BASE_DIR = Path(__file__).resolve().parent.parent
PUBLIC_DIR = BASE_DIR / "public"
DATA_DIR = Path(__file__).resolve().parent / "data"
PROJECTS_DATA_FILE = DATA_DIR / "projects.json"
CONTACT_LOG_FILE = DATA_DIR / "contact_messages.json"

load_dotenv(Path(__file__).resolve().parent / ".env")

EMAIL_REGEX = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]{2,}$")
RATE_WINDOW_SECONDS = 600
RATE_MAX_REQUESTS = 5
_rate_lock = threading.Lock()
_rate_buckets: dict[str, list[float]] = {}

DEFAULT_PROJECTS: list[dict[str, Any]] = [
    {
        "id": "edge-vision",
        "title": "EDGE-VISION",
        "tagline": "Automated Edge AI Surveillance & Court-Admissible Forensic Evidence Pipeline",
        "category": "ai-systems",
        "featured": True,
        "visibility": "private",
        "order": 1,
        "image": "./assets/images/projects/edge-vision.svg",
        "summary": (
            "EDGE-VISION turns edge surveillance footage into tamper-evident, court-admissible digital proof. "
            "An edge device runs YOLOv8n event detection, seals frames into a SHA-256 Merkle tree, anchors the Merkle root "
            "on an EVM smart contract, and generates a PDF certificate mapped directly to Section 63 of India's "
            "Bharatiya Sakshya Adhiniyam (BSA) 2023."
        ),
        "highlights": [
            "Four-layer decoupled pipeline (Detect -> Preserve -> Verify -> Certify) with clean module boundaries.",
            "Clip-level SHA-256 Merkle sealing lets verifiers prove an individual frame is untampered without exposing full clips.",
            "Privacy-preserving on-chain anchoring: only the Merkle root and device metadata go on-chain — never raw video.",
            "Legal-to-technical mapping: Section 63(4) BSA certificate fields auto-populate with hashes, device ID, and QR tx proof.",
            "Low-cost hardware targets: ~₹1,500–2,000 (ESP32-CAM tier) and ~₹8,000 (Raspberry Pi 4 edge compute tier)."
        ],
        "tech": ["Python 3", "YOLOv8n (ONNX/NCNN)", "OpenCV", "SHA-256 Merkle", "Solidity / Hardhat", "web3.py", "FastAPI", "ReportLab"],
        "githubUrl": None,
        "demoUrl": None,
    },
    {
        "id": "interview-vault",
        "title": "InterviewVault",
        "tagline": "Structured Interview Intelligence Platform, Privacy-First AI Prep & MCP Server",
        "category": "fullstack",
        "featured": True,
        "visibility": "private",
        "order": 2,
        "image": "./assets/images/projects/interview-vault.svg",
        "summary": (
            "InterviewVault replaces generic interview preparation with verified, company-specific student interview records. "
            "Candidates filter across company, role, outcome, difficulty, and date, upload PDFs parsed locally in-browser "
            "for zero-storage resume analysis via Gemini 2.5 Flash, and query the corpus externally through an MCP server."
        ),
        "highlights": [
            "Multi-facet infinite search combining 6 independent PostgreSQL filters and 3 sort keys in a single query path.",
            "Typed Gemini 2.5 Flash output via Vercel AI SDK Output.object() + Zod schemas (readiness score, skill gaps, 4-week study plan).",
            "Privacy-preserving resume parsing: PDF extraction runs client-side with lazy-loaded pdf.js so resume files are never stored.",
            "Trigger-safe Supabase Auth (OAuth + Email/Password) with protected routes and a 4-step relational submission wizard.",
            "Exposes normalized interview records programmatically via a Model Context Protocol (MCP) server for external AI agents."
        ],
        "tech": ["TypeScript", "PostgreSQL", "Supabase Auth", "Gemini 2.5 Flash", "Vercel AI SDK + Zod", "pdf.js", "MCP Server"],
        "githubUrl": None,
        "demoUrl": None,
    },
    {
        "id": "ai-ats-resume-checker",
        "title": "AI ATS Resume Checker",
        "tagline": "ATS Compatibility Scoring, Formatting Audit & XYZ Bullet Optimization",
        "category": "ai-systems",
        "featured": False,
        "visibility": "public",
        "order": 3,
        "image": "./assets/images/projects/ats-checker.svg",
        "summary": (
            "Interactive web app that extracts text from uploaded PDF, DOCX, and TXT resumes directly in the browser, "
            "compares them against target job descriptions using the Google Gemini API, and delivers a structured ATS "
            "score, keyword gaps, formatting audit, and XYZ-formula bullet suggestions."
        ),
        "highlights": [
            "Multi-format client-side extraction supporting PDF (pdfjs-dist), DOCX (mammoth), and TXT files.",
            "Returns match score, executive summary, missing critical/preferred keywords, and formatting audit.",
            "Built with React 19, Vite, TypeScript, Tailwind CSS, and Framer Motion with clean modular architecture."
        ],
        "tech": ["TypeScript", "React 19", "Vite", "Tailwind CSS", "Google Gemini API", "pdfjs-dist", "mammoth"],
        "githubUrl": "https://github.com/rlvnPhanindra/AI_ATS_Resume_checker",
        "demoUrl": None,
    },
    {
        "id": "ai-browser-task-agent",
        "title": "AI Browser Task Agent",
        "tagline": "Autonomous Web Workflow Execution with Playwright & Gradio",
        "category": "automation",
        "featured": False,
        "visibility": "public",
        "order": 4,
        "image": "./assets/images/projects/browser-agent.svg",
        "summary": (
            "Containerized Python agent that converts natural-language instructions into multi-step Chromium browser "
            "actions via Playwright and Gradio, supporting multiple LLM providers and persistent browser sessions."
        ),
        "highlights": [
            "Multi-provider LLM orchestration (OpenAI, Anthropic, Google) with optional custom browser integration.",
            "Supports persistent browser sessions, DOM extraction, and multi-step form workflows.",
            "Packaged with Dockerfile and docker-compose.yml alongside a live Gradio monitoring UI."
        ],
        "tech": ["Python", "Playwright", "browser-use", "Gradio", "Docker"],
        "githubUrl": "https://github.com/rlvnPhanindra/AI-Browser-Task-Agent",
        "demoUrl": None,
    },
    {
        "id": "ecommerce-monorepo",
        "title": "Full-Stack E-Commerce Platform",
        "tagline": "Modular Next.js Storefront, Node.js REST Backend & Prisma ORM Monorepo",
        "category": "fullstack",
        "featured": False,
        "visibility": "public",
        "order": 5,
        "image": "./assets/images/projects/ecommerce.svg",
        "summary": (
            "End-to-end e-commerce web platform organized as a clean TypeScript monorepo separating the Next.js storefront "
            "(packages/frontend) from the Node.js + Prisma REST backend (packages/backend)."
        ),
        "highlights": [
            "Clean monorepo architecture dividing UI storefront and backend business logic.",
            "Type-safe relational data modeling for products, carts, and orders with Prisma ORM.",
            "RESTful API contracts supporting catalog browsing, cart state, and order workflows."
        ],
        "tech": ["Next.js", "TypeScript", "Node.js", "Prisma ORM", "REST APIs"],
        "githubUrl": "https://github.com/rlvnPhanindra/E-Commerce-Website-for-Online-Shopping",
        "demoUrl": None,
    },
    {
        "id": "ascii-eyes",
        "title": "ASCII Eyes",
        "tagline": "Real-Time Video-to-ASCII Line-Art Reveal & Frame Renderer",
        "category": "ai-systems",
        "featured": False,
        "visibility": "public",
        "order": 6,
        "image": "./assets/images/projects/ascii-eyes.svg",
        "summary": (
            "Python visual rendering tool built with OpenCV, NumPy, and pygame that auto-crops video letterboxing, "
            "maps frame luminance to configurable ASCII character ramps, and opens with a randomized line-art draw-in "
            "intro animation."
        ),
        "highlights": [
            "Automatic bounding-box detection crops black bars around video frames via OpenCV grayscale thresholding.",
            "Downsamples each frame into a tunable COLS × rows ASCII grid using a brightness character ramp.",
            "Renders live in pygame with randomized intro reveal timing and blackout-frame hold protection."
        ],
        "tech": ["Python", "OpenCV", "NumPy", "pygame"],
        "githubUrl": "https://github.com/rlvnPhanindra/Eyes",
        "demoUrl": None,
    },
]


def _init_firebase() -> tuple[Any, Any]:
    """Initialize Firebase Admin SDK when a valid service account file exists."""
    cred_path_raw = os.getenv("FIREBASE_CREDENTIALS_PATH", "backend/serviceAccountKey.json")
    cred_path = Path(cred_path_raw)
    if not cred_path.is_absolute():
        cred_path = BASE_DIR / cred_path

    if not cred_path.exists():
        return None, None

    try:
        import firebase_admin
        from firebase_admin import auth as fb_auth, credentials, firestore

        if not firebase_admin._apps:
            cred = credentials.Certificate(str(cred_path))
            firebase_admin.initialize_app(cred)
        return firestore.client(), fb_auth
    except Exception:
        return None, None


def _ensure_local_data_files() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    if not PROJECTS_DATA_FILE.exists():
        PROJECTS_DATA_FILE.write_text(json.dumps(DEFAULT_PROJECTS, indent=2), encoding="utf-8")
    if not CONTACT_LOG_FILE.exists():
        CONTACT_LOG_FILE.write_text("[]", encoding="utf-8")


def _check_rate_limit(client_ip: str) -> bool:
    """Return True if request is allowed under sliding-window rate limit."""
    now = time.time()
    cutoff = now - RATE_WINDOW_SECONDS
    with _rate_lock:
        timestamps = [ts for ts in _rate_buckets.get(client_ip, []) if ts > cutoff]
        if len(timestamps) >= RATE_MAX_REQUESTS:
            _rate_buckets[client_ip] = timestamps
            return False
        timestamps.append(now)
        _rate_buckets[client_ip] = timestamps
        return True


def _validate_contact_payload(data: dict[str, Any]) -> tuple[dict[str, str] | None, str | None]:
    if not isinstance(data, dict):
        return None, "Invalid JSON payload."

    name = str(data.get("name", "")).strip()
    email = str(data.get("email", "")).strip()
    subject = str(data.get("subject", "")).strip()
    message = str(data.get("message", "")).strip()

    if len(name) < 2 or len(name) > 100:
        return None, "Name must be between 2 and 100 characters."
    if not EMAIL_REGEX.match(email) or len(email) > 140:
        return None, "Please provide a valid email address."
    if len(subject) < 3 or len(subject) > 160:
        return None, "Subject must be between 3 and 160 characters."
    if len(message) < 10 or len(message) > 3000:
        return None, "Message must be between 10 and 3000 characters."

    return {
        "name": name,
        "email": email,
        "subject": subject,
        "message": message,
        "createdAt": datetime.now(timezone.utc).isoformat(),
    }, None


def _send_optional_smtp_notification(entry: dict[str, str]) -> bool:
    smtp_host = os.getenv("SMTP_HOST", "").strip()
    smtp_user = os.getenv("SMTP_USER", "").strip()
    smtp_pass = os.getenv("SMTP_PASSWORD", "").strip()
    notify_to = os.getenv("CONTACT_NOTIFY_TO", "lajwanthvnpravuri@gmail.com").strip()

    if not (smtp_host and smtp_user and smtp_pass and notify_to):
        return False

    try:
        smtp_port = int(os.getenv("SMTP_PORT", "587"))
        msg = EmailMessage()
        msg["Subject"] = f"[Portfolio Contact] {entry['subject']}"
        msg["From"] = smtp_user
        msg["To"] = notify_to
        msg["Reply-To"] = entry["email"]
        msg.set_content(
            f"Name: {entry['name']}\n"
            f"Email: {entry['email']}\n"
            f"Timestamp: {entry['createdAt']}\n\n"
            f"{entry['message']}\n"
        )
        with smtplib.SMTP(smtp_host, smtp_port, timeout=8) as server:
            server.starttls()
            server.login(smtp_user, smtp_pass)
            server.send_message(msg)
        return True
    except Exception:
        return False


def create_app(test_config: dict[str, Any] | None = None) -> Flask:
    app = Flask(__name__, static_folder=str(PUBLIC_DIR), static_url_path="")
    app.config["SEND_FILE_MAX_AGE_DEFAULT"] = 0
    if test_config:
        app.config.update(test_config)

    origins = [o.strip() for o in os.getenv("CORS_ORIGINS", "*").split(",") if o.strip()]
    CORS(app, resources={r"/api/*": {"origins": origins}})

    _ensure_local_data_files()
    if app.config.get("TESTING") and not app.config.get("ENABLE_FIREBASE_IN_TESTS", False):
        db_client, fb_auth = None, None
    else:
        db_client, fb_auth = _init_firebase()

    @app.get("/api/health")
    def health() -> Any:
        return jsonify({
            "status": "ok",
            "service": "portfolio-flask-api",
            "storageMode": "firestore" if db_client is not None else "local-json",
            "timestamp": datetime.now(timezone.utc).isoformat(),
        })

    @app.get("/api/projects")
    def list_projects() -> Any:
        category = request.args.get("category", "all").strip()
        source = "flask-local-json"
        projects: list[dict[str, Any]] = []

        if db_client is not None:
            try:
                docs = db_client.collection("projects").order_by("order").stream()
                projects = [{"id": d.id, **d.to_dict()} for d in docs]
                source = "flask-firestore"
            except Exception:
                projects = []

        if not projects:
            projects_file = Path(app.config.get("PROJECTS_DATA_FILE", PROJECTS_DATA_FILE))
            projects = json.loads(projects_file.read_text(encoding="utf-8"))

        if category and category != "all":
            projects = [p for p in projects if p.get("category") == category]

        return jsonify({"projects": projects, "count": len(projects), "source": source})

    @app.post("/api/projects")
    def create_project() -> Any:
        allow_local = os.getenv("ALLOW_LOCAL_ADMIN_WRITE", "false").lower() == "true"
        admin_email = os.getenv("ADMIN_EMAIL", "lajwanthvnpravuri@gmail.com").lower()
        authorized = bool(app.config.get("TESTING_ALLOW_ADMIN_WRITE", False))

        if not authorized:
            auth_header = request.headers.get("Authorization", "")
            if auth_header.startswith("Bearer ") and fb_auth is not None:
                token = auth_header.split(" ", 1)[1].strip()
                try:
                    decoded = fb_auth.verify_id_token(token)
                    if str(decoded.get("email", "")).lower() == admin_email:
                        authorized = True
                except Exception:
                    authorized = False
            elif allow_local and os.getenv("FLASK_ENV", "production") == "development":
                authorized = True

        if not authorized:
            return jsonify({"error": "Unauthorized. Valid Firebase Admin authentication is required."}), 401

        payload = request.get_json(silent=True) or {}
        title = str(payload.get("title", "")).strip()
        summary = str(payload.get("summary", "")).strip()
        category = str(payload.get("category", "fullstack")).strip()
        if len(title) < 2 or len(summary) < 10:
            return jsonify({"error": "Project title (>= 2 chars) and summary (>= 10 chars) are required."}), 400

        project_id = str(payload.get("id") or re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-"))
        new_project = {
            "id": project_id,
            "title": title,
            "tagline": str(payload.get("tagline", "")).strip(),
            "category": category,
            "featured": bool(payload.get("featured", False)),
            "visibility": "public" if payload.get("githubUrl") else "private",
            "order": int(payload.get("order", 99)),
            "image": str(payload.get("image") or "./assets/images/projects/edge-vision.svg"),
            "summary": summary,
            "highlights": payload.get("highlights") if isinstance(payload.get("highlights"), list) else [],
            "tech": payload.get("tech") if isinstance(payload.get("tech"), list) else [],
            "githubUrl": payload.get("githubUrl") or None,
            "demoUrl": payload.get("demoUrl") or None,
        }

        if db_client is not None:
            db_client.collection("projects").document(project_id).set(new_project)
            return jsonify({"message": "Project saved to Firestore.", "project": new_project}), 201

        projects_file = Path(app.config.get("PROJECTS_DATA_FILE", PROJECTS_DATA_FILE))
        existing = json.loads(projects_file.read_text(encoding="utf-8"))
        existing.append(new_project)
        projects_file.write_text(json.dumps(existing, indent=2), encoding="utf-8")
        return jsonify({"message": "Project saved to local storage.", "project": new_project}), 201

    @app.post("/api/contact")
    def submit_contact() -> Any:
        client_ip = request.headers.get("X-Forwarded-For", request.remote_addr or "unknown").split(",")[0].strip()
        if not app.config.get("DISABLE_RATE_LIMIT", False) and not _check_rate_limit(client_ip):
            return jsonify({"error": "Too many messages sent recently. Please wait a few minutes and try again."}), 429

        raw = request.get_json(silent=True) or {}
        if str(raw.get("website", "")).strip():
            # Honeypot triggered -> accept silently without storing spam
            return jsonify({"message": "Message received."}), 200

        entry, err = _validate_contact_payload(raw)
        if err or entry is None:
            return jsonify({"error": err}), 400

        saved_to = "local-json"
        if db_client is not None:
            try:
                db_client.collection("contact_messages").add(entry)
                saved_to = "firestore"
            except Exception:
                saved_to = "local-json"

        if saved_to == "local-json":
            contact_file = Path(app.config.get("CONTACT_LOG_FILE", CONTACT_LOG_FILE))
            contact_file.parent.mkdir(parents=True, exist_ok=True)
            logs = json.loads(contact_file.read_text(encoding="utf-8")) if contact_file.exists() else []
            logs.append(entry)
            contact_file.write_text(json.dumps(logs, indent=2), encoding="utf-8")

        emailed = _send_optional_smtp_notification(entry)
        return jsonify({
            "message": "Thank you! Your message has been saved securely.",
            "storage": saved_to,
            "emailSent": emailed,
        }), 201

    @app.get("/resume.pdf")
    def download_resume() -> Any:
        resume_path = PUBLIC_DIR / "resume.pdf"
        if not resume_path.exists():
            return jsonify({"error": "Resume not found."}), 404
        return send_file(
            resume_path,
            mimetype="application/pdf",
            as_attachment=True,
            download_name="Ravuri_Lajwanth_Resume.pdf",
        )

    @app.get("/")
    def serve_index() -> Any:
        return send_from_directory(PUBLIC_DIR, "index.html")

    @app.errorhandler(404)
    def handle_not_found(_err: Any) -> Any:
        if request.path.startswith("/api/"):
            return jsonify({"error": "API endpoint not found."}), 404
        fallback = PUBLIC_DIR / "404.html"
        if fallback.exists():
            return send_from_directory(PUBLIC_DIR, "404.html"), 404
        return jsonify({"error": "Not found."}), 404

    return app


app = create_app()

if __name__ == "__main__":
    port = int(os.getenv("PORT", "5000"))
    debug = os.getenv("FLASK_ENV", "development") == "development"
    app.run(host="127.0.0.1", port=port, debug=debug)
