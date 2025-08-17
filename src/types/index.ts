export interface User {
  id: string;
  google_id: string;
  email: string;
  full_name: string;
  created_at: string;
}

export interface Lead {
  id: string;
  linkedin_url: string;
  owner_id: string;
  status: string;
  created_at: string;
  person_name?: string;
  company_name?: string;
}

export interface Insight {
  id?: string;
  _id?: string;  // Add this line
  lead_id: string;
  type: string;
  content: string;
  source_url?: string;
  created_at?: string;
}
export interface Template {
  _id: string;
  name: string;
  subject: string;
  body: string;
}

export interface SearchResultItem {
  company_name: string;
  contact_person: string;
  email: string;
}