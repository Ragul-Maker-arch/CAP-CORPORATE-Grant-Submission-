export type SubmissionStatus =
  | 'pending'
  | 'under_review'
  | 'changes_requested'
  | 'approved'
  | 'rejected';

export interface User {
  id: string;
  email: string;
  name: string;
  department: string;
  role: 'applicant' | 'admin';
  createdAt: string;
}

export interface ReviewLog {
  id: string;
  timestamp: string;
  fromStatus: SubmissionStatus | 'none';
  toStatus: SubmissionStatus;
  reviewerName: string;
  comments: string;
}

export interface Submission {
  id: string;
  userId: string;
  userName: string;
  userDepartment: string;
  projectName: string;
  objective: string;
  geminiModel: string;
  estimatedVolume: string;
  targetAudience: string;
  confidentialityLevel: 'low' | 'medium' | 'high';
  status: SubmissionStatus;
  createdAt: string;
  updatedAt: string;
  reviewHistory: ReviewLog[];
}
