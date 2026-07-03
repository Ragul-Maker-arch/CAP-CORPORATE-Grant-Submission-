import { Handler } from "@netlify/functions";

// Types
interface User {
  id: string;
  email: string;
  name: string;
  department: string;
  role: string;
  createdAt: string;
}

interface ReviewHistoryItem {
  id: string;
  timestamp: string;
  fromStatus: string;
  toStatus: string;
  reviewerName: string;
  comments: string;
}

interface Submission {
  id: string;
  userId: string;
  userName: string;
  userDepartment: string;
  projectName: string;
  objective: string;
  geminiModel: string;
  estimatedVolume: string;
  targetAudience: string;
  confidentialityLevel: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  reviewHistory: ReviewHistoryItem[];
}

// Default Presets (In-memory fallbacks)
const INITIAL_USERS: User[] = [
  {
    id: "user_1",
    email: "raguld400@gmail.com",
    name: "Ragul Dev",
    department: "Applied AI Research",
    role: "applicant",
    createdAt: "2026-06-15T09:00:00Z"
  },
  {
    id: "user_2",
    email: "john.doe@cap.ai",
    name: "John Doe",
    department: "Customer Experience Operations",
    role: "applicant",
    createdAt: "2026-06-18T10:30:00Z"
  },
  {
    id: "admin_1",
    email: "admin@cap.ai",
    name: "Sarah Jenkins",
    department: "Corporate AI Governance",
    role: "admin",
    createdAt: "2026-05-01T08:00:00Z"
  }
];

const INITIAL_SUBMISSIONS: Submission[] = [
  {
    id: "sub_101",
    userId: "user_2",
    userName: "John Doe",
    userDepartment: "Customer Experience Operations",
    projectName: "CX Auto-Responder Pro",
    objective: "Deploy a fine-tuned Gemini model to automatically draft initial email replies for customer support tickets, reducing average resolution time from 4 hours to under 30 minutes.",
    geminiModel: "Gemini 2.5 Flash",
    estimatedVolume: "250,000 requests/month (approx. 50M tokens)",
    targetAudience: "Global Customer Support Teams (450+ agents)",
    confidentialityLevel: "medium",
    status: "approved",
    createdAt: "2026-06-20T14:15:00Z",
    updatedAt: "2026-06-23T11:00:00Z",
    reviewHistory: [
      {
        id: "rev_1",
        timestamp: "2026-06-20T14:15:00Z",
        fromStatus: "none",
        toStatus: "pending",
        reviewerName: "System Trigger",
        comments: "Application successfully received. Automated pre-screening initiated."
      },
      {
        id: "rev_2",
        timestamp: "2026-06-21T09:30:00Z",
        fromStatus: "pending",
        toStatus: "under_review",
        reviewerName: "Sarah Jenkins (Governance)",
        comments: "Initial governance screening passed. Routing to engineering review to evaluate API call sizing, and verifying alignment with corporate data confidentiality guidelines."
      },
      {
        id: "rev_3",
        timestamp: "2026-06-23T11:00:00Z",
        fromStatus: "under_review",
        toStatus: "approved",
        reviewerName: "Sarah Jenkins (Governance)",
        comments: "Engineering review complete. The projected monthly token volume of 50M is within bounds for the FY26 Applied AI budget. Approved for sandbox environment testing. Please coordinate with the IT Sec team to complete OAuth setup."
      }
    ]
  },
  {
    id: "sub_102",
    userId: "user_1",
    userName: "Ragul Dev",
    userDepartment: "Applied AI Research",
    projectName: "Financial Intelligence Summarizer",
    objective: "Generate real-time executive summaries of SEC filings and corporate earnings calls. Utilizes structured outputs to populate financial reporting templates for the investment board.",
    geminiModel: "Gemini 2.5 Pro",
    estimatedVolume: "15,000 requests/month (approx. 120M tokens due to large document sizes)",
    targetAudience: "Investment Committee and Financial Analysts",
    confidentialityLevel: "high",
    status: "changes_requested",
    createdAt: "2026-06-25T11:20:00Z",
    updatedAt: "2026-06-27T16:45:00Z",
    reviewHistory: [
      {
        id: "rev_4",
        timestamp: "2026-06-25T11:20:00Z",
        fromStatus: "none",
        toStatus: "pending",
        reviewerName: "System Trigger",
        comments: "Application successfully received."
      },
      {
        id: "rev_5",
        timestamp: "2026-06-26T14:00:00Z",
        fromStatus: "pending",
        toStatus: "under_review",
        reviewerName: "Sarah Jenkins (Governance)",
        comments: "SEC filing ingestion presents high tokens-per-request volume. Reviewing data privacy boundaries."
      },
      {
        id: "rev_6",
        timestamp: "2026-06-27T16:45:00Z",
        fromStatus: "under_review",
        toStatus: "changes_requested",
        reviewerName: "Sarah Jenkins (Governance)",
        comments: "This proposal lists a High Confidentiality level, but does not explicitly outline how client PII or proprietary trade signals are filtered before passing to the Gemini API. Please update your objective or submit supplementary data showing your pre-filtering sanitization middleware."
      }
    ]
  },
  {
    id: "sub_103",
    userId: "user_2",
    userName: "John Doe",
    userDepartment: "Customer Experience Operations",
    projectName: "Internal Agent Knowledge Base Chat",
    objective: "Interactive chat assistant grounded on internal HR policies and employee benefit manuals. Utilizes RAG (Retrieval Augmented Generation) to provide instant answers to internal personnel inquiries.",
    geminiModel: "Gemini 2.5 Flash",
    estimatedVolume: "80,000 requests/month",
    targetAudience: "All active CAP Employees (5,000+ staff)",
    confidentialityLevel: "medium",
    status: "pending",
    createdAt: "2026-06-30T10:15:00Z",
    updatedAt: "2026-06-30T10:15:00Z",
    reviewHistory: [
      {
        id: "rev_7",
        timestamp: "2026-06-30T10:15:00Z",
        fromStatus: "none",
        toStatus: "pending",
        reviewerName: "System Trigger",
        comments: "Application received and placed in the corporate review queue. Pre-screening scheduled."
      }
    ]
  }
];

