import { create } from 'zustand';

const TOKEN_KEY = 'opensaas_access_token';
const ORG_KEY = 'opensaas_organization_id';

interface AuthState {
  accessToken: string | null;
  isAuthenticated: boolean;
  organizationId: string | null;
  setAccessToken: (token: string | null) => void;
  setOrganizationId: (orgId: string | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: localStorage.getItem(TOKEN_KEY),
  isAuthenticated: !!localStorage.getItem(TOKEN_KEY),
  organizationId: localStorage.getItem(ORG_KEY),
  setAccessToken: (token) => {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
    set({ accessToken: token, isAuthenticated: !!token });
  },
  setOrganizationId: (orgId) => {
    if (orgId) {
      localStorage.setItem(ORG_KEY, orgId);
    } else {
      localStorage.removeItem(ORG_KEY);
    }
    set({ organizationId: orgId });
  },
  logout: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(ORG_KEY);
    set({ accessToken: null, isAuthenticated: false, organizationId: null });
  },
}));
