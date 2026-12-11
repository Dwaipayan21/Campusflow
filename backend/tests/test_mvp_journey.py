import sys
from pathlib import Path
from unittest.mock import MagicMock, patch
import mongomock
import pytest
from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.config import settings
from app.database import set_database_override
from app.main import app
from app.seed import seed_demo_users


@pytest.fixture()
def client():
    mock_client = mongomock.MongoClient()
    test_db = mock_client["campusflow_test"]
    set_database_override(test_db)
    seed_demo_users(test_db)
    with TestClient(app) as c:
        yield c
    set_database_override(None)


def test_public_admin_registration_blocked(client: TestClient):
    res = client.post(
        "/api/auth/register",
        json={
            "name": "Bad Actor",
            "email": "attacker@campusflow.edu",
            "password": "Password123",
            "role": "admin",
        },
    )
    assert res.status_code == 403


def test_full_mvp_journey_with_duplicate_hostel_b_wifi(client: TestClient, monkeypatch):
    monkeypatch.setattr(settings, "ADAPTION_API_KEY", "")
    # 1. Student 1 registers
    reg1 = client.post(
        "/api/auth/register",
        json={
            "name": "Riya Sen",
            "email": "riya@campusflow.edu",
            "password": "Password123",
            "role": "student",
        },
    )
    assert reg1.status_code == 201
    s1_token = reg1.json()["accessToken"]
    s1_headers = {"Authorization": f"Bearer {s1_token}"}

    # 2. Student 2 registers
    reg2 = client.post(
        "/api/auth/register",
        json={
            "name": "Kabir Roy",
            "email": "kabir@campusflow.edu",
            "password": "Password123",
            "role": "student",
        },
    )
    assert reg2.status_code == 201
    s2_token = reg2.json()["accessToken"]
    s2_headers = {"Authorization": f"Bearer {s2_token}"}

    # 3. Student 1 submits first Hostel B Wi-Fi complaint (without TrueFoundry creds -> explicit fallback)
    c1 = client.post(
        "/api/complaints",
        headers=s1_headers,
        json={
            "title": "No Wi-Fi connectivity in Hostel Block B 3rd floor",
            "description": "Eduroam and CampusNet SSIDs drop every 5 minutes in rooms 301 to 318.",
            "category": "Wi-Fi & Network",
            "location": "Hostel Block B, 3rd Floor",
        },
    )
    assert c1.status_code == 201
    comp1 = c1.json()["complaint"]
    assert comp1["aiRecommendation"]["aiStatus"] == "failed"
    inc_id = comp1["incidentId"]
    assert inc_id is not None

    # 4. Student 2 submits similar Hostel B Wi-Fi complaint -> must link to same incident!
    c2 = client.post(
        "/api/complaints",
        headers=s2_headers,
        json={
            "title": "Wi-Fi keeps disconnecting in Hostel Block B 3rd floor",
            "description": "Cannot connect to CampusNet Wi-Fi in Hostel Block B room 312 since morning.",
            "category": "Wi-Fi & Network",
            "location": "Hostel Block B, 3rd Floor",
        },
    )
    assert c2.status_code == 201
    comp2 = c2.json()["complaint"]
    assert comp2["id"] != comp1["id"]
    assert comp2["incidentId"] == inc_id
    assert comp2["status"] == "linked_to_incident"

    # 5. Student cannot access admin dashboard
    forbidden = client.get("/api/admin/dashboard", headers=s1_headers)
    assert forbidden.status_code == 403

    # 6. Admin logs in using seeded account
    admin_login = client.post(
        "/api/auth/login",
        json={"email": settings.DEMO_ADMIN_EMAIL, "password": settings.DEMO_ADMIN_PASSWORD},
    )
    assert admin_login.status_code == 200
    admin_headers = {"Authorization": f"Bearer {admin_login.json()['accessToken']}"}

    # 7. Admin verifies both complaints are preserved & linked to the single incident
    all_complaints = client.get("/api/complaints", headers=admin_headers)
    assert all_complaints.status_code == 200
    assert len(all_complaints.json()) == 2

    inc_res = client.get(f"/api/incidents/{inc_id}", headers=admin_headers)
    assert inc_res.status_code == 200
    inc_data = inc_res.json()
    assert len(inc_data["linkedComplaints"]) == 2
    assert inc_data["affectedUsersCount"] == 2

    # 8. Admin approves/overrides AI recommendation
    approve_res = client.post(
        f"/api/admin/incidents/{inc_id}/approve",
        headers=admin_headers,
        json={
            "category": "Wi-Fi & Network",
            "priority": "high",
            "department": "IT Department",
            "overrideReason": "Multiple hostel rooms impacted.",
        },
    )
    assert approve_res.status_code == 200
    assert approve_res.json()["isAiApproved"] is True
    assert approve_res.json()["priority"] == "high"

    # 9. Admin resolves incident
    resolve_res = client.post(
        f"/api/incidents/{inc_id}/resolve",
        headers=admin_headers,
        data={"resolutionNote": "Replaced faulty PoE switch on 3rd floor."},
    )
    assert resolve_res.status_code == 200
    assert resolve_res.json()["status"] == "resolved"

    # 10. Student sees updated status
    s1_comp = client.get(f"/api/complaints/{comp1['id']}", headers=s1_headers)
    assert s1_comp.status_code == 200
    assert s1_comp.json()["status"] == "resolved"