// SQL Schema string
const SQL_SCHEMA = `-- Create Users Table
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
CREATE POLICY "Allow all update" ON public.submissions FOR UPDATE USING (true);`;

// Ephemeral in-memory database fallback for serverless session runtime
let dbUsers: User[] = [...INITIAL_USERS];
let dbSubmissions: Submission[] = [...INITIAL_SUBMISSIONS];

// Supabase client using direct fetch for zero extra node modules payload size
class SupabaseService {
  private url = process.env.SUPABASE_URL?.trim().replace(/\/$/, "") || "";
  private key = process.env.SUPABASE_KEY?.trim() || "";
  public enabled = false;

  constructor() {
    if (this.url && this.key && !this.url.includes("your_supabase") && !this.key.includes("your_supabase")) {
      this.enabled = true;
    }
  }

  async checkStatus() {
    if (!this.enabled) return { connected: false, tablesExist: false, errorMessage: "Supabase credentials not configured in Netlify environment." };
    try {
      const response = await fetch(`${this.url}/rest/v1/users?select=id&limit=1`, {
        method: "GET",
        headers: {
          "apikey": this.key,
          "Authorization": `Bearer ${this.key}`,
          "Content-Type": "application/json"
        }
      });
      if (response.ok) {
        return { connected: true, tablesExist: true, errorMessage: null };
      } else {
        return { connected: true, tablesExist: false, errorMessage: `HTTP Status ${response.status}: API responded but tables may be missing.` };
      }
    } catch (err: any) {
      return { connected: false, tablesExist: false, errorMessage: err.message };
    }
  }

  async getUsers(): Promise<User[] | null> {
    if (!this.enabled) return null;
    try {
      const res = await fetch(`${this.url}/rest/v1/users?select=*`, {
        headers: {
          "apikey": this.key,
          "Authorization": `Bearer ${this.key}`
        }
      });
      if (!res.ok) return null;
      const data = await res.json();
      return data.map((u: any) => ({
        id: u.id,
        email: u.email,
        name: u.name,
        department: u.department,
        role: u.role,
        createdAt: u.created_at
      }));
    } catch {
      return null;
    }
  }

