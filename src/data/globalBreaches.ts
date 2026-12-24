import type { BreachCatalogRecord } from '../types';

export const GLOBAL_BREACH_CATALOG: BreachCatalogRecord[] = [
  {
    id: 'yahoo-2013',
    platform: 'Yahoo',
    year: 2013,
    sector: 'Tech & Cloud',
    scale: '~3 Billion Accounts',
    severity: 'kritis',
    exposedFields: ['Email', 'Full Name', 'Phone Number', 'Date of Birth', 'Password Hash', 'Security Questions'],
    summary:
      'The largest known corporate data breach in history, affecting virtually all Yahoo user accounts and exposing hashed passwords plus security questions.',
    mitigation:
      'Replace any reused passwords or security question answers still used on other accounts and enable app-based 2FA.',
    affectsPhone: true,
    affectsEmail: true,
  },
  {
    id: 'npd-2024',
    platform: 'National Public Data',
    year: 2024,
    sector: 'Public & Data Brokers',
    scale: '~2.9 Billion Records',
    severity: 'kritis',
    exposedFields: ['Full Name', 'SSN / National ID', 'Address History', 'Phone Number', 'Date of Birth'],
    summary:
      'Massive background-check data broker leak exposing billions of personal identity rows across North America and international records.',
    mitigation:
      'Place a credit freeze with major credit bureaus (Equifax, Experian, TransUnion) and monitor for identity theft or unauthorized loans.',
    affectsPhone: true,
    affectsEmail: false,
  },
  {
    id: 'linkedin-2021',
    platform: 'LinkedIn',
    year: 2021,
    sector: 'Social Media',
    scale: '~700 Million Profiles',
    severity: 'tinggi',
    exposedFields: ['Email', 'Full Name', 'Phone Number', 'Geolocation', 'Job History', 'Social Handles'],
    summary:
      'Large-scale scraped dataset exposing professional profiles, work emails, and phone numbers widely used for spear-phishing.',
    mitigation:
      'Be cautious of recruiter or business phishing emails referencing your exact job title; restrict public visibility of contact info.',
    affectsPhone: true,
    affectsEmail: true,
  },
  {
    id: 'facebook-2021',
    platform: 'Facebook (Meta)',
    year: 2021,
    sector: 'Social Media',
    scale: '~533 Million Users',
    severity: 'kritis',
    exposedFields: ['Phone Number', 'Facebook ID', 'Full Name', 'Location', 'Date of Birth', 'Email'],
    summary:
      'Over half a billion users across 106 countries had their phone numbers and personal details published for free on hacking forums.',
    mitigation:
      'Watch out for smishing (SMS phishing) and SIM-swap attacks; remove your phone number from public discovery settings and use an authenticator app.',
    affectsPhone: true,
    affectsEmail: true,
  },
  {
    id: 'ticketmaster-2024',
    platform: 'Ticketmaster / Live Nation',
    year: 2024,
    sector: 'E-Commerce & Events',
    scale: '~560 Million Customers',
    severity: 'kritis',
    exposedFields: ['Full Name', 'Email', 'Phone Number', 'Home Address', 'Partial Payment Card Data'],
    summary:
      'Cloud database compromise attributed to ShinyHunters exposing customer contact details, order histories, and partial payment card records.',
    mitigation:
      'Monitor bank and credit card statements for unauthorized charges, enable transaction alerts, and rotate reused passwords.',
    affectsPhone: true,
    affectsEmail: true,
  },
  {
    id: 'marriott-2018',
    platform: 'Marriott / Starwood',
    year: 2018,
    sector: 'Hospitality & Travel',
    scale: '~500 Million Guests',
    severity: 'kritis',
    exposedFields: ['Full Name', 'Email', 'Phone Number', 'Passport Number', 'Travel History', 'Encrypted Payment Card'],
    summary:
      'Multi-year intrusion into the Starwood guest reservation database exposing international travel and passport records.',
    mitigation:
      'Watch for targeted travel/booking phishing lures and enable alerts on payment cards used for hotel reservations.',
    affectsPhone: true,
    affectsEmail: true,
  },
  {
    id: 'twitter-2023',
    platform: 'X (Twitter)',
    year: 2023,
    sector: 'Social Media',
    scale: '~200 Million Accounts',
    severity: 'tinggi',
    exposedFields: ['Email', 'Username', 'Display Name', 'Follower Count', 'Account Creation Date'],
    summary:
      'API vulnerability exploited to link public handles with private email addresses, later leaked publicly on breach forums.',
    mitigation:
      'Enable app-based 2FA or hardware security keys and beware of fake "account suspension" or verification phishing emails.',
    affectsPhone: false,
    affectsEmail: true,
  },
  {
    id: 'adobe-2013',
    platform: 'Adobe',
    year: 2013,
    sector: 'Tech & Cloud',
    scale: '~153 Million Accounts',
    severity: 'tinggi',
    exposedFields: ['Email', 'Encrypted Password', 'Password Hint', 'Username'],
    summary:
      'Historic breach exposing weakly encrypted passwords alongside plaintext password hints that made cracking trivial.',
    mitigation:
      'Never reuse legacy passwords from the 2010s and avoid writing revealing password hints on any service.',
    affectsPhone: false,
    affectsEmail: true,
  },
  {
    id: 'equifax-2017',
    platform: 'Equifax',
    year: 2017,
    sector: 'Finance & Credit',
    scale: '~147 Million Consumers',
    severity: 'kritis',
    exposedFields: ['Full Name', 'SSN', 'Date of Birth', 'Address', 'Driver License', 'Credit Card Numbers'],
    summary:
      'Critical Apache Struts vulnerability led to one of the most damaging financial identity breaches ever recorded.',
    mitigation:
      'Freeze your credit reports by default and set up automated fraud alerts with your financial institutions.',
    affectsPhone: false,
    affectsEmail: false,
  },
  {
    id: 'canva-2019',
    platform: 'Canva',
    year: 2019,
    sector: 'Tech & Cloud',
    scale: '~137 Million Users',
    severity: 'tinggi',
    exposedFields: ['Email', 'Username', 'Full Name', 'City & Country', 'Password Hash (bcrypt)'],
    summary:
      'Breach affecting creative professionals worldwide, exposing account identifiers, locations, and salted password hashes.',
    mitigation:
      'Update your Canva password if unchanged since 2019 and enable SSO or authenticator-based MFA.',
    affectsPhone: false,
    affectsEmail: true,
  },
  {
    id: 'dropbox-2012',
    platform: 'Dropbox',
    year: 2012,
    sector: 'Tech & Cloud',
    scale: '~68 Million Accounts',
    severity: 'sedang',
    exposedFields: ['Email', 'Password Hash (SHA-1 / bcrypt)'],
    summary:
      'Credential dump surfaced in 2016 containing email addresses and password hashes from an earlier 2012 intrusion.',
    mitigation:
      'Use a dedicated password manager to ensure your cloud storage account has a unique 16+ character passphrase.',
    affectsPhone: false,
    affectsEmail: true,
  },
  {
    id: 'trello-2024',
    platform: 'Trello',
    year: 2024,
    sector: 'Tech & Cloud',
    scale: '~15 Million Accounts',
    severity: 'sedang',
    exposedFields: ['Email', 'Username', 'Full Name', 'Public Board Metadata'],
    summary:
      'Unauthenticated API enumeration allowed attackers to match millions of email addresses with public Trello profiles.',
    mitigation:
      'Review workspace/board privacy settings to ensure internal project data is not set to Public, and use email aliases.',
    affectsPhone: false,
    affectsEmail: true,
  },
];