def test_adaption_ai_integration_and_normalization(client: TestClient, monkeypatch):
    monkeypatch.setattr(settings, "ADAPTION_API_KEY", "test-adaption-key")
    monkeypatch.setattr(settings, "ADAPTION_MODEL", "deepseek-v4-flash")

    fake_json = (
        '{"summary": "Power tripping in Central Library 2nd floor.", '
        '"extractedCategory": "electricity & power", '
        '"extractedLocation": "Central Library, 2nd Floor", '
        '"urgency": "high", '
        '"impact": "Affects entire reading room", '
        '"recommendedPriority": "CRITICAL", '
        '"priorityReason": "Electrical hazard in occupied study hall.", '
        '"recommendedDepartment": "electrical department", '
        '"departmentReason": "Licensed electrician required."}'
    )
    fake_response = MagicMock()
    fake_response.output_text = fake_json

    with patch("app.ai_triage.Adaption") as mock_adaption:
        mock_adaption.return_value.responses.create.return_value = fake_response

        login_res = client.post(
            "/api/auth/login",
            json={"email": settings.DEMO_STUDENT_EMAIL, "password": settings.DEMO_STUDENT_PASSWORD},
        )
        headers = {"Authorization": f"Bearer {login_res.json()['accessToken']}"}

        res = client.post(
            "/api/complaints",
            headers=headers,
            json={
                "title": "Sparks from wall socket in Central Library",
                "description": "Sockets on 2nd floor reading room are sparking and tripping breakers.",
                "category": "Electricity & Power",
                "location": "Central Library, 2nd Floor",
            },
        )
        assert res.status_code == 201
        comp = res.json()["complaint"]
        rec = comp["aiRecommendation"]
        assert rec["aiStatus"] == "success"
        assert rec["aiError"] is None
        assert rec["modelName"] == "deepseek-v4-flash"
        assert rec["extractedCategory"] == "Electricity & Power"
        assert rec["recommendedPriority"] == "critical"
        assert rec["recommendedDepartment"] == "Electrical Department"
        mock_adaption.assert_called_once_with(api_key="test-adaption-key")


def test_adaption_missing_api_key_uses_fallback(client: TestClient, monkeypatch):
    monkeypatch.setattr(settings, "ADAPTION_API_KEY", "")

    with patch("app.ai_triage.Adaption") as mock_adaption:
        login_res = client.post(
            "/api/auth/login",
            json={"email": settings.DEMO_STUDENT_EMAIL, "password": settings.DEMO_STUDENT_PASSWORD},
        )
        headers = {"Authorization": f"Bearer {login_res.json()['accessToken']}"}

        res = client.post(
            "/api/complaints",
            headers=headers,
            json={
                "title": "Broken tap in Academic Block A",
                "description": "Water tap in ground floor washroom has been leaking continuously.",
                "category": "Water Supply",
                "location": "Academic Block A",
            },
        )
        assert res.status_code == 201
        rec = res.json()["complaint"]["aiRecommendation"]
        assert rec["aiStatus"] == "failed"
        assert "not configured" in rec["aiError"]
        assert rec["recommendedDepartment"] == "Plumbing Department"
        assert rec["modelName"] == "none"
        mock_adaption.assert_not_called()


def test_adaption_api_exception_uses_fallback(client: TestClient, monkeypatch):
    monkeypatch.setattr(settings, "ADAPTION_API_KEY", "test-adaption-key")
    monkeypatch.setattr(settings, "ADAPTION_MODEL", "deepseek-v4-flash")

    with patch("app.ai_triage.Adaption") as mock_adaption:
        mock_adaption.return_value.responses.create.side_effect = RuntimeError("Gateway timeout")

        login_res = client.post(
            "/api/auth/login",
            json={"email": settings.DEMO_STUDENT_EMAIL, "password": settings.DEMO_STUDENT_PASSWORD},
        )
        headers = {"Authorization": f"Bearer {login_res.json()['accessToken']}"}

        res = client.post(
            "/api/complaints",
            headers=headers,
            json={
                "title": "Projector not turning on in LH-3",
                "description": "Ceiling projector in Lecture Hall 3 shows no power light.",
                "category": "Classroom Equipment",
                "location": "Lecture Hall 3",
            },
        )
        assert res.status_code == 201
        rec = res.json()["complaint"]["aiRecommendation"]
        assert rec["aiStatus"] == "failed"
        assert "Gateway timeout" in rec["aiError"]
        assert rec["recommendedDepartment"] == "Maintenance Department"