  async getUserByEmail(email: string): Promise<User | null> {
    if (!this.enabled) return null;
    try {
      const cleanEmail = email.trim().toLowerCase();
      const res = await fetch(`${this.url}/rest/v1/users?email=eq.${encodeURIComponent(cleanEmail)}&limit=1`, {
        headers: {
          "apikey": this.key,
          "Authorization": `Bearer ${this.key}`
        }
      });
      if (!res.ok) return null;
      const data = await res.json();
      if (data && data.length > 0) {
        const u = data[0];
        return {
          id: u.id,
          email: u.email,
          name: u.name,
          department: u.department,
          role: u.role,
          createdAt: u.created_at
        };
      }
      return null;
    } catch {
      return null;
    }
  }

  async saveUser(user: User) {
    if (!this.enabled) return null;
    try {
      const dbUser = {
        id: user.id,
        email: user.email.trim().toLowerCase(),
        name: user.name.trim(),
        department: user.department.trim(),
        role: user.role,
        created_at: user.createdAt
      };
      await fetch(`${this.url}/rest/v1/users`, {
        method: "POST",
        headers: {
          "apikey": this.key,
          "Authorization": `Bearer ${this.key}`,
          "Content-Type": "application/json",
          "Prefer": "resolution=merge-duplicates"
        },
        body: JSON.stringify(dbUser)
      });
    } catch (e) {
      console.error("Error saving user to Supabase:", e);
    }
  }

  async getSubmissions(): Promise<Submission[] | null> {
    if (!this.enabled) return null;
    try {
      const res = await fetch(`${this.url}/rest/v1/submissions?select=*&order=created_at.desc`, {
        headers: {
          "apikey": this.key,
          "Authorization": `Bearer ${this.key}`
        }
      });
      if (!res.ok) return null;
      const data = await res.json();
      return data.map((s: any) => {
        let history = s.review_history;
        if (typeof history === "string") {
          try {
            history = JSON.parse(history);
          } catch {
            history = [];
          }
        }
        return {
          id: s.id,
          userId: s.user_id,
          userName: s.user_name,
          userDepartment: s.user_department,
          projectName: s.project_name,
          objective: s.objective,
          geminiModel: s.gemini_model,
          estimatedVolume: s.estimated_volume,
          targetAudience: s.target_audience,
          confidentialityLevel: s.confidentiality_level,
          status: s.status,
          createdAt: s.created_at,
          updatedAt: s.updated_at,
          reviewHistory: history || []
        };
      });
    } catch {
      return null;
    }
  }

  async getSubmissionById(id: string): Promise<Submission | null> {
    if (!this.enabled) return null;
    try {
      const res = await fetch(`${this.url}/rest/v1/submissions?id=eq.${encodeURIComponent(id)}&limit=1`, {
        headers: {
          "apikey": this.key,
          "Authorization": `Bearer ${this.key}`
        }
      });
      if (!res.ok) return null;
      const data = await res.json();
      if (data && data.length > 0) {
        const s = data[0];
        let history = s.review_history;
        if (typeof history === "string") {
          try {
            history = JSON.parse(history);
          } catch {
            history = [];
          }
        }
        return {
          id: s.id,
          userId: s.user_id,
          userName: s.user_name,
          userDepartment: s.user_department,
          projectName: s.project_name,
          objective: s.objective,
          geminiModel: s.gemini_model,
          estimatedVolume: s.estimated_volume,
          targetAudience: s.target_audience,
          confidentialityLevel: s.confidentiality_level,
          status: s.status,
          createdAt: s.created_at,
          updatedAt: s.updated_at,
          reviewHistory: history || []
        };
      }
      return null;
    } catch {
      return null;
    }
  }

  async saveSubmission(sub: Submission) {
    if (!this.enabled) return null;
    try {
      const dbSub = {
        id: sub.id,
        user_id: sub.userId,
        user_name: sub.userName,
        user_department: sub.userDepartment,
        project_name: sub.projectName,
        objective: sub.objective,
        gemini_model: sub.geminiModel,
        estimated_volume: sub.estimatedVolume,
        target_audience: sub.targetAudience,
        confidentiality_level: sub.confidentialityLevel,
        status: sub.status,
        created_at: sub.createdAt,
        updated_at: sub.updatedAt,
        review_history: sub.reviewHistory
      };
      await fetch(`${this.url}/rest/v1/submissions`, {
        method: "POST",
        headers: {
          "apikey": this.key,
          "Authorization": `Bearer ${this.key}`,
          "Content-Type": "application/json",
          "Prefer": "resolution=merge-duplicates"
        },
        body: JSON.stringify(dbSub)
      });
    } catch (e) {
      console.error("Error saving submission to Supabase:", e);
    }
  }

