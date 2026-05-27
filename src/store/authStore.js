import { create } from 'zustand';
import { supabase } from '../lib/supabase';

export const useAuthStore = create((set, get) => ({
  session: null,
  user: null,
  profile: null,
  memberships: [],
  activeCustomerId: null,
  loading: true,

  setActiveCustomerId: (customerId) => set({ activeCustomerId: customerId }),

  hydrate: async () => {
    if (!supabase) {
      set({ loading: false });
      return;
    }

    const { data } = await supabase.auth.getSession();
    await get().setSession(data.session);

    supabase.auth.onAuthStateChange((_event, session) => {
      get().setSession(session);
    });
  },

  setSession: async (session) => {
    if (!session) {
      set({ session: null, user: null, profile: null, memberships: [], activeCustomerId: null, loading: false });
      return;
    }

    const user = session.user;
    const [{ data: profile }, { data: memberships }] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', user.id).single(),
      supabase.from('customer_users').select('customer_id, customers(id, company_name)').eq('user_id', user.id),
    ]);

    set({
      session,
      user,
      profile,
      memberships: memberships || [],
      activeCustomerId: memberships?.[0]?.customer_id || null,
      loading: false,
    });
  },

  signIn: async ({ email, password }) => {
    if (!supabase) throw new Error('Supabase is not configured');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  },

  signOut: async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    set({ session: null, user: null, profile: null, memberships: [], activeCustomerId: null });
  },
}));
