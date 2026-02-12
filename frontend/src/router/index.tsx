import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { ProtectedRoute, AdminRoute, GuestRoute } from './guards';

// Auth pages
import LoginPage from '@/pages/auth/LoginPage';
import SignupPage from '@/pages/auth/SignupPage';
import VerifyOtpPage from '@/pages/auth/VerifyOtpPage';
import ForgotPasswordPage from '@/pages/auth/ForgotPasswordPage';

// User pages
import DashboardPage from '@/pages/user/DashboardPage';
import ProfilePage from '@/pages/user/ProfilePage';
import SessionsPage from '@/pages/user/SessionsPage';
import DevicesPage from '@/pages/user/DevicesPage';
import ChangePasswordPage from '@/pages/user/ChangePasswordPage';

// Admin pages
import AdminUsersPage from '@/pages/admin/AdminUsersPage';
import AdminIpBlacklistPage from '@/pages/admin/AdminIpBlacklistPage';
import AdminRolesPage from '@/pages/admin/AdminRolesPage';

// Audit pages
import AuditLogsPage from '@/pages/audit/AuditLogsPage';
import AuditAnalyticsPage from '@/pages/audit/AuditAnalyticsPage';

export const router = createBrowserRouter([
  // ── Guest Routes (auth pages) ──
  {
    element: <GuestRoute><AuthLayout /></GuestRoute>,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/signup', element: <SignupPage /> },
      { path: '/verify-otp', element: <VerifyOtpPage /> },
      { path: '/forgot-password', element: <ForgotPasswordPage /> },
    ],
  },

  // ── Protected Routes (app pages) ──
  {
    element: <ProtectedRoute><AppLayout /></ProtectedRoute>,
    children: [
      { path: '/dashboard', element: <DashboardPage /> },
      { path: '/profile', element: <ProfilePage /> },
      { path: '/sessions', element: <SessionsPage /> },
      { path: '/devices', element: <DevicesPage /> },
      { path: '/change-password', element: <ChangePasswordPage /> },
    ],
  },

  // ── Admin Routes ──
  {
    element: <AdminRoute><AppLayout /></AdminRoute>,
    children: [
      { path: '/admin/users', element: <AdminUsersPage /> },
      { path: '/admin/ip-blacklist', element: <AdminIpBlacklistPage /> },
      { path: '/admin/roles', element: <AdminRolesPage /> },
      { path: '/audit/logs', element: <AuditLogsPage /> },
      { path: '/audit/analytics', element: <AuditAnalyticsPage /> },
    ],
  },

  // ── Catch-all redirect ──
  { path: '*', element: <GuestRoute><AuthLayout /></GuestRoute>, children: [{ index: true, element: <LoginPage /> }] },
  { path: '/', element: <GuestRoute><AuthLayout /></GuestRoute>, children: [{ index: true, element: <LoginPage /> }] },
]);