  async updateSubmission(id: string, updateFields: Partial<any>) {
    if (!this.enabled) return null;
    try {
      await fetch(`${this.url}/rest/v1/submissions?id=eq.${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: {
          "apikey": this.key,
          "Authorization": `Bearer ${this.key}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(updateFields)
      });
    } catch (e) {
      console.error("Error patching submission in Supabase:", e);
    }
  }
}

const supabaseService = new SupabaseService();

// Gemini API Report Handler
async function generateGeminiReport(sub: Submission): Promise<{ report: string; realTime: boolean }> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return { report: getFallbackReport(sub), realTime: false };
  }

  const prompt = `You are the CAP Corporate AI Compliance Advisory Agent.
Please review the following AI Corporate Initiative and provide a highly detailed, professional, structured compliance audit report.

INITIATIVE INFORMATION:
- Project Name: ${sub.projectName}
- Department: ${sub.userDepartment}
- Submitted By: ${sub.userName}
- Use Case Objective: ${sub.objective}
- Gemini Model Selected: ${sub.geminiModel}
- Projected Monthly Volume: ${sub.estimatedVolume}
- Target Audience: ${sub.targetAudience}
- Declared Confidentiality Level: ${sub.confidentialityLevel}

Please evaluate this proposal against standard enterprise AI adoption guidelines:
1. SECURITY & DATA PRIVACY (Is there PII exposure risk? How appropriate is the confidentiality tier? Point out potential security vulnerabilities or leaks if any)
2. BUDGET & RESOURCE VIABILITY (Is the token volume/model appropriate for the objective? Gemini 2.5 Flash vs Pro cost-benefit analysis)
3. TARGET AUDIENCE DESIGN (Are there human-in-the-loop validation checkpoints? High risk of public misinformation?)
4. KEY SUGGESTIONS (List 2-3 specific, constructive actions or technical enhancements the applicant should take)

Generate a polished, concise report in clear plain text with markdown-style highlights. Provide an overall compliance risk classification (Low Risk, Medium Risk, or High Risk) at the very top. Keep the tone formal, highly advisory, and constructive.`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
  const payload = {
    contents: [
      {
        parts: [
          { text: prompt }
        ]
      }
    ]
  };

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (response.ok) {
      const resData: any = await response.json();
      const text = resData.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) {
        return { report: text, realTime: true };
      }
    }
    return { report: "Unable to parse response from Gemini API.", realTime: false };
  } catch (e: any) {
    console.error("Gemini compliance audit fetch failed:", e.message);
    return { report: getFallbackReport(sub), realTime: false };
  }
}

function getFallbackReport(sub: Submission): string {
  const riskLevel = sub.confidentialityLevel.toUpperCase() + " RISK";
  const modelNote = sub.geminiModel === "Gemini 2.5 Pro" 
    ? "Verify if high-cost Pro features are required, or if Flash can be used to optimize budget." 
    : "Excellent use of the highly efficient Flash model.";

  return `⚠️ [SIMULATED ADVISORY - CONFIGURE GEMINI_API_KEY IN NETLIFY TO ACTIVATE LIVE AUDITS]

============================================================
COMPLIANCE CLASSIFICATION: ${riskLevel}
============================================================

1. SECURITY & DATA PRIVACY:
- The declared confidentiality level is "${sub.confidentialityLevel.toUpperCase()}".
- ${sub.confidentialityLevel === 'high' 
    ? "CRITICAL: Initiative deals with high confidentiality data. Strict tokenization is required to safeguard proprietary information." 
    : "Standard enterprise data sanitization protocols should be applied."}

2. BUDGET & RESOURCE VIABILITY:
- Projected Volume: ${sub.estimatedVolume}.
- Model Selected: ${sub.geminiModel}.
- Suggestion: ${modelNote}

3. TARGET AUDIENCE DESIGN:
- Target Audience: ${sub.targetAudience}.
- Recommendation: Since the audience is "${sub.targetAudience}", ensure a strict Human-in-the-Loop verification structure is implemented before deployment.

4. KEY SUGGESTIONS:
- Implement automated PII scanning middleware.
- Pre-cache common prompt structures to conserve token budgets.
- Define a clear failover SLA mechanism for peak-traffic times.`;
}

