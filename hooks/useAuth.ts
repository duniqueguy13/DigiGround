import { useState, useEffect } from 'react';

interface User {
  id: string;
  email: string;
  name: string;
  tier: 'free' | 'paid';
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Demo mode - simulate a logged-in free tier user
    // In production, fetch from your auth system
    const fetchUser = async () => {
      try {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Demo user
        setUser({
          id: 'demo-user-123',
          email: 'demo@blurr.cloud',
          name: 'Demo User',
          tier: 'free',
        });
      } catch (error) {
        console.error('Auth error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  return { user, loading };
}
