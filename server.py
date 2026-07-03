import os
import sys
import json
import random
from datetime import datetime
from urllib.request import Request, urlopen
from urllib.error import URLError
from http.server import HTTPServer, BaseHTTPRequestHandler

# Set port to 5000 (Node proxy will run on port 3000 and direct all API traffic here)
PORT = 5000

# Custom .env parser to read Supabase environment variables without external packages
def load_dotenv():
    env_path = ".env"
    if os.path.exists(env_path):
        print(f"[Dotenv] Reading environment keys from {env_path}...", flush=True)
        with open(env_path, "r") as f:
            for line in f:
                line = line.strip()
                if not line or line.startswith("#"):
                    continue
                if "=" in line:
                    parts = line.split("=", 1)
                    key = parts[0].strip()
                    val = parts[1].strip().strip("'\"")
                    os.environ[key] = val
    else:
        print("[Dotenv] .env file not found, relying on system environment variables.", flush=True)

# Load variables initially
load_dotenv()

# SQL Schema command string
SQL_SCHEMA = """-- Create Users Table
CREATE TABLE IF NOT EXISTS public.users (
    id text PRIMARY KEY,
    email text UNIQUE NOT NULL,
    name text NOT NULL,
    department text NOT NULL,
    role text NOT NULL,
    created_at text NOT NULL
);

-- Create Submissions Table
CREATE TABLE IF NOT EXISTS public.submissions (
    id text PRIMARY KEY,
    user_id text NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    user_name text NOT NULL,
    user_department text NOT NULL,
    project_name text NOT NULL,
    objective text NOT NULL,
    gemini_model text NOT NULL,
    estimated_volume text NOT NULL,
    target_audience text NOT NULL,
    confidentiality_level text NOT NULL,
    status text NOT NULL DEFAULT 'pending',
    created_at text NOT NULL,
    updated_at text NOT NULL,
    review_history jsonb NOT NULL DEFAULT '[]'::jsonb
);

-- Enable permissive RLS policies for simple demo access
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all read" ON public.users FOR SELECT USING (true);
CREATE POLICY "Allow all insert" ON public.users FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow all update" ON public.users FOR UPDATE USING (true);

CREATE POLICY "Allow all read" ON public.submissions FOR SELECT USING (true);
CREATE POLICY "Allow all insert" ON public.submissions FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow all update" ON public.submissions FOR UPDATE USING (true);"""

