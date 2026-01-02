export interface User {
  id: string;
  email: string;
  name: string;
  role: 'entrepreneur' | 'investor' | 'admin' | 'employee' | 'brand_ambassador';
  subscriptionStatus: 'active' | 'inactive' | 'pending';
  registrationDate: string;

  // add these lines
  subscriptionActive?: boolean;
  subscriptionEnd?: string | null;
  customId?: string;
}


export interface Project {
  id: string;
  title: string;
  industry: string;
  description: string;
  shortDescription: string;
  mvpStatus: 'concept' | 'prototype' | 'beta' | 'launched';
  fundingAsk: number;
  stage: 'idea' | 'prototype' | 'mvp' | 'growth';
  entrepreneurId: string;
  entrepreneurName: string;
  createdDate: string;
  lastUpdated: string;
  tags: string[];
  marketAnalysis?: string;
  financialProjections?: string;
  teamSize: number;
  evaluationScore?: number;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string, role: 'entrepreneur' | 'investor') => Promise<boolean>;
  register: (name: string, email: string, password: string, role: 'entrepreneur' | 'investor') => Promise<boolean>;
  logout: () => void;
}

export interface FilterState {
  industry: string;
  stage: string;
  minFunding: number;
  maxFunding: number;
  mvpStatus: string;
}