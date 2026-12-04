"""One-time / idempotent script to seed Firestore 'projects' collection."""

from __future__ import annotations

import os
from pathlib import Path

import firebase_admin
from dotenv import load_dotenv
from firebase_admin import credentials, firestore

from app import DEFAULT_PROJECTS

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(Path(__file__).resolve().parent / ".env")


def main() -> None:
    cred_path = Path(os.getenv("FIREBASE_CREDENTIALS_PATH", "backend/serviceAccountKey.json"))
    if not cred_path.is_absolute():
        cred_path = BASE_DIR / cred_path

    if not cred_path.exists():
        raise FileNotFoundError(
            f"Firebase Admin service account JSON not found at {cred_path}. "
            "Download it from Firebase Console -> Project Settings -> Service Accounts."
        )

    if not firebase_admin._apps:
        cred = credentials.Certificate(str(cred_path))
        firebase_admin.initialize_app(cred)
    db = firestore.client()

    for project in DEFAULT_PROJECTS:
        db.collection("projects").document(project["id"]).set(project, merge=True)
        print(f"Seeded project: {project['id']}")

    print("Firestore projects seeding complete.")


if __name__ == "__main__":
    main()
