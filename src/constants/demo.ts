// Credentials for the pre-seeded demo account. Recruiters and reviewers can get
// into a populated app in one click instead of registering. Lives in constants/
// rather than the auth feature so the mock backend's seeder can share it without
// services having to import from features.
export const DEMO_ACCOUNT = {
  email: 'admin@gmail.com',
  password: '12345678',
  name: 'Demo Candidate',
  headline: 'Aspiring Senior Frontend Engineer',
} as const;
