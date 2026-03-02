import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from '/utils/supabase/info';
import { isMockMode, checkBackendAvailability } from './api';
import { mockUsers } from './mockData';

const supabaseUrl = `https://${projectId}.supabase.co`;
const supabase = createClient(supabaseUrl, publicAnonKey);

export const authService = {
  // Sign in with Google OAuth
  signInWithGoogle: async () => {
    await checkBackendAvailability();

    if (isMockMode()) {
      console.log('[MOCK MODE] Google Sign In');
      const mockCustomerId = 'customer-' + Date.now();
      const mockEmail = `customer${Date.now()}@gmail.com`;
      localStorage.setItem('authToken', 'mock-google-token-' + mockCustomerId);
      localStorage.setItem('userEmail', mockEmail);
      localStorage.setItem('isGoogleAuth', 'true');
      return {
        session: {
          access_token: 'mock-google-token-' + mockCustomerId,
          user: { id: mockCustomerId, email: mockEmail }
        },
        user: { id: mockCustomerId, email: mockEmail }
      };
    }

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        queryParams: {
          access_type: 'offline',
          prompt: 'consent',
        }
      }
    });

    if (error) {
      console.error('Google sign in error:', error);
      throw new Error(error.message);
    }

    return data;
  },

  // Check and sync Google OAuth session — saves token, syncs user to backend
  checkGoogleSession: async (): Promise<{ session: any; isNewSession: boolean } | null> => {
    if (isMockMode()) return null;

    const { data: { session }, error } = await supabase.auth.getSession();

    if (error || !session) return null;

    const alreadySaved = localStorage.getItem('authToken') === session.access_token;

    // Always save/refresh token
    localStorage.setItem('authToken', session.access_token);
    localStorage.setItem('userEmail', session.user.email || '');

    const isGoogle =
      session.user.app_metadata?.provider === 'google' ||
      session.user.app_metadata?.providers?.includes('google');

    if (isGoogle) {
      try {
        const response = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-2a0fd1a9/auth/sync-google-user`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${session.access_token}`,
            },
          }
        );

        if (response.ok) {
          const data = await response.json();
          console.log('Google user synced:', data);
        } else {
          console.warn('Sync returned non-ok status:', response.status);
        }
      } catch (err) {
        // Don't block login if sync fails — /auth/me will auto-create the profile
        console.error('Failed to sync Google user:', err);
      }
    }

    return { session, isNewSession: !alreadySaved };
  },

  // Sign in with email and password
  signIn: async (email: string, password: string) => {
    await checkBackendAvailability();

    if (isMockMode()) {
      console.log('[MOCK MODE] Sign in:', email);
      const user = mockUsers.get(email);
      if (!user) throw new Error('Invalid login credentials');
      localStorage.setItem('authToken', 'mock-token-' + user.id);
      localStorage.setItem('userEmail', email);
      return {
        session: {
          access_token: 'mock-token-' + user.id,
          user: { id: user.id, email: user.email }
        },
        user: { id: user.id, email: user.email }
      };
    }

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      console.error('Sign in error:', error);
      throw new Error(error.message);
    }

    if (data.session?.access_token) {
      localStorage.setItem('authToken', data.session.access_token);
      localStorage.setItem('userEmail', email);
      return data;
    }

    throw new Error('No session token received');
  },

  // Sign out
  signOut: async () => {
    if (isMockMode()) {
      console.log('[MOCK MODE] Sign out');
      localStorage.removeItem('authToken');
      localStorage.removeItem('userEmail');
      localStorage.removeItem('isGoogleAuth');
      return;
    }

    const { error } = await supabase.auth.signOut();
    localStorage.removeItem('authToken');
    localStorage.removeItem('userEmail');

    if (error) {
      console.error('Sign out error:', error);
      throw new Error(error.message);
    }
  },

  // Get current session
  getSession: async () => {
    if (isMockMode()) {
      const email = localStorage.getItem('userEmail');
      const token = localStorage.getItem('authToken');
      if (!email || !token) return null;
      const user = mockUsers.get(email);
      if (!user) return null;
      return { access_token: token, user: { id: user.id, email: user.email } };
    }

    const { data, error } = await supabase.auth.getSession();
    if (error) {
      console.error('Get session error:', error);
      return null;
    }

    if (data.session?.access_token) {
      localStorage.setItem('authToken', data.session.access_token);
      return data.session;
    }

    return null;
  },

  // Get current user
  getUser: async () => {
    if (isMockMode()) {
      const email = localStorage.getItem('userEmail');
      const isGoogleAuth = localStorage.getItem('isGoogleAuth');
      if (!email) return null;
      if (isGoogleAuth === 'true') return { id: 'customer-mock', email, role: 'customer' };
      const user = mockUsers.get(email);
      return user ? { id: user.id, email: user.email } : null;
    }

    const { data, error } = await supabase.auth.getUser();
    if (error) {
      console.error('Get user error:', error);
      return null;
    }

    return data.user;
  },

  // Get current user profile from backend
  getCurrentUser: async () => {
    await checkBackendAvailability();

    if (isMockMode()) {
      const email = localStorage.getItem('userEmail');
      const isGoogleAuth = localStorage.getItem('isGoogleAuth');
      if (!email) return null;
      if (isGoogleAuth === 'true') {
        return { id: 'customer-mock', email, name: email.split('@')[0], role: 'customer', phone: '', address: '' };
      }
      const user = mockUsers.get(email);
      if (!user) return null;
      return { id: user.id, email: user.email, name: user.name, role: user.role, phone: user.phone || '', address: user.address || '' };
    }

    const authToken = localStorage.getItem('authToken');
    if (!authToken) return null;

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-2a0fd1a9/auth/me`,
        {
          headers: { 'Authorization': `Bearer ${authToken}` },
        }
      );

      if (response.ok) {
        const data = await response.json();
        return data.user;
      }

      return null;
    } catch (error) {
      console.error('Failed to get current user:', error);
      return null;
    }
  },

  // Sign up new user
  signUp: async (email: string, password: string, name: string, role: string = 'customer', metadata: any = {}) => {
    await checkBackendAvailability();

    if (isMockMode()) {
      console.log('[MOCK MODE] Sign up:', email, role);
      const newUser = { id: 'user-' + Date.now(), email, name, role, password, ...metadata };
      mockUsers.set(email, newUser);
      return { success: true, user: newUser };
    }

    try {
      if (role === 'customer') {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { name, role: 'customer', ...metadata }
          }
        });

        if (error) throw new Error(error.message);

        // If session exists (email confirm disabled), sync to backend immediately
        if (data.session) {
          localStorage.setItem('authToken', data.session.access_token);
          localStorage.setItem('userEmail', email);

          try {
            await fetch(
              `https://${projectId}.supabase.co/functions/v1/make-server-2a0fd1a9/auth/sync-google-user`,
              {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${data.session.access_token}`,
                },
              }
            );
          } catch (syncErr) {
            console.error('Sync after signup failed:', syncErr);
          }
        }

        return { success: true, user: data.user, session: data.session };
      } else {
        // Admin/delivery via backend
        const response = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-2a0fd1a9/auth/signup`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, name, role }),
          }
        );

        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Signup failed');
        return { success: true, user: data.user };
      }
    } catch (error: any) {
      console.error('Signup error:', error);
      throw new Error(error.message || 'Signup failed');
    }
  },
};