class SupabaseClient:
    def __init__(self):
        self.url = os.getenv("SUPABASE_URL")
        self.key = os.getenv("SUPABASE_KEY")
        self.enabled = False
        self.connected = False
        self.tables_exist = False
        self.diagnostic_error = None
        
        # Verify if keys are configured and not default placeholders
        if self.url and self.key and "your_supabase" not in self.url and "your_supabase" not in self.key:
            self.url = self.url.strip().rstrip("/")
            self.key = self.key.strip()
            self.enabled = True
            print(f"[Supabase] Configuration found. Directing to: {self.url}", flush=True)
            self.test_connection()
        else:
            print("[Supabase] URL/KEY missing or set to placeholder. Falling back to in-memory local state.", flush=True)

    def test_connection(self):
        if not self.enabled:
            return
        
        # Simple test fetch to check connection & table existence
        test_url = f"{self.url}/rest/v1/users?select=id&limit=1"
        headers = {
            "apikey": self.key,
            "Authorization": f"Bearer {self.key}",
            "Content-Type": "application/json",
            "User-Agent": "supabase-python-client"
        }
        
        try:
            req = Request(test_url, headers=headers, method="GET")
            with urlopen(req, timeout=5) as response:
                status = response.status
                if status in [200, 201, 204]:
                    self.connected = True
                    self.tables_exist = True
                    print("[Supabase] Success! Connected to database and verified 'users' table is present.", flush=True)
                else:
                    self.connected = True
                    self.tables_exist = False
                    self.diagnostic_error = f"HTTP {status} returned by API."
                    print(f"[Supabase] Connected to API, but table check returned status {status}.", flush=True)
        except Exception as e:
            self.connected = False
            self.tables_exist = False
            self.diagnostic_error = str(e)
            print(f"[Supabase Connection Failed] Could not establish connection: {e}", file=sys.stderr)

    def _request(self, path, method="GET", body=None, extra_headers=None):
        if not self.enabled:
            return None
        
        url = f"{self.url}/rest/v1/{path}"
        headers = {
            "apikey": self.key,
            "Authorization": f"Bearer {self.key}",
            "Content-Type": "application/json",
            "User-Agent": "supabase-python-client"
        }
        if extra_headers:
            headers.update(extra_headers)

        req_data = json.dumps(body).encode("utf-8") if body is not None else None
        
        req = Request(url, data=req_data, headers=headers, method=method)
        try:
            with urlopen(req, timeout=8) as response:
                res_body = response.read().decode("utf-8")
                if response.status in [200, 201, 204]:
                    return json.loads(res_body) if res_body else []
                return None
        except Exception as e:
            print(f"[Supabase API Error] Request failed: {method} {path} - {e}", file=sys.stderr)
            return None

    def get_users(self):
        res = self._request("users?select=*")
        if res is None:
            return None
        # Normalize keys
        users = []
        for u in res:
            users.append({
                "id": u.get("id"),
                "email": u.get("email"),
                "name": u.get("name"),
                "department": u.get("department"),
                "role": u.get("role"),
                "createdAt": u.get("created_at")
            })
        return users

    def get_user_by_email(self, email):
        normalized = email.strip().lower()
        res = self._request(f"users?email=eq.{normalized}&limit=1")
        if res and len(res) > 0:
            u = res[0]
            return {
                "id": u.get("id"),
                "email": u.get("email"),
                "name": u.get("name"),
                "department": u.get("department"),
                "role": u.get("role"),
                "createdAt": u.get("created_at")
            }
        return None

    def save_user(self, user):
        db_user = {
            "id": user["id"],
            "email": user["email"].strip().lower(),
            "name": user["name"].strip(),
            "department": user["department"].strip(),
            "role": user["role"],
            "created_at": user["createdAt"]
        }
        # Upsert with Prefer resolution header
        headers = {
            "Prefer": "resolution=merge-duplicates",
            "Content-Type": "application/json"
        }
        # Direct post
        return self._request("users", method="POST", body=db_user, extra_headers=headers)

    def get_submissions(self):
        # Query with ordering desc by created_at
        res = self._request("submissions?select=*&order=created_at.desc")
        if res is None:
            return None
        
        submissions = []
        for s in res:
            # Decode review history from jsonb/text
            history = s.get("review_history")
            if isinstance(history, str):
                try:
                    history = json.loads(history)
                except Exception:
                    history = []
            elif not history:
                history = []
                
            submissions.append({
                "id": s.get("id"),
                "userId": s.get("user_id"),
                "userName": s.get("user_name"),
                "userDepartment": s.get("user_department"),
                "projectName": s.get("project_name"),
                "objective": s.get("objective"),
                "geminiModel": s.get("gemini_model"),
                "estimatedVolume": s.get("estimated_volume"),
                "targetAudience": s.get("target_audience"),
                "confidentialityLevel": s.get("confidentiality_level"),
                "status": s.get("status"),
                "createdAt": s.get("created_at"),
                "updatedAt": s.get("updated_at"),
                "reviewHistory": history
            })
        return submissions

    def get_submission_by_id(self, sub_id):
        res = self._request(f"submissions?id=eq.{sub_id}&limit=1")
        if res and len(res) > 0:
            s = res[0]
            history = s.get("review_history")
            if isinstance(history, str):
                try:
                    history = json.loads(history)
                except Exception:
                    history = []
            elif not history:
                history = []
                
            return {
                "id": s.get("id"),
                "userId": s.get("user_id"),
                "userName": s.get("user_name"),
                "userDepartment": s.get("user_department"),
                "projectName": s.get("project_name"),
                "objective": s.get("objective"),
                "geminiModel": s.get("gemini_model"),
                "estimatedVolume": s.get("estimated_volume"),
                "targetAudience": s.get("target_audience"),
                "confidentialityLevel": s.get("confidentiality_level"),
                "status": s.get("status"),
                "createdAt": s.get("created_at"),
                "updatedAt": s.get("updated_at"),
                "reviewHistory": history
            }
        return None

    def save_submission(self, sub):
        db_sub = {
            "id": sub["id"],
            "user_id": sub["userId"],
            "user_name": sub["userName"],
            "user_department": sub["userDepartment"],
            "project_name": sub["projectName"],
            "objective": sub["objective"],
            "gemini_model": sub["geminiModel"],
            "estimated_volume": sub["estimatedVolume"],
            "target_audience": sub["targetAudience"],
            "confidentiality_level": sub["confidentialityLevel"],
            "status": sub["status"],
            "created_at": sub["createdAt"],
            "updated_at": sub["updatedAt"],
            "review_history": sub["reviewHistory"]
        }
        headers = {
            "Prefer": "resolution=merge-duplicates",
            "Content-Type": "application/json"
        }
        return self._request("submissions", method="POST", body=db_sub, extra_headers=headers)

    def update_submission(self, sub_id, data):
        # PATCH update
        headers = {
            "Content-Type": "application/json"
        }
        return self._request(f"submissions?id=eq.{sub_id}", method="PATCH", body=data, extra_headers=headers)

