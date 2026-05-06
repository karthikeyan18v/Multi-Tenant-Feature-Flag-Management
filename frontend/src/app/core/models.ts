export type Role = 'super_admin' | 'org_admin' | 'end_user';

export interface Organization {
  _id: string;
  name: string;
  slug: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface PublicOrganization {
  _id: string;
  name: string;
  slug: string;
}

export interface AuthUser {
  id?: string;
  email: string;
  role: Role;
  organization?: { id: string; name: string; slug: string };
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface FeatureFlag {
  _id: string;
  organizationId: string;
  key: string;
  enabled: boolean;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface FlagCheckResult {
  key: string;
  enabled: boolean;
  found: boolean;
}