// Netlify V1 Lambda Handler
export const handler: Handler = async (event) => {
  // Setup headers for CORS support
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS, PATCH",
    "Content-Type": "application/json"
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers, body: "" };
  }

  // Rewrite /api/... extraction
  const path = event.path.replace(/^\/\.netlify\/functions\/api/, "/api");
  const method = event.httpMethod;

  console.log(`[Netlify Serverless] Handling ${method} ${path}`);

  try {
    // 1. GET /api/submissions
    if (path === "/api/submissions" && method === "GET") {
      const subs = await supabaseService.getSubmissions();
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ submissions: subs !== null ? subs : dbSubmissions })
      };
    }

    // 2. GET /api/supabase/status
    if (path === "/api/supabase/status" && method === "GET") {
      const status = await supabaseService.checkStatus();
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          enabled: supabaseService.enabled,
          connected: status.connected,
          tables_exist: status.tablesExist,
          error_message: status.errorMessage,
          url: process.env.SUPABASE_URL || null,
          schema: SQL_SCHEMA
        })
      };
    }

    // Post body decoding
    let body: any = {};
    if (event.body) {
      try {
        body = JSON.parse(event.body);
      } catch {
        body = {};
      }
    }

    // 3. POST /api/auth/login
    if (path === "/api/auth/login" && method === "POST") {
      const email = body.email?.trim().toLowerCase();
      if (!email) {
        return { statusCode: 400, headers, body: JSON.stringify({ error: "Email address is required." }) };
      }

      // Check Supabase first
      const supUser = await supabaseService.getUserByEmail(email);
      if (supUser) {
        return { statusCode: 200, headers, body: JSON.stringify({ user: supUser }) };
      }

      // In-memory fallback
      const user = dbUsers.find(u => u.email.toLowerCase() === email);
      if (!user) {
        return { statusCode: 404, headers, body: JSON.stringify({ error: "User account not found." }) };
      }
      return { statusCode: 200, headers, body: JSON.stringify({ user }) };
    }

    // 4. POST /api/auth/register
    if (path === "/api/auth/register" && method === "POST") {
      const { name, email, department, role } = body;
      if (!name || !email || !department || !role) {
        return { statusCode: 400, headers, body: JSON.stringify({ error: "Missing required registration parameters." }) };
      }

      const existingSup = await supabaseService.getUserByEmail(email);
      const existingLocal = dbUsers.find(u => u.email.toLowerCase() === email.trim().toLowerCase());
      if (existingSup || existingLocal) {
        return { statusCode: 400, headers, body: JSON.stringify({ error: "An account with this email already exists." }) };
      }

      const newUser: User = {
        id: `user_${Date.now()}`,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        department: department.trim(),
        role: role === "admin" ? "admin" : "applicant",
        createdAt: new Date().toISOString()
      };

      if (supabaseService.enabled) {
        await supabaseService.saveUser(newUser);
      } else {
        dbUsers.push(newUser);
      }

      return { statusCode: 201, headers, body: JSON.stringify({ user: newUser }) };
    }

    // 5. POST /api/submissions
    if (path === "/api/submissions" && method === "POST") {
      const { userId, userName, userDepartment, projectName, objective, geminiModel, estimatedVolume, targetAudience, confidentialityLevel } = body;

      if (!userId || !userName || !userDepartment || !projectName || !objective || !geminiModel || !estimatedVolume || !targetAudience || !confidentialityLevel) {
        return { statusCode: 400, headers, body: JSON.stringify({ error: "Missing required proposal fields." }) };
      }

      const newSub: Submission = {
        id: `sub_${Math.floor(1000 + Math.random() * 9000)}`,
        userId,
        userName,
        userDepartment,
        projectName,
        objective,
        geminiModel,
        estimatedVolume,
        targetAudience,
        confidentialityLevel,
        status: "pending",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        reviewHistory: [
          {
            id: `rev_${Date.now()}`,
            timestamp: new Date().toISOString(),
            fromStatus: "none",
            toStatus: "pending",
            reviewerName: "System Trigger",
            comments: "Proposal successfully uploaded to Corporate Registry. Pre-screening scheduled."
          }
        ]
      };

      if (supabaseService.enabled) {
        await supabaseService.saveSubmission(newSub);
      } else {
        dbSubmissions.unshift(newSub);
      }

      return { statusCode: 201, headers, body: JSON.stringify({ submission: newSub }) };
    }

    // 6. POST /api/submissions/:id/resubmit
    if (path.startsWith("/api/submissions/") && path.endsWith("/resubmit") && method === "POST") {
      const parts = path.split("/");
      const subId = parts[3];
      const { objective, userName } = body;

      if (!objective) {
        return { statusCode: 400, headers, body: JSON.stringify({ error: "Updated objective text is required." }) };
      }

      let sub = supabaseService.enabled 
        ? await supabaseService.getSubmissionById(subId)
        : dbSubmissions.find(s => s.id === subId);

      if (!sub) {
        return { statusCode: 404, headers, body: JSON.stringify({ error: "Proposal not found." }) };
      }

      const prevStatus = sub.status;
      const newHistory = [...sub.reviewHistory, {
        id: `rev_${Date.now()}`,
        timestamp: new Date().toISOString(),
        fromStatus: prevStatus,
        toStatus: "pending",
        reviewerName: userName || "Applicant",
        comments: "Proposal updated and resubmitted by applicant. Objections/comments addressed."
      }];

      if (supabaseService.enabled) {
        await supabaseService.updateSubmission(subId, {
          objective: objective,
          status: "pending",
          updated_at: new Date().toISOString(),
          review_history: JSON.stringify(newHistory)
        });
        sub = await supabaseService.getSubmissionById(subId);
      } else {
        sub.objective = objective;
        sub.status = "pending";
        sub.updatedAt = new Date().toISOString();
        sub.reviewHistory = newHistory;
      }

      return { statusCode: 200, headers, body: JSON.stringify({ submission: sub }) };
    }

    // 7. POST /api/submissions/:id/audit
    if (path.startsWith("/api/submissions/") && path.endsWith("/audit") && method === "POST") {
      const parts = path.split("/");
      const subId = parts[3];
      const { status, comment, reviewerName } = body;

      if (!status || !comment) {
        return { statusCode: 400, headers, body: JSON.stringify({ error: "Audit verdict status and comment are required." }) };
      }

      let sub = supabaseService.enabled 
        ? await supabaseService.getSubmissionById(subId)
        : dbSubmissions.find(s => s.id === subId);

      if (!sub) {
        return { statusCode: 404, headers, body: JSON.stringify({ error: "Proposal not found." }) };
      }

      const prevStatus = sub.status;
      const newHistory = [...sub.reviewHistory, {
        id: `rev_${Date.now()}`,
        timestamp: new Date().toISOString(),
        fromStatus: prevStatus,
        toStatus: status,
        reviewerName: reviewerName || "Sarah Jenkins (Governance)",
        comments: comment
      }];

      if (supabaseService.enabled) {
        await supabaseService.updateSubmission(subId, {
          status: status,
          updated_at: new Date().toISOString(),
          review_history: JSON.stringify(newHistory)
        });
        sub = await supabaseService.getSubmissionById(subId);
      } else {
        sub.status = status;
        sub.updatedAt = new Date().toISOString();
        sub.reviewHistory = newHistory;
      }

      return { statusCode: 200, headers, body: JSON.stringify({ submission: sub }) };
    }

    // 8. POST /api/submissions/:id/prescreen
    if (path.startsWith("/api/submissions/") && path.endsWith("/prescreen") && method === "POST") {
      const parts = path.split("/");
      const subId = parts[3];

      const sub = supabaseService.enabled 
        ? await supabaseService.getSubmissionById(subId)
        : dbSubmissions.find(s => s.id === subId);

      if (!sub) {
        return { statusCode: 404, headers, body: JSON.stringify({ error: "Proposal not found." }) };
      }

      const result = await generateGeminiReport(sub);
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify(result)
      };
    }

    // 9. POST /api/admin/reset
    if (path === "/api/admin/reset" && method === "POST") {
      dbUsers = [...INITIAL_USERS];
      dbSubmissions = [...INITIAL_SUBMISSIONS];
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ success: true, message: "Serverless local database cache reset successfully." })
      };
    }

    return { statusCode: 404, headers, body: JSON.stringify({ error: "Endpoint not found" }) };
  } catch (error: any) {
    console.error("Netlify serverless function error:", error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: "Internal Server Error", message: error.message })
    };
  }
};