def test_adaption_invalid_json_uses_fallback(client: TestClient, monkeypatch):
    monkeypatch.setattr(settings, "ADAPTION_API_KEY", "test-adaption-key")
    monkeypatch.setattr(settings, "ADAPTION_MODEL", "deepseek-v4-flash")

    fake_response = MagicMock()
    fake_response.output_text = "```json\nnot valid json\n```"

    with patch("app.ai_triage.Adaption") as mock_adaption:
        mock_adaption.return_value.responses.create.return_value = fake_response

        login_res = client.post(
            "/api/auth/login",
            json={"email": settings.DEMO_STUDENT_EMAIL, "password": settings.DEMO_STUDENT_PASSWORD},
        )
        headers = {"Authorization": f"Bearer {login_res.json()['accessToken']}"}

        res = client.post(
            "/api/complaints",
            headers=headers,
            json={
                "title": "Main gate RFID reader offline",
                "description": "RFID scanner at Main Gate entry is unresponsive since 7 AM.",
                "category": "Safety & Access",
                "location": "Main Gate",
            },
        )
        assert res.status_code == 201
        rec = res.json()["complaint"]["aiRecommendation"]
        assert rec["aiStatus"] == "failed"
        assert "JSONDecodeError" in rec["aiError"]
        assert rec["recommendedDepartment"] == "Campus Security"


def test_missing_mongodb_url_returns_helpful_error(monkeypatch):
    set_database_override(None)
    monkeypatch.setattr(settings, "MONGODB_URL", "")
    with TestClient(app) as c:
        health_res = c.get("/health")
        assert health_res.status_code == 200
        assert health_res.json()["databaseConnected"] is False
        assert "MONGODB_URL is not set" in health_res.json()["databaseMessage"]

        login_res = c.post(
            "/api/auth/login",
            json={"email": "student@campusflow.edu", "password": "Student@123"},
        )
        assert login_res.status_code == 503
        assert login_res.json()["code"] == "MONGODB_NOT_CONFIGURED"
        assert "MONGODB_URL" in login_res.json()["detail"]


def test_same_student_duplicate_complaints_count_one_affected_student_and_clean_timeline(
    client: TestClient, monkeypatch
):
    monkeypatch.setattr(settings, "ADAPTION_API_KEY", "")
    reg = client.post(
        "/api/auth/register",
        json={
            "name": "Ananya Das",
            "email": "ananya@campusflow.edu",
            "password": "Password123",
            "role": "student",
        },
    )
    assert reg.status_code == 201
    s_headers = {"Authorization": f"Bearer {reg.json()['accessToken']}"}

    # Same student submits two similar Hostel B Wi-Fi complaints
    c1 = client.post(
        "/api/complaints",
        headers=s_headers,
        json={
            "title": "No Wi-Fi connectivity in Hostel Block B 3rd floor",
            "description": "Eduroam drops every 5 minutes in Hostel Block B room 305.",
            "category": "Wi-Fi & Network",
            "location": "Hostel Block B, 3rd Floor",
        },
    )
    assert c1.status_code == 201
    inc_id = c1.json()["complaint"]["incidentId"]

    c2 = client.post(
        "/api/complaints",
        headers=s_headers,
        json={
            "title": "Wi-Fi still down in Hostel Block B 3rd floor",
            "description": "CampusNet SSID is unreachable in Hostel Block B room 305.",
            "category": "Wi-Fi & Network",
            "location": "Hostel Block B, 3rd Floor",
        },
    )
    assert c2.status_code == 201
    assert c2.json()["complaint"]["incidentId"] == inc_id

    admin_login = client.post(
        "/api/auth/login",
        json={"email": settings.DEMO_ADMIN_EMAIL, "password": settings.DEMO_ADMIN_PASSWORD},
    )
    admin_headers = {"Authorization": f"Bearer {admin_login.json()['accessToken']}"}

    inc_res = client.get(f"/api/incidents/{inc_id}", headers=admin_headers)
    assert inc_res.status_code == 200
    inc_data = inc_res.json()

    # Both complaints are preserved, but unique affected students == 1
    assert len(inc_data["linkedComplaints"]) == 2
    assert inc_data["affectedUsersCount"] == 1

    # Initial incident creation timeline event must not say (failed); AI failure is logged separately
    first_event = inc_data["timeline"][0]
    assert first_event["action"] == "Incident created from complaint"
    assert "(failed)" not in first_event["detail"]
    assert "logged and incident created" in first_event["detail"]

    ai_event = inc_data["timeline"][1]
    assert ai_event["action"] == "AI triage unavailable"