# Initialize Supabase Client
supabase_client = SupabaseClient()

# Default Corporate Presets (In-memory fallbacks)
INITIAL_USERS = [
    {
        "id": "user_1",
        "email": "raguld400@gmail.com",
        "name": "Ragul Dev",
        "department": "Applied AI Research",
        "role": "applicant",
        "createdAt": "2026-06-15T09:00:00Z"
    },
    {
        "id": "user_2",
        "email": "john.doe@cap.ai",
        "name": "John Doe",
        "department": "Customer Experience Operations",
        "role": "applicant",
        "createdAt": "2026-06-18T10:30:00Z"
    },
    {
        "id": "admin_1",
        "email": "admin@cap.ai",
        "name": "Sarah Jenkins",
        "department": "Corporate AI Governance",
        "role": "admin",
        "createdAt": "2026-05-01T08:00:00Z"
    }
]

INITIAL_SUBMISSIONS = [
    {
        "id": "sub_101",
        "userId": "user_2",
        "userName": "John Doe",
        "userDepartment": "Customer Experience Operations",
        "projectName": "CX Auto-Responder Pro",
        "objective": "Deploy a fine-tuned Gemini model to automatically draft initial email replies for customer support tickets, reducing average resolution time from 4 hours to under 30 minutes.",
        "geminiModel": "Gemini 2.5 Flash",
        "estimatedVolume": "250,000 requests/month (approx. 50M tokens)",
        "targetAudience": "Global Customer Support Teams (450+ agents)",
        "confidentialityLevel": "medium",
        "status": "approved",
        "createdAt": "2026-06-20T14:15:00Z",
        "updatedAt": "2026-06-23T11:00:00Z",
        "reviewHistory": [
            {
                "id": "rev_1",
                "timestamp": "2026-06-20T14:15:00Z",
                "fromStatus": "none",
                "toStatus": "pending",
                "reviewerName": "System Trigger",
                "comments": "Application successfully received. Automated pre-screening initiated."
            },
            {
                "id": "rev_2",
                "timestamp": "2026-06-21T09:30:00Z",
                "fromStatus": "pending",
                "toStatus": "under_review",
                "reviewerName": "Sarah Jenkins (Governance)",
                "comments": "Initial governance screening passed. Routing to engineering review to evaluate API call sizing, and verifying alignment with corporate data confidentiality guidelines."
            },
            {
                "id": "rev_3",
                "timestamp": "2026-06-23T11:00:00Z",
                "fromStatus": "under_review",
                "toStatus": "approved",
                "reviewerName": "Sarah Jenkins (Governance)",
                "comments": "Engineering review complete. The projected monthly token volume of 50M is within bounds for the FY26 Applied AI budget. Approved for sandbox environment testing. Please coordinate with the IT Sec team to complete OAuth setup."
            }
        ]
    },
    {
        "id": "sub_102",
        "userId": "user_1",
        "userName": "Ragul Dev",
        "userDepartment": "Applied AI Research",
        "projectName": "Financial Intelligence Summarizer",
        "objective": "Generate real-time executive summaries of SEC filings and corporate earnings calls. Utilizes structured outputs to populate financial reporting templates for the investment board.",
        "geminiModel": "Gemini 2.5 Pro",
        "estimatedVolume": "15,000 requests/month (approx. 120M tokens due to large document sizes)",
        "targetAudience": "Investment Committee and Financial Analysts",
        "confidentialityLevel": "high",
        "status": "changes_requested",
        "createdAt": "2026-06-25T11:20:00Z",
        "updatedAt": "2026-06-27T16:45:00Z",
        "reviewHistory": [
            {
                "id": "rev_4",
                "timestamp": "2026-06-25T11:20:00Z",
                "fromStatus": "none",
                "toStatus": "pending",
                "reviewerName": "System Trigger",
                "comments": "Application successfully received."
            },
            {
                "id": "rev_5",
                "timestamp": "2026-06-26T14:00:00Z",
                "fromStatus": "pending",
                "toStatus": "under_review",
                "reviewerName": "Sarah Jenkins (Governance)",
                "comments": "SEC filing ingestion presents high tokens-per-request volume. Reviewing data privacy boundaries."
            },
            {
                "id": "rev_6",
                "timestamp": "2026-06-27T16:45:00Z",
                "fromStatus": "under_review",
                "toStatus": "changes_requested",
                "reviewerName": "Sarah Jenkins (Governance)",
                "comments": "This proposal lists a High Confidentiality level, but does not explicitly outline how client PII or proprietary trade signals are filtered before passing to the Gemini API. Please update your objective or submit supplementary data showing your pre-filtering sanitization middleware."
            }
        ]
    },
    {
        "id": "sub_103",
        "userId": "user_2",
        "userName": "John Doe",
        "userDepartment": "Customer Experience Operations",
        "projectName": "Internal Agent Knowledge Base Chat",
        "objective": "Interactive chat assistant grounded on internal HR policies and employee benefit manuals. Utilizes RAG (Retrieval Augmented Generation) to provide instant answers to internal personnel inquiries.",
        "geminiModel": "Gemini 2.5 Flash",
        "estimatedVolume": "80,000 requests/month",
        "targetAudience": "All active CAP Employees (5,000+ staff)",
        "confidentialityLevel": "medium",
        "status": "pending",
        "createdAt": "2026-06-30T10:15:00Z",
        "updatedAt": "2026-06-30T10:15:00Z",
        "reviewHistory": [
            {
                "id": "rev_7",
                "timestamp": "2026-06-30T10:15:00Z",
                "fromStatus": "none",
                "toStatus": "pending",
                "reviewerName": "System Trigger",
                "comments": "Application received and placed in the corporate review queue. Pre-screening scheduled."
            }
        ]
    }
]

