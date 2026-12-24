export type ScanMode = 'email' | 'username' | 'phone' | 'password';

export interface BreachItem {
  name: string;
  domain: string;
  year: string;
  industry: string;
  records: number;
  exposedData: string[];
  description: string;
  passwordRisk: string;
  isIndonesian: boolean;
}

export interface EmailBreachResponse {
  source: string;
  sourceStatus: 'live' | 'rate_limited' | 'unavailable';
  found: boolean;
  breachCount: number;
  breaches: BreachItem[];
  exposedCategories: string[];
  xposedRiskScore: number;
  message?: string;
  privacyNotice: string;
}

export interface PlatformCheckResult {
  platform: string;
  category: 'Developer' | 'Sosial' | 'Gaming' | 'Kreatif' | 'Forum';
  url: string;
  status: 'found' | 'not_found' | 'unknown';
  exposureLevel: 'high' | 'medium' | 'low';
  details?: string;
  latencyMs: number;
}

export interface ManualPlatformLink {
  platform: string;
  category: string;
  url: string;
}

export interface UsernameScanResponse {
  username: string;
  scannedCount: number;
  foundCount: number;
  durationMs: number;
  results: PlatformCheckResult[];
  manualPlatforms: ManualPlatformLink[];
}

export interface PasswordCheckResult {
  leaked: boolean;
  count: number;
  prefix: string;
  source: string;
}

export interface PhoneCarrierInfo {
  normalized: string;
  masked: string;
  prefix: string;
  carrier: string;
  isValidIndonesian: boolean;
  riskNotes: string[];
}

export interface IndonesianBreachRecord {
  id: string;
  platform: string;
  year: number;
  sector: 'E-Commerce' | 'Pemerintahan & Publik' | 'Telekomunikasi' | 'Fintech & Perbankan' | 'Hospitality';
  scale: string;
  severity: 'kritis' | 'tinggi' | 'sedang';
  exposedFields: string[];
  summary: string;
  mitigation: string;
  affectsPhone: boolean;
  affectsEmail: boolean;
}

export interface PrivacyScoreBreakdown {
  score: number; // 0 = safest, 100 = highest risk
  level: 'Rendah' | 'Sedang' | 'Tinggi' | 'Kritis';
  summary: string;
  pillars: {
    label: string;
    score: number;
    max: number;
  }[];
}

export interface ChecklistAction {
  id: string;
  title: string;
  description: string;
  priority: 'kritis' | 'tinggi' | 'sedang';
  impactPoints: number;
  category: string;
  link?: { label: string; url: string };
}
