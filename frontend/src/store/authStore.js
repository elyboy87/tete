import { create } from 'zustand';
import { fetchCurrentUser, loginRequest, logoutRequest, registerRequest } from '../api/authApi';

const TOKEN_KEY = 'valcocafe_token';
const USER_KEY = 'valcocafe_user';

function persistSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

function parseUser(rawValue) {
  try {
    return rawValue ? JSON.parse(rawValue) : null;
  } catch {
    return null;
  }
}

export const useAuthStore = create((set, get) => ({
  token: localStorage.getItem(TOKEN_KEY),
  user: parseUser(localStorage.getItem(USER_KEY)),
  loading: false,
  error: null,

  initialize: async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    const cachedUser = parseUser(localStorage.getItem(USER_KEY));

    if (!token) {
      set({ token: null, user: null, loading: false, error: null });
      return;
    }

    if (cachedUser) {
      set({ token, user: cachedUser, loading: false, error: null });
    } else {
      set({ token, user: null, loading: false, error: null });
    }

    try {
      const user = await fetchCurrentUser();
      localStorage.setItem(USER_KEY, JSON.stringify(user));
      set({ user, error: null });
    } catch {
      clearSession();
      set({ token: null, user: null, error: null });
    }
  },

  register: async (form) => {
    set({ loading: true, error: null });

    try {
      const payload = {
        name: form.name,
        email: form.email,
        phone: form.phone || null,
        password: form.password,
        password_confirmation: form.password_confirmation,
        device_name: 'web',
      };

      const response = await registerRequest(payload);
      persistSession(response.token, response.user);
      set({ token: response.token, user: response.user, loading: false, error: null });
      return { success: true, user: response.user };
    } catch (error) {
      const message =
        error.response?.data?.message ||
        Object.values(error.response?.data?.errors || {}).flat().join(' ') ||
        'Registration failed.';
      set({ loading: false, error: message });
      return { success: false, user: null };
    }
  },

  login: async (form) => {
    set({ loading: true, error: null });

    try {
      const payload = {
        email: form.email,
        password: form.password,
        device_name: 'web',
      };

      const response = await loginRequest(payload);
      persistSession(response.token, response.user);
      set({ token: response.token, user: response.user, loading: false, error: null });
      return { success: true, user: response.user };
    } catch (error) {
      const message =
        error.response?.data?.message ||
        Object.values(error.response?.data?.errors || {}).flat().join(' ') ||
        'Login failed.';
      set({ loading: false, error: message });
      return { success: false, user: null };
    }
  },

  logout: async () => {
    set({ loading: true, error: null });

    try {
      await logoutRequest();
    } catch {
      // Ignore API logout errors; local session is still cleared.
    }

    clearSession();
    set({ token: null, user: null, loading: false, error: null });
  },

  roleSlug: () => get().user?.role?.slug || '',

  isRole: (...roles) => {
    const slug = get().user?.role?.slug;
    return Boolean(slug && roles.includes(slug));
  },
}));