# Local file-based database state for robust persistence across restarts
DB_FILE = "db.json"
db_users = []
db_submissions = []

def load_local_db():
    global db_users, db_submissions
    if os.path.exists(DB_FILE):
        try:
            with open(DB_FILE, "r") as f:
                data = json.load(f)
                db_users = data.get("users", [])
                db_submissions = data.get("submissions", [])
                # Ensure we have at least the initial users
                for u in INITIAL_USERS:
                    if not any(ex["email"].lower() == u["email"].lower() for ex in db_users):
                        db_users.append(u)
                # Ensure we have at least initial submissions
                for s in INITIAL_SUBMISSIONS:
                    if not any(ex["id"] == s["id"] for ex in db_submissions):
                        db_submissions.append(s)
                print(f"[Local DB] Loaded {len(db_users)} users and {len(db_submissions)} submissions from {DB_FILE}", flush=True)
                return
        except Exception as e:
            print(f"[Local DB Error] Failed to load {DB_FILE}: {e}", file=sys.stderr)
    
    db_users = list(INITIAL_USERS)
    db_submissions = list(INITIAL_SUBMISSIONS)

def save_local_db():
    try:
        with open(DB_FILE, "w") as f:
            json.dump({
                "users": db_users,
                "submissions": db_submissions
            }, f, indent=2)
        print(f"[Local DB] Saved state to {DB_FILE}", flush=True)
    except Exception as e:
        print(f"[Local DB Error] Failed to save {DB_FILE}: {e}", file=sys.stderr)

