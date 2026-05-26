// lib/supabase/client.ts
import { createBrowserClient } from '@supabase/ssr';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const createClient = () => {
  if (!supabaseUrl || !supabaseAnonKey) {
    console.warn("Supabase credentials missing! Running in MOCK mode.");
    
    // Return a mock object mimicking the Supabase JS client for frontend
    return {
      auth: {
        getSession: async () => ({ data: { session: null }, error: null }),
        getUser: async () => {
          if (typeof window !== 'undefined') {
            const user = localStorage.getItem('lifelink_user');
            return { data: { user: user ? JSON.parse(user) : null }, error: null };
          }
          return { data: { user: null }, error: null };
        },
        signOut: async () => {
          if (typeof window !== 'undefined') {
            localStorage.removeItem('lifelink_user');
            localStorage.removeItem('lifelink_session');
          }
          return { error: null };
        }
      },
      from: (table: string) => ({
        select: () => ({
          eq: () => ({
            single: async () => ({ data: null, error: new Error('Mock client empty') })
          })
        }),
        insert: async () => ({ data: null, error: null })
      })
    } as any;
  }

  return createBrowserClient(supabaseUrl, supabaseAnonKey);
};
