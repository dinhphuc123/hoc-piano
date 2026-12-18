'use client';

import { useEffect, useState } from 'react';
import { getSupabase } from './supabase';

export interface AuthState {
  loading: boolean;
  userId: string | null;
  email: string | null;
  name: string;
  isAdmin: boolean;
}

const DEFAULT_ADMIN = 'tieudinhphuc.dtntbt@gmail.com';

export function useAuth(): AuthState {
  const [state, setState] = useState<AuthState>({
    loading: true,
    userId: null,
    email: null,
    name: 'Học viên Piano',
    isAdmin: false,
  });

  useEffect(() => {
    const sb = getSupabase();
    if (!sb) {
      setState((s) => ({ ...s, loading: false }));
      return;
    }

    async function sync() {
      if (!sb) return;
      const { data: { user } } = await sb.auth.getUser();
      if (!user) {
        setState({ loading: false, userId: null, email: null, name: 'Khách trải nghiệm', isAdmin: false });
        return;
      }
      const emailLower = (user.email || '').trim().toLowerCase();
      let isAdmin = emailLower === DEFAULT_ADMIN;
      if (!isAdmin && emailLower) {
        const { data: adm } = await sb.from('app_admins').select('email').ilike('email', emailLower).maybeSingle();
        if (adm) isAdmin = true;
      }
      const displayName =
        (user.user_metadata?.full_name as string) ||
        (user.email ? user.email.split('@')[0] : 'Học viên Piano');

      setState({
        loading: false,
        userId: user.id,
        email: user.email || null,
        name: displayName,
        isAdmin,
      });
    }

    sync();
    const { data: sub } = sb.auth.onAuthStateChange(() => { sync(); });
    return () => { sub.subscription.unsubscribe(); };
  }, []);

  return state;
}