# Initial load
load_local_db()

def get_gemini_report(sub):
    """
    Connects to the official Gemini API endpoint using simple standard library request.
    If the key is missing or fails, gracefully falls back to a descriptive local audit.
    """
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key or api_key == "MY_GEMINI_API_KEY":
        return get_fallback_report(sub), False

    prompt = f"""You are the CAP Corporate AI Compliance Advisory Agent.
Please review the following AI Corporate Initiative and provide a highly detailed, professional, structured compliance audit report.

INITIATIVE INFORMATION:
- Project Name: {sub.get('projectName')}
- Department: {sub.get('userDepartment')}
- Submitted By: {sub.get('userName')}
- Use Case Objective: {sub.get('objective')}
- Gemini Model Selected: {sub.get('geminiModel')}
- Projected Monthly Volume: {sub.get('estimatedVolume')}
- Target Audience: {sub.get('targetAudience')}
- Declared Confidentiality Level: {sub.get('confidentialityLevel')}

Please evaluate this proposal against standard enterprise AI adoption guidelines:
1. SECURITY & DATA PRIVACY (Is there PII exposure risk? How appropriate is the confidentiality tier? Point out potential security vulnerabilities or leaks if any)
2. BUDGET & RESOURCE VIABILITY (Is the token volume/model appropriate for the objective? Gemini 2.5 Flash vs Pro cost-benefit analysis)
3. TARGET AUDIENCE DESIGN (Are there human-in-the-loop validation checkpoints? High risk of public misinformation?)
4. KEY SUGGESTIONS (List 2-3 specific, constructive actions or technical enhancements the applicant should take)

Generate a polished, concise report in clear plain text with markdown-style highlights. Provide an overall compliance risk classification (Low Risk, Medium Risk, or High Risk) at the very top. Keep the tone formal, highly advisory, and constructive."""

    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={api_key}"
    payload = {
        "contents": [
            {
                "parts": [
                    {"text": prompt}
                ]
            }
        ]
    }
    
    try:
        req = Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json", "User-Agent": "aistudio-python-backend"}
        )
        with urlopen(req, timeout=12) as response:
            res_data = json.loads(response.read().decode("utf-8"))
            candidates = res_data.get("candidates", [])
            if candidates:
                report_text = candidates[0].get("content", {}).get("parts", [{}])[0].get("text", "")
                if report_text:
                    return report_text, True
            return "Unable to parse text candidate from Gemini API output.", False
    except Exception as e:
        print(f"Exception during Gemini HTTP request: {e}", file=sys.stderr)
        return get_fallback_report(sub), False

