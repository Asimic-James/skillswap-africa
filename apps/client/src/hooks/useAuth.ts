import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { authApi, usersApi } from '../lib/api';
import { queryKeys } from '../lib/queryClient';
import { useAuthStore } from '../store/auth.store';
import { useUIStore } from '../store/ui.store';
import { disconnectSocket } from '../lib/socket';
import type { LoginDto, RegisterDto } from '../types';

export function useAuth() {
  const qc          = useQueryClient();
  const navigate    = useNavigate();
  const { setAuth, logout: storeLogout, updateUser, setActiveRole, activeRole, user, accessToken } = useAuthStore();
  const { success, error } = useUIStore();

  // ── Fetch current user (on mount if token exists) ────────────────────────
  const meQuery = useQuery({
    queryKey: queryKeys.me(),
    queryFn:  () => authApi.me(),
    enabled:  !!accessToken,
    retry:    false,
    staleTime: 15 * 60 * 1000,
  });

  // ── Login ─────────────────────────────────────────────────────────────────
  const loginMutation = useMutation({
    mutationFn: (dto: LoginDto) => authApi.login(dto),
    onSuccess: ({ user: u, accessToken: token }) => {
      setAuth(u, token);
      qc.setQueryData(queryKeys.me(), u);
      success(`Welcome back, ${u.name.split(' ')[0]}! 👋`);
      navigate('/dashboard');
    },
    onError: (err: Error) => {
      error(err.message || 'Login failed. Check your phone and password.');
    },
  });

  // ── Register ──────────────────────────────────────────────────────────────
  const registerMutation = useMutation({
    mutationFn: (dto: RegisterDto) => authApi.register(dto),
    onSuccess: ({ user: u, accessToken: token }) => {
      setAuth(u, token);
      qc.setQueryData(queryKeys.me(), u);
      success(`Welcome to SkillSwap Africa, ${u.name.split(' ')[0]}! 🎉`);
      navigate('/dashboard');
    },
    onError: (err: Error) => {
      error(err.message || 'Registration failed. Please try again.');
    },
  });

  // ── Logout ────────────────────────────────────────────────────────────────
  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Ignore server errors on logout
    } finally {
      disconnectSocket();
      storeLogout();
      qc.clear();
      navigate('/auth');
    }
  };

  // ── Update online status ──────────────────────────────────────────────────
  const setOnlineMutation = useMutation({
    mutationFn: (online: boolean) => usersApi.setOnline(online),
    onSuccess: (_, online) => updateUser({ isOnline: online }),
  });

  return {
    // State
    user,
    accessToken,
    activeRole,
    isLoggedIn:  !!user && !!accessToken,
    isLoading:   meQuery.isLoading,

    // Actions
    login:     loginMutation.mutate,
    register:  registerMutation.mutate,
    logout,
    setActiveRole,
    setOnline: setOnlineMutation.mutate,
    updateUser,

    // Mutation states
    loginPending:    loginMutation.isPending,
    registerPending: registerMutation.isPending,
    loginError:      loginMutation.error,
    registerError:   registerMutation.error,
  };
}