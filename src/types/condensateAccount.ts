// The Condensate account behind a brainerd.dev sign-in (brainerd-api GET /condensate/account).
export interface CondensateAccount {
  steamId: string;
  features: string[];
}

// The Condensate account plus its Steam profile, for Settings → Condensate
export interface CondensateProfile {
  account: CondensateAccount;
  name: string | null;
  avatarUrl: string | null;
}
