import os
import urllib.request
import json
import sys

BASE_URL = "http://127.0.0.1:8000/api/v1"

def request(path, method="GET", data=None, token=None):
    url = f"{BASE_URL}{path}"
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    
    body = json.dumps(data).encode("utf-8") if data else None
    req = urllib.request.Request(url, data=body, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req) as resp:
            content = resp.read().decode("utf-8")
            return resp.status, json.loads(content) if content else None
    except urllib.error.HTTPError as e:
        err_content = e.read().decode("utf-8")
        try:
            err_json = json.loads(err_content)
        except Exception:
            err_json = err_content
        return e.code, err_json

def main():
    print("==================================================================")
    print("ACCESSAI: PHASE 2 OPPORTUNITY INTELLIGENCE SYSTEM END-TO-END AUDIT")
    print("==================================================================")
    
    # 1. Health check & Opportunity search
    print("\n[Step 1] Testing Public Opportunity Search...")
    status, res = request("/opportunities")
    assert status == 200, f"Expected 200, got {status}: {res}"
    print(f"-> Active opportunities found: {res['total_items']}")
    assert res['total_items'] >= 4, "Expected at least 4 active seed opportunities"
    first_opp = res['items'][0]
    first_opp_id = first_opp['id']
    print(f"-> Sample opportunity: '{first_opp['title']}' (ID: {first_opp_id})")

    # 2. Opportunity detail
    print("\n[Step 2] Testing Opportunity Detail & Rules Retrieval...")
    status, detail = request(f"/opportunities/{first_opp_id}")
    assert status == 200, f"Expected 200, got {status}: {detail}"
    print(f"-> Organization: {detail['organization']}")
    print(f"-> Rules attached: {len(detail['rules'])}")
    print(f"-> Official URL: {detail['official_application_url']}")
    assert len(detail['rules']) > 0, "Expected opportunity to have official eligibility rules"

    # 3. User Authentication
    print("\n[Step 3] Testing User Registration & Authentication...")
    import random
    test_email = f"student_{random.randint(1000, 9999)}@accessai.pk"
    test_password = "Password123!"
    status, user_data = request("/auth/register", method="POST", data={
        "email": test_email,
        "password": test_password,
        "full_name": "Hamza Tariq",
        "preferred_language": "en"
    })
    assert status == 201, f"Failed registration: {user_data}"
    
    status, login_res = request("/auth/login", method="POST", data={
        "email": test_email,
        "password": test_password
    })
    assert status == 200, f"Failed login: {login_res}"
    user_token = login_res["access_token"]
    print(f"-> Registered & authenticated student: {test_email}")

    # 4. Profile Management with Phase 2 fields
    print("\n[Step 4] Updating Profile with Phase 2 Criteria (district, domicile, income)...")
    status, prof = request("/users/me/profile", method="PUT", token=user_token, data={
        "full_name": "Hamza Tariq",
        "education_level": "Undergraduate / Bachelors",
        "institution": "FAST-NUCES Lahore",
        "field_of_study": "Computer Science",
        "cgpa": 3.45,
        "province": "Punjab",
        "district": "Lahore",
        "domicile": "Punjab",
        "income_bracket": "40k_to_80k",
        "skills": ["Python", "FastAPI", "React", "TypeScript"],
        "preferred_language": "en"
    })
    assert status in (200, 201), f"Failed profile setup: {prof}"
    print(f"-> Profile created: {prof['full_name']} | Domicile: {prof['domicile']} | Income Bracket: {prof['income_bracket']}")

    # 5. Deterministic Eligibility Evaluation
    print("\n[Step 5] Running Deterministic Eligibility Evaluation...")
    status, report = request(f"/opportunities/{first_opp_id}/evaluate-eligibility", method="POST", token=user_token)
    assert status == 200, f"Failed eligibility check: {report}"
    print(f"-> Eligibility Status: {report['status'].upper()}")
    print(f"-> Summary: {report['summary']}")
    print(f"-> Rules Checked: {report['requirements_checked']}")
    print(f"-> Rules Passed: {report['requirements_passed']}")
    print(f"-> Rules Missing: {report['requirements_missing']}")
    print(f"-> Rules Failed: {report['requirements_failed']}")
    for r in report['rule_results']:
        badge = "PASS" if r['passed'] else ("MISSING" if r['is_missing_data'] else "FAIL")
        print(f"   [{badge}] {r['rule_type']}: {r['reason']}")

    # 6. Saved Opportunities Bookmarking
    print("\n[Step 6] Testing Bookmarks (Save, List, Delete)...")
    status, save_res = request(f"/users/me/saved/{first_opp_id}", method="POST", token=user_token, data={
        "notes": "Top priority application"
    })
    assert status == 201, f"Failed to save opportunity: {save_res}"
    
    status, saved_list = request("/users/me/saved", token=user_token)
    assert status == 200 and len(saved_list) >= 1, f"Expected saved item, got: {saved_list}"
    print(f"-> Saved opportunities count: {len(saved_list)}")
    
    status, del_res = request(f"/users/me/saved/{first_opp_id}", method="DELETE", token=user_token)
    assert status == 200, f"Failed to delete bookmark: {del_res}"
    print(f"-> Successfully removed bookmark")

    # 7. Application Tracking
    print("\n[Step 7] Testing Application Tracking Workflow...")
    status, track_res = request(f"/users/me/applications/{first_opp_id}", method="POST", token=user_token, data={
        "status": "preparing",
        "notes": "Gathering salary slip and transcript"
    })
    assert status == 201, f"Failed to track application: {track_res}"
    app_id = track_res["id"]
    print(f"-> Tracked application created (ID: {app_id}, Status: {track_res['status']})")
    
    # Update status to submitted (valid transition: preparing -> submitted)
    status, update_res = request(f"/users/me/applications/{app_id}", method="PUT", token=user_token, data={
        "status": "submitted",
        "submission_date": "2026-11-21"
    })
    assert status == 200 and update_res["status"] == "submitted", f"Failed to update tracker: {update_res}"
    print(f"-> Updated tracker status to: {update_res['status']}")

    # Valid transition: submitted -> withdrawn (terminal)
    status, withdraw_res = request(f"/users/me/applications/{app_id}", method="PUT", token=user_token, data={
        "status": "withdrawn"
    })
    assert status == 200 and withdraw_res["status"] == "withdrawn"
    print("-> FSM verified: Transitioned to 'withdrawn'")

    # Invalid transition (FSM rejection): withdrawn -> preparing must fail with HTTP 400
    status, invalid_res = request(f"/users/me/applications/{app_id}", method="PUT", token=user_token, data={
        "status": "preparing"
    })
    assert status == 400, f"Expected 400 for invalid FSM transition, got {status}"
    print(f"-> FSM rejection verified: Blocked invalid transition ({invalid_res['detail']})")

    # 8. Grounded AI Assistant
    print("\n[Step 8] Testing Grounded AI Assistant with Citations...")
    status, chat_res = request("/assistant/chat", method="POST", token=user_token, data={
        "message": "What scholarships are available in Punjab?",
        "language": "en"
    })
    assert status == 200, f"Failed assistant chat: {chat_res}"
    reply_text = chat_res.get('reply') or chat_res.get('content', '')
    cited = chat_res.get('grounded_records') or chat_res.get('cited_opportunities', [])
    print(f"-> Assistant reply preview: {reply_text[:140]}...")
    print(f"-> Cited opportunities count: {len(cited)}")
    assert len(cited) > 0, "Expected assistant to cite relevant DB opportunities"

    # 9. Admin Operations & Governance
    print("\n[Step 9] Testing Admin RBAC, Opportunity Verification & Audit Logs...")
    status, admin_login = request("/auth/login", method="POST", data={
        "email": "admin@accessai.pk",
        "password": os.getenv("ADMIN_INITIAL_PASSWORD", "AdminSecure2026!")
    })
    assert status == 200, f"Failed admin login: {admin_login}"
    admin_token = admin_login["access_token"]
    print("-> Admin authenticated successfully")
    
    # Non-admin access check
    status, forbidden_res = request("/admin/opportunities", token=user_token)
    assert status == 403, f"Expected 403 for non-admin, got: {status}"
    print("-> RBAC verified: Student received HTTP 403 Forbidden for admin endpoint")

    # Admin lists all opportunities including draft/pending
    status, admin_opps = request("/admin/opportunities", token=admin_token)
    assert status == 200, f"Admin failed to list opportunities: {admin_opps}"
    print(f"-> Admin view: Total catalog records (including expired/pending): {admin_opps['total_items']}")

    # Admin verifies/approves an opportunity
    status, verify_res = request(f"/admin/opportunities/{first_opp_id}/verify", method="POST", token=admin_token, data={
        "verification_status": "verified",
        "evidence_notes": "Cross-verified with official gazette notification on 2026-11-21"
    })
    assert status == 200, f"Failed admin verification: {verify_res}"
    print(f"-> Admin verification completed: Status = {verify_res['verification_status']}")

    # Admin checks audit logs
    status, audit_logs = request("/admin/opportunities/audit-logs/recent", token=admin_token)
    assert status == 200 and len(audit_logs) > 0, f"Expected audit logs, got: {audit_logs}"
    print(f"-> Audit logs recorded: {len(audit_logs)} events (Latest action: {audit_logs[0]['action']})")
    assert "from_status" in audit_logs[0]["details"]
    assert "to_status" in audit_logs[0]["details"]
    print(f"-> Audit state diff verified: {audit_logs[0]['details']['from_status']} -> {audit_logs[0]['details']['to_status']}")

    print("\n==================================================================")
    print("ALL PHASE 2 SYSTEM AUDIT VERIFICATIONS PASSED WITH 100% SUCCESS!")
    print("==================================================================")

if __name__ == "__main__":
    main()
