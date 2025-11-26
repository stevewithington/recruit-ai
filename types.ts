
export enum AppStep {
  CONTEXT = 'CONTEXT',
  CANDIDATE = 'CANDIDATE',
  ANALYSIS = 'ANALYSIS',
  RESULT = 'RESULT',
}

export enum AppView {
  LANDING = 'LANDING',
  DASHBOARD = 'DASHBOARD',
  CREATE_ROLE = 'CREATE_ROLE',
  ROLE_DETAIL = 'ROLE_DETAIL',
  SCREENING_FLOW = 'SCREENING_FLOW',
  PROFILE = 'PROFILE',
}

export interface User {
  id: string;
  email: string;
  name: string;
  company?: string;
  position?: string;
  phone?: string;
}

export interface JobContext {
  id?: string; // Optional for new roles
  title: string;
  modelName: string;
  description: string;
  roleLevel: string;
  mustHaves: string;
  niceToHaves: string;
  interviewerContext: string;
  createdAt?: number;
}

export interface CandidateFile {
  name: string;
  type: string;
  base64: string; // Raw base64 without data URI prefix
}

export interface InterviewQuestion {
  category: string;
  text: string;
}

export enum AnalysisStatus {
  CLARIFICATION = 'CLARIFICATION',
  FINAL_DECISION = 'FINAL_DECISION',
}

export enum Verdict {
  PROCEED = 'PROCEED',
  REJECT = 'REJECT',
  UNKNOWN = 'UNKNOWN',
}

export interface CandidateInfo {
  name?: string;
  email?: string;
  phone?: string;
}

// The structure we expect from the LLM
export interface AgentResponse {
  step: AnalysisStatus;
  content: string; // The question to user OR summary
  verdict?: Verdict;
  reasoning?: string[];
  questions?: InterviewQuestion[];
  candidateInfo?: CandidateInfo;
}

export interface SavedCandidate {
  id: string;
  roleId: string;
  fileData: CandidateFile;
  analysis: AgentResponse;
  timestamp: number;
}

export interface SavedRole extends JobContext {
  id: string;
  candidateCount: number;
  lastActive: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  isSystemMessage?: boolean;
}

export interface Feedback {
  rating: 'positive' | 'negative';
  comment: string;
  timestamp: number;
}
