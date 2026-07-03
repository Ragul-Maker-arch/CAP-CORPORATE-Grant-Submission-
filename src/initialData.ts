import { User, Submission } from './types';

export const INITIAL_USERS: User[] = [
  {
    id: 'user_1',
    email: 'raguld400@gmail.com', // user's current email for seamless login
    name: 'Ragul Dev',
    department: 'Applied AI Research',
    role: 'applicant',
    createdAt: '2026-06-15T09:00:00Z',
  },
  {
    id: 'user_2',
    email: 'john.doe@cap.ai',
    name: 'John Doe',
    department: 'Customer Experience Operations',
    role: 'applicant',
    createdAt: '2026-06-18T10:30:00Z',
  },
  {
    id: 'admin_1',
    email: 'admin@cap.ai',
    name: 'Sarah Jenkins',
    department: 'Corporate AI Governance',
    role: 'admin',
    createdAt: '2026-05-01T08:00:00Z',
  }
];

export const INITIAL_SUBMISSIONS: Submission[] = [
  {
    id: 'sub_101',
    userId: 'user_2',
    userName: 'John Doe',
    userDepartment: 'Customer Experience Operations',
    projectName: 'CX Auto-Responder Pro',
    objective: 'Deploy a fine-tuned Gemini model to automatically draft initial email replies for customer support tickets, reducing average resolution time from 4 hours to under 30 minutes.',
    geminiModel: 'Gemini 2.5 Flash',
    estimatedVolume: '250,000 requests/month (approx. 50M tokens)',
    targetAudience: 'Global Customer Support Teams (450+ agents)',
    confidentialityLevel: 'medium',
    status: 'approved',
    createdAt: '2026-06-20T14:15:00Z',
    updatedAt: '2026-06-23T11:00:00Z',
    reviewHistory: [
      {
        id: 'rev_1',
        timestamp: '2026-06-20T14:15:00Z',
        fromStatus: 'none',
        toStatus: 'pending',
        reviewerName: 'System Trigger',
        comments: 'Application successfully received. Automated pre-screening initiated.'
      },
      {
        id: 'rev_2',
        timestamp: '2026-06-21T09:30:00Z',
        fromStatus: 'pending',
        toStatus: 'under_review',
        reviewerName: 'Sarah Jenkins (Governance)',
        comments: 'Initial governance screening passed. Routing to engineering review to evaluate API call sizing, and verifying alignment with corporate data confidentiality guidelines.'
      },
      {
        id: 'rev_3',
        timestamp: '2026-06-23T11:00:00Z',
        fromStatus: 'under_review',
        toStatus: 'approved',
        reviewerName: 'Sarah Jenkins (Governance)',
        comments: 'Engineering review complete. The projected monthly token volume of 50M is within bounds for the FY26 Applied AI budget. Approved for sandbox environment testing. Please coordinate with the IT Sec team to complete OAuth setup.'
      }
    ]
  },
  {
    id: 'sub_102',
    userId: 'user_1', // belongs to the current user (Ragul Dev)
    userName: 'Ragul Dev',
    userDepartment: 'Applied AI Research',
    projectName: 'Financial Intelligence Summarizer',
    objective: 'Generate real-time executive summaries of SEC filings and corporate earnings calls. Utilizes structured outputs to populate financial reporting templates for the investment board.',
    geminiModel: 'Gemini 2.5 Pro',
    estimatedVolume: '15,000 requests/month (approx. 120M tokens due to large document sizes)',
    targetAudience: 'Investment Committee and Financial Analysts',
    confidentialityLevel: 'high',
    status: 'changes_requested',
    createdAt: '2026-06-25T11:20:00Z',
    updatedAt: '2026-06-27T16:45:00Z',
    reviewHistory: [
      {
        id: 'rev_4',
        timestamp: '2026-06-25T11:20:00Z',
        fromStatus: 'none',
        toStatus: 'pending',
        reviewerName: 'System Trigger',
        comments: 'Application successfully received.'
      },
      {
        id: 'rev_5',
        timestamp: '2026-06-26T14:00:00Z',
        fromStatus: 'pending',
        toStatus: 'under_review',
        reviewerName: 'Sarah Jenkins (Governance)',
        comments: 'SEC filing ingestion presents high tokens-per-request volume. Reviewing data privacy boundaries.'
      },
      {
        id: 'rev_6',
        timestamp: '2026-06-27T16:45:00Z',
        fromStatus: 'under_review',
        toStatus: 'changes_requested',
        reviewerName: 'Sarah Jenkins (Governance)',
        comments: 'This proposal lists a High Confidentiality level, but does not explicitly outline how client PII or proprietary trade signals are filtered before passing to the Gemini API. Please update your objective or submit supplementary data showing your pre-filtering sanitization middleware.'
      }
    ]
  },
  {
    id: 'sub_103',
    userId: 'user_2',
    userName: 'John Doe',
    userDepartment: 'Customer Experience Operations',
    projectName: 'Internal Agent Knowledge Base Chat',
    objective: 'Interactive chat assistant grounded on internal HR policies and employee benefit manuals. Utilizes RAG (Retrieval Augmented Generation) to provide instant answers to internal personnel inquiries.',
    geminiModel: 'Gemini 2.5 Flash',
    estimatedVolume: '80,000 requests/month',
    targetAudience: 'All active CAP Employees (5,000+ staff)',
    confidentialityLevel: 'medium',
    status: 'pending',
    createdAt: '2026-06-30T10:15:00Z',
    updatedAt: '2026-06-30T10:15:00Z',
    reviewHistory: [
      {
        id: 'rev_7',
        timestamp: '2026-06-30T10:15:00Z',
        fromStatus: 'none',
        toStatus: 'pending',
        reviewerName: 'System Trigger',
        comments: 'Application received and placed in the corporate review queue. Pre-screening scheduled.'
      }
    ]
  }
];