def get_fallback_report(sub):
    risk_level = sub.get("confidentialityLevel", "low").upper() + " RISK"
    model_note = "Verify if high-cost Pro features are required, or if Flash can be used to optimize budget." if sub.get("geminiModel") == "Gemini 2.5 Pro" else "Excellent use of the highly efficient Flash model."
    
    report = f"""⚠️ [SIMULATED ADVISORY - CONFIGURE GEMINI_API_KEY IN SETTINGS TO ACTIVATE LIVE AUDITS]

============================================================
COMPLIANCE CLASSIFICATION: {risk_level}
============================================================

1. SECURITY & DATA PRIVACY:
- The declared confidentiality level is "{sub.get('confidentialityLevel', '').upper()}".
- {"CRITICAL: Initiative deals with high confidentiality data. Strict tokenization is required to safeguard proprietary information." if sub.get('confidentialityLevel') == 'high' else "Standard enterprise data sanitization protocols should be applied."}

2. BUDGET & RESOURCE VIABILITY:
- Projected Volume: {sub.get('estimatedVolume')}.
- Model Selected: {sub.get('geminiModel')}.
- Suggestion: {model_note}

3. TARGET AUDIENCE DESIGN:
- Target Audience: {sub.get('targetAudience')}.
- Recommendation: Since the audience is "{sub.get('targetAudience')}", ensure a strict Human-in-the-Loop verification structure is implemented before deployment.

4. KEY SUGGESTIONS:
- Implement automated PII scanning middleware.
- Pre-cache common prompt structures to conserve token budgets.
- Define a clear failover SLA mechanism for peak-traffic times."""
    return report

