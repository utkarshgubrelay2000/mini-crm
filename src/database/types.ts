// Database row interfaces to properly type SQLite results
export interface UserRow {
  id: number;
  email: string;
  password: string;
  role: string;
  created_at: string;
  updated_at: string;
}

export interface LeadRow {
  id: number;
  owner_id: number;
  name: string;
  company: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface AccountRow {
  id: string;
  owner_id: number;
  name: string;
  industry: string | null;
  created_at: string;
  updated_at: string;
}

export interface ActivityRow {
  id: string;
  account_id: string;
  user_id: string;
  type: string | null;
  notes: string | null;
  next_follow_up: string | null;
  created_at: string;
}

export interface RefreshTokenRow {
  user_id: number;
  expires_at: string;
}