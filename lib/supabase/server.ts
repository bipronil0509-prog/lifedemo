// lib/supabase/server.ts
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const createClient = () => {
  if (!supabaseUrl || !supabaseAnonKey) {
    // Return a mock object mimicking the Supabase JS client for server
    return {
      auth: {
        getUser: async () => {
          // Check cookies for mock user
          const cookieStore = await cookies();
          const mockUser = cookieStore.get('lifelink_mock_user')?.value;
          return { data: { user: mockUser ? JSON.parse(mockUser) : null }, error: null };
        },
        getSession: async () => ({ data: { session: null }, error: null }),
      },
      from: (table: string) => ({
        select: (columns?: string) => ({
          eq: (col: string, val: any) => ({
            single: async () => ({ data: null, error: new Error('Mock client empty') }),
            maybeSingle: async () => ({ data: null, error: null }),
            order: async () => ({ data: [], error: null })
          }),
          order: () => ({
            limit: async () => ({ data: [], error: null })
          }),
          limit: async () => ({ data: [], error: null })
        }),
        insert: async (data: any) => ({ data: null, error: null }),
        update: () => ({
          eq: async () => ({ data: null, error: null })
        })
      }),
      rpc: async (func: string, params: any) => ({ data: [], error: null })
    } as any;
  }

  const cookieStorePromise = cookies();

  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      async getAll() {
        const cookieStore = await cookieStorePromise;
        return cookieStore.getAll();
      },
      async setAll(cookiesToSet) {
        try {
          const cookieStore = await cookieStorePromise;
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // The `setAll` method was called from a Server Component.
          // This can be ignored if you have middleware refreshing sessions.
        }
      },
    },
  });
};