class PythonAPIServerHandler(BaseHTTPRequestHandler):
    
    def _send_response(self, data, status_code=200):
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json")
        # CORS Headers to support easy local and development environment accessibility
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()
        self.wfile.write(json.dumps(data).encode("utf-8"))

    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_GET(self):
        global db_submissions, supabase_client
        
        # 1. Get submissions
        if self.path == "/api/submissions":
            if supabase_client.enabled and supabase_client.tables_exist:
                subs = supabase_client.get_submissions()
                if subs is not None:
                    return self._send_response({"submissions": subs})
            self._send_response({"submissions": db_submissions})
            
        # 2. Get Supabase integration status & details
        elif self.path == "/api/supabase/status":
            # Refresh connection state on status check to be reactive to changes
            supabase_client.test_connection()
            self._send_response({
                "enabled": supabase_client.enabled,
                "connected": supabase_client.connected,
                "tables_exist": supabase_client.tables_exist,
                "error_message": supabase_client.diagnostic_error,
                "url": supabase_client.url,
                "schema": SQL_SCHEMA
            })
            
        else:
            self._send_response({"error": "Endpoint not found"}, 404)

    def do_POST(self):
        global db_users, db_submissions, supabase_client
        
        # Get request body
        content_length = int(self.headers.get('Content-Length', 0))
        post_data = self.rfile.read(content_length).decode('utf-8') if content_length > 0 else "{}"
        
        try:
            body = json.loads(post_data)
        except Exception:
            body = {}

        # 1. Login Endpoint
        if self.path == "/api/auth/login":
            email = body.get("email", "").strip().lower()
            print(f"[Auth Login Debug] Request received for email: '{email}'", flush=True)
            print(f"[Auth Login Debug] Current db_users: {[u['email'] for u in db_users]}", flush=True)
            print(f"[Auth Login Debug] Supabase client enabled: {supabase_client.enabled}, tables_exist: {supabase_client.tables_exist}", flush=True)
            if not email:
                return self._send_response({"error": "Email address is required."}, 400)
            
            # Check Supabase first
            if supabase_client.enabled and supabase_client.tables_exist:
                user = supabase_client.get_user_by_email(email)
                if user:
                    return self._send_response({"user": user})
            
            # Local fallback search
            user = next((u for u in db_users if u["email"].lower() == email), None)
            if not user:
                return self._send_response({"error": "User account not found."}, 404)
            
            return self._send_response({"user": user})

        # 2. Register Endpoint
        elif self.path == "/api/auth/register":
            name = body.get("name", "").strip()
            email = body.get("email", "").strip().lower()
            department = body.get("department", "").strip()
            role = body.get("role", "applicant").strip()

            if not name or not email or not department or not role:
                return self._send_response({"error": "Missing required registration parameters."}, 400)

            # Check existing
            if supabase_client.enabled and supabase_client.tables_exist:
                existing = supabase_client.get_user_by_email(email)
                if existing:
                    return self._send_response({"error": "An account with this email already exists."}, 400)
            else:
                existing = next((u for u in db_users if u["email"].lower() == email), None)
                if existing:
                    return self._send_response({"error": "An account with this email already exists."}, 400)

            new_user = {
                "id": f"user_{int(datetime.now().timestamp() * 1000)}",
                "name": name,
                "email": email,
                "department": department,
                "role": "admin" if role == "admin" else "applicant",
                "createdAt": datetime.utcnow().isoformat() + "Z"
            }
            
            # Save to Supabase
            if supabase_client.enabled and supabase_client.tables_exist:
                supabase_client.save_user(new_user)
            else:
                db_users.append(new_user)
                save_local_db()
                
            return self._send_response({"user": new_user}, 201)

        # 3. Create Proposal Submission
        elif self.path == "/api/submissions":
            user_id = body.get("userId")
            user_name = body.get("userName")
            user_dept = body.get("userDepartment")
            project_name = body.get("projectName")
            objective = body.get("objective")
            gemini_model = body.get("geminiModel")
            est_volume = body.get("estimatedVolume")
            audience = body.get("targetAudience")
            confidentiality = body.get("confidentialityLevel")

            if not all([user_id, user_name, user_dept, project_name, objective, gemini_model, est_volume, audience, confidentiality]):
                return self._send_response({"error": "Missing required proposal fields."}, 400)

            new_sub = {
                "id": f"sub_{random.randint(1000, 9999)}",
                "userId": user_id,
                "userName": user_name,
                "userDepartment": user_dept,
                "projectName": project_name,
                "objective": objective,
                "geminiModel": gemini_model,
                "estimatedVolume": est_volume,
                "targetAudience": audience,
                "confidentialityLevel": confidentiality,
                "status": "pending",
                "createdAt": datetime.utcnow().isoformat() + "Z",
                "updatedAt": datetime.utcnow().isoformat() + "Z",
                "reviewHistory": [
                    {
                        "id": f"rev_{int(datetime.now().timestamp() * 1000)}",
                        "timestamp": datetime.utcnow().isoformat() + "Z",
                        "fromStatus": "none",
                        "toStatus": "pending",
                        "reviewerName": "System Trigger",
                        "comments": "Proposal successfully uploaded to Corporate Registry. Pre-screening scheduled."
                    }
                ]
            }
            
            # Save to Supabase
            if supabase_client.enabled and supabase_client.tables_exist:
                supabase_client.save_submission(new_sub)
            else:
                db_submissions.insert(0, new_sub)
                save_local_db()
                
            return self._send_response({"submission": new_sub}, 201)

        # 4. Resubmit / Revise Proposal
        elif self.path.startswith("/api/submissions/") and self.path.endswith("/resubmit"):
            parts = self.path.split("/")
            # Path format: /api/submissions/{id}/resubmit
            sub_id = parts[3]
            objective = body.get("objective")
            user_name = body.get("userName", "Applicant")

            if not objective:
                return self._send_response({"error": "Updated objective text is required."}, 400)

            # Retrieve sub
            if supabase_client.enabled and supabase_client.tables_exist:
                sub = supabase_client.get_submission_by_id(sub_id)
            else:
                sub = next((s for s in db_submissions if s["id"] == sub_id), None)
                
            if not sub:
                return self._send_response({"error": "Proposal not found."}, 404)

            prev_status = sub["status"]
            new_history = list(sub["reviewHistory"])
            new_history.append({
                "id": f"rev_{int(datetime.now().timestamp() * 1000)}",
                "timestamp": datetime.utcnow().isoformat() + "Z",
                "fromStatus": prev_status,
                "toStatus": "pending",
                "reviewerName": user_name,
                "comments": "Proposal updated and resubmitted by applicant. Objections/comments addressed."
            })

            if supabase_client.enabled and supabase_client.tables_exist:
                # Update Supabase
                supabase_client.update_submission(sub_id, {
                    "objective": objective,
                    "status": "pending",
                    "updated_at": datetime.utcnow().isoformat() + "Z",
                    "review_history": new_history
                })
                # Fetch updated
                sub = supabase_client.get_submission_by_id(sub_id)
            else:
                sub["objective"] = objective
                sub["status"] = "pending"
                sub["updatedAt"] = datetime.utcnow().isoformat() + "Z"
                sub["reviewHistory"] = new_history
                save_local_db()

            return self._send_response({"submission": sub})

        # 5. Admin Audit Verdict
        elif self.path.startswith("/api/submissions/") and self.path.endswith("/audit"):
            parts = self.path.split("/")
            sub_id = parts[3]
            status = body.get("status")
            comment = body.get("comment")
            reviewer_name = body.get("reviewerName", "Sarah Jenkins (Governance)")

            if not status or not comment:
                return self._send_response({"error": "Audit verdict status and comment are required."}, 400)

            # Retrieve sub
            if supabase_client.enabled and supabase_client.tables_exist:
                sub = supabase_client.get_submission_by_id(sub_id)
            else:
                sub = next((s for s in db_submissions if s["id"] == sub_id), None)
                
            if not sub:
                return self._send_response({"error": "Proposal not found."}, 404)

            prev_status = sub["status"]
            new_history = list(sub["reviewHistory"])
            new_history.append({
                "id": f"rev_{int(datetime.now().timestamp() * 1000)}",
                "timestamp": datetime.utcnow().isoformat() + "Z",
                "fromStatus": prev_status,
                "toStatus": status,
                "reviewerName": reviewer_name,
                "comments": comment
            })

            if supabase_client.enabled and supabase_client.tables_exist:
                # Update Supabase
                supabase_client.update_submission(sub_id, {
                    "status": status,
                    "updated_at": datetime.utcnow().isoformat() + "Z",
                    "review_history": new_history
                })
                # Fetch updated
                sub = supabase_client.get_submission_by_id(sub_id)
            else:
                sub["status"] = status
                sub["updatedAt"] = datetime.utcnow().isoformat() + "Z"
                sub["reviewHistory"] = new_history
                save_local_db()

            return self._send_response({"submission": sub})

        # 6. Real-time Compliance Prescreen (Gemini integration)
        elif self.path.startswith("/api/submissions/") and self.path.endswith("/prescreen"):
            parts = self.path.split("/")
            sub_id = parts[3]

            if supabase_client.enabled and supabase_client.tables_exist:
                sub = supabase_client.get_submission_by_id(sub_id)
            else:
                sub = next((s for s in db_submissions if s["id"] == sub_id), None)
                
            if not sub:
                return self._send_response({"error": "Proposal not found."}, 404)

            print(f"Executing Python Gemini Compliance Pre-screen for Proposal: {sub_id}")
            report, is_real_time = get_gemini_report(sub)
            return self._send_response({"report": report, "realTime": is_real_time})

        # 7. Reset simulation state
        elif self.path == "/api/admin/reset":
            db_users = list(INITIAL_USERS)
            db_submissions = list(INITIAL_SUBMISSIONS)
            save_local_db()
            return self._send_response({"success": True, "message": "Database successfully reset to default corporate presets."})

        else:
            self._send_response({"error": "Endpoint not found"}, 404)

def run():
    print(f"Booting Python API backend server on port {PORT}...", flush=True)
    server_address = ('0.0.0.0', PORT)
    httpd = HTTPServer(server_address, PythonAPIServerHandler)
    print("Python API server running and listening...", flush=True)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass
    print("Python API server stopped.", flush=True)

if __name__ == "__main__":
    run()
