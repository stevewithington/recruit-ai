
import { SavedRole, SavedCandidate, User, JobContext, AgentResponse, CandidateFile } from "../types";

const STORAGE_KEYS = {
  SESSION: 'recruitai_session',
  USERS_DB: 'recruitai_users_db',
  ROLES: 'recruitai_roles',
  CANDIDATES: 'recruitai_candidates',
};

// --- User Database (Mock) ---
const getUsersDB = () => {
  const data = localStorage.getItem(STORAGE_KEYS.USERS_DB);
  return data ? JSON.parse(data) : {};
};

const saveUsersDB = (db: any) => {
  localStorage.setItem(STORAGE_KEYS.USERS_DB, JSON.stringify(db));
};

export const registerUser = (user: User, password: string): boolean => {
  const db = getUsersDB();
  if (db[user.email]) {
    return false; // User already exists
  }
  
  // Save to DB
  db[user.email] = { ...user, password };
  saveUsersDB(db);
  
  // Set as active session
  saveUser(user);
  return true;
};

export const loginUser = (email: string, password: string): User | null => {
  const db = getUsersDB();
  const record = db[email];
  
  if (record && record.password === password) {
    // Return user without password
    const { password: _, ...user } = record;
    saveUser(user);
    return user;
  }
  return null;
};

export const updateUserProfile = (user: User) => {
  const db = getUsersDB();
  if (db[user.email]) {
    // Preserve password, update other fields
    const { password } = db[user.email];
    db[user.email] = { ...user, password };
    saveUsersDB(db);
    saveUser(user); // Update active session
  }
};

// --- Session ---
export const saveUser = (user: User) => {
  localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(user));
};

export const getUser = (): User | null => {
  const data = localStorage.getItem(STORAGE_KEYS.SESSION);
  return data ? JSON.parse(data) : null;
};

export const logoutUser = () => {
  localStorage.removeItem(STORAGE_KEYS.SESSION);
};

// --- Roles ---
export const getRoles = (): SavedRole[] => {
  const data = localStorage.getItem(STORAGE_KEYS.ROLES);
  return data ? JSON.parse(data) : [];
};

export const saveRole = (context: JobContext): SavedRole => {
  const roles = getRoles();
  const existingIndex = context.id ? roles.findIndex(r => r.id === context.id) : -1;
  
  const timestamp = Date.now();
  
  let newRole: SavedRole;

  if (existingIndex >= 0) {
    // Update
    newRole = {
      ...roles[existingIndex],
      ...context,
      id: context.id!, // Ensure ID is present
      lastActive: timestamp,
    };
    roles[existingIndex] = newRole;
  } else {
    // Create
    newRole = {
      ...context,
      id: crypto.randomUUID(),
      createdAt: timestamp,
      lastActive: timestamp,
      candidateCount: 0,
    };
    roles.push(newRole);
  }

  localStorage.setItem(STORAGE_KEYS.ROLES, JSON.stringify(roles));
  return newRole;
};

export const deleteRole = (roleId: string) => {
  const roles = getRoles();
  const newRoles = roles.filter(r => r.id !== roleId);
  localStorage.setItem(STORAGE_KEYS.ROLES, JSON.stringify(newRoles));

  // Also delete associated candidates
  const candidates = getCandidates();
  const newCandidates = candidates.filter(c => c.roleId !== roleId);
  localStorage.setItem(STORAGE_KEYS.CANDIDATES, JSON.stringify(newCandidates));
};

// --- Candidates ---
export const getCandidates = (roleId?: string): SavedCandidate[] => {
  const data = localStorage.getItem(STORAGE_KEYS.CANDIDATES);
  const all: SavedCandidate[] = data ? JSON.parse(data) : [];
  if (roleId) {
    return all.filter(c => c.roleId === roleId).sort((a, b) => b.timestamp - a.timestamp);
  }
  return all;
};

export const saveCandidateResult = (roleId: string, file: CandidateFile, analysis: AgentResponse): SavedCandidate => {
  const candidates = getCandidates();
  
  const newCandidate: SavedCandidate = {
    id: crypto.randomUUID(),
    roleId,
    fileData: file,
    analysis,
    timestamp: Date.now(),
  };

  candidates.push(newCandidate);
  localStorage.setItem(STORAGE_KEYS.CANDIDATES, JSON.stringify(candidates));

  // Update role count
  const roles = getRoles();
  const roleIndex = roles.findIndex(r => r.id === roleId);
  if (roleIndex >= 0) {
    roles[roleIndex].candidateCount = (roles[roleIndex].candidateCount || 0) + 1;
    roles[roleIndex].lastActive = Date.now();
    localStorage.setItem(STORAGE_KEYS.ROLES, JSON.stringify(roles));
  }

  return newCandidate;
};

export const updateCandidate = (candidate: SavedCandidate) => {
  const candidates = getCandidates();
  const index = candidates.findIndex(c => c.id === candidate.id);
  if (index !== -1) {
    candidates[index] = candidate;
    localStorage.setItem(STORAGE_KEYS.CANDIDATES, JSON.stringify(candidates));
  }
};

export const deleteCandidate = (candidateId: string) => {
    const candidates = getCandidates();
    const candidate = candidates.find(c => c.id === candidateId);
    if (!candidate) return;

    const newCandidates = candidates.filter(c => c.id !== candidateId);
    localStorage.setItem(STORAGE_KEYS.CANDIDATES, JSON.stringify(newCandidates));

    // Decrement role count
    const roles = getRoles();
    const roleIndex = roles.findIndex(r => r.id === candidate.roleId);
    if (roleIndex >= 0) {
      roles[roleIndex].candidateCount = Math.max(0, (roles[roleIndex].candidateCount || 1) - 1);
      localStorage.setItem(STORAGE_KEYS.ROLES, JSON.stringify(roles));
    }
};
