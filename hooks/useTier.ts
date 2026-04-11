import { useAuth } from './useAuth';

interface TierLimits {
  maxFileSize: number; // in MB
  maxExpiration: number; // in days
  passwordProtection: boolean;
  lockdownMode: boolean;
}

const TIER_CONFIG: Record<'free' | 'paid', TierLimits> = {
  free: {
    maxFileSize: 500,
    maxExpiration: 7,
    passwordProtection: false,
    lockdownMode: false,
  },
  paid: {
    maxFileSize: 5000,
    maxExpiration: 365,
    passwordProtection: true,
    lockdownMode: true,
  },
};

export function useTier() {
  const { user } = useAuth();
  const tier = user?.tier || 'free';
  const limits = TIER_CONFIG[tier];

  return {
    tier,
    limits,
    isPaid: tier === 'paid',
  };
}
