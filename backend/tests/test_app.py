"""Pytest suite for Portfolio Flask API & Static Serving."""

from __future__ import annotations

import json
from pathlib import Path

import pytest

from backend.app import DEFAULT_PROJECTS, create_app


@pytest.fixture()
def client(tmp_path: Path):
    projects_file = tmp_path / "projects.json"
    projects_file.write_text(json.dumps(DEFAULT_PROJECTS), encoding="utf-8")
    contact_file = tmp_path / "contact_messages.json"
    contact_file.write_text("[]", encoding="utf-8")

    app = create_app(
        {
            "TESTING": True,
            "PROJECTS_DATA_FILE": str(projects_file),
            "CONTACT_LOG_FILE": str(contact_file),
            "DISABLE_RATE_LIMIT": True,
        }
    )
    with app.test_client() as test_client:
        yield test_client, contact_file, projects_file


def test_health_endpoint(client):
    test_client, _, _ = client
    res = test_client.get("/api/health")
    assert res.status_code == 200
    body = res.get_json()
    assert body["status"] == "ok"
    assert body["service"] == "portfolio-flask-api"


def test_list_and_filter_projects(client):
    test_client, _, _ = client
    res = test_client.get("/api/projects")
    assert res.status_code == 200
    data = res.get_json()
    assert data["count"] == 6
    titles = {p["title"] for p in data["projects"]}
    assert "EDGE-VISION" in titles
    assert "InterviewVault" in titles
    assert "ASCII Eyes" in titles

    filtered = test_client.get("/api/projects?category=ai-systems")
    assert filtered.status_code == 200
    assert filtered.get_json()["count"] == 3


def test_contact_validation_rejects_bad_input(client):
    test_client, _, _ = client
    res = test_client.post(
        "/api/contact",
        json={"name": "A", "email": "not-an-email", "subject": "Hi", "message": "short"},
    )
    assert res.status_code == 400
    assert "error" in res.get_json()


def test_contact_submission_persists_message(client):
    test_client, contact_file, _ = client
    res = test_client.post(
        "/api/contact",
        json={
            "name": "Recruiter Name",
            "email": "recruiter@example.com",
            "subject": "SWE Intern Interview",
            "message": "We would like to discuss EDGE-VISION and schedule a technical screen.",
        },
    )
    assert res.status_code == 201
    saved = json.loads(contact_file.read_text(encoding="utf-8"))
    assert len(saved) == 1
    assert saved[0]["email"] == "recruiter@example.com"


def test_create_project_requires_authorization(client):
    test_client, _, _ = client
    res = test_client.post(
        "/api/projects",
        json={"title": "Unauthorized Test", "summary": "Should fail with 401 without admin auth."},
    )
    assert res.status_code == 401


def test_resume_download_headers(client):
    test_client, _, _ = client
    res = test_client.get("/resume.pdf")
    assert res.status_code == 200
    assert res.mimetype == "application/pdf"
    assert "Ravuri_Lajwanth_Resume.pdf" in res.headers.get("Content-Disposition", "")
    res.close()


def test_index_serves_html(client):
    test_client, _, _ = client
    res = test_client.get("/")
    assert res.status_code == 200
    assert b"Lajwanth V N P Ravuri" in res.data
