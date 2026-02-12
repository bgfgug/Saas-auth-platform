import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HomeIcon,
  UserCircleIcon,
  ShieldCheckIcon,
  ClipboardDocumentListIcon,
  DevicePhoneMobileIcon,
  KeyIcon,
  UsersIcon,
  GlobeAltIcon,
  UserGroupIcon,
  ChartBarIcon,
  ArrowRightOnRectangleIcon,
  Bars3Icon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { cn } from '@/lib/cn';
import { useAuthStore } from '@/store/auth.store';
import { useUiStore } from '@/store/ui.store';
import { useLogout } from '@/hooks/useAuth';

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
}

const userNav: NavItem[] = [
  { label: 'Dashboard', path: '/dashboard', icon: <HomeIcon className="h-5 w-5" /> },
  { label: 'Profile', path: '/profile', icon: <UserCircleIcon className="h-5 w-5" /> },
  { label: 'Sessions', path: '/sessions', icon: <ShieldCheckIcon className="h-5 w-5" /> },
  { label: 'Devices', path: '/devices', icon: <DevicePhoneMobileIcon className="h-5 w-5" /> },
  { label: 'Change Password', path: '/change-password', icon: <KeyIcon className="h-5 w-5" /> },
];

const adminNav: NavItem[] = [
  { label: 'Users', path: '/admin/users', icon: <UsersIcon className="h-5 w-5" /> },
  { label: 'IP Blacklist', path: '/admin/ip-blacklist', icon: <GlobeAltIcon className="h-5 w-5" /> },
  { label: 'Roles', path: '/admin/roles', icon: <UserGroupIcon className="h-5 w-5" /> },
  { label: 'Audit Logs', path: '/audit/logs', icon: <ClipboardDocumentListIcon className="h-5 w-5" /> },
  { label: 'Analytics', path: '/audit/analytics', icon: <ChartBarIcon className="h-5 w-5" /> },
];

function SidebarLink({ item }: { item: NavItem }) {
  return (
    <NavLink
      to={item.path}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
          isActive
            ? 'bg-primary-600/15 text-primary-400 shadow-sm'
            : 'text-surface-400 hover:text-surface-200 hover:bg-surface-800/60',
        )
      }
    >
      {item.icon}
      <span>{item.label}</span>
    </NavLink>
  );
}

export function Sidebar() {
  const { sidebarOpen, toggleSidebar } = useUiStore();
  const user = useAuthStore((s) => s.user);
  const logoutMutation = useLogout();
  const navigate = useNavigate();
  const isAdmin = user?.roles?.some((r) => ['ADMIN', 'SUPER_ADMIN'].includes(r));

  const handleLogout = () => {
    logoutMutation.mutate(undefined, { onSuccess: () => navigate('/login') });
  };

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={toggleSidebar}
        className="md:hidden fixed top-4 left-4 z-50 p-2 rounded-xl bg-surface-800 text-surface-300 hover:text-surface-100"
      >
        {sidebarOpen ? <XMarkIcon className="h-5 w-5" /> : <Bars3Icon className="h-5 w-5" />}
      </button>

      {/* Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={toggleSidebar}
            className="md:hidden fixed inset-0 z-30 bg-black/50 backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ x: sidebarOpen ? 0 : -280 }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className={cn(
          'fixed md:sticky top-0 left-0 z-40 h-screen w-[260px] shrink-0',
          'bg-surface-900/80 backdrop-blur-xl border-r border-surface-800',
          'flex flex-col',
        )}
      >
        {/* Logo */}
        <div className="p-6 pb-4">
          <h1 className="text-xl font-bold bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent">
            SaaSAuth
          </h1>
          <p className="text-xs text-surface-500 mt-1">Security Dashboard</p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 space-y-1">
          <p className="text-xs font-semibold text-surface-500 uppercase tracking-wider px-3 mb-2">
            Account
          </p>
          {userNav.map((item) => (
            <SidebarLink key={item.path} item={item} />
          ))}

          {isAdmin && (
            <>
              <div className="my-4 border-t border-surface-800" />
              <p className="text-xs font-semibold text-surface-500 uppercase tracking-wider px-3 mb-2">
                Administration
              </p>
              {adminNav.map((item) => (
                <SidebarLink key={item.path} item={item} />
              ))}
            </>
          )}
        </nav>

        {/* User Section */}
        <div className="p-4 border-t border-surface-800">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-9 w-9 rounded-full bg-primary-600/20 flex items-center justify-center text-primary-400 text-sm font-bold">
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-surface-200 truncate">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-xs text-surface-500 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            disabled={logoutMutation.isPending}
            className="flex items-center gap-2 w-full px-3 py-2 rounded-xl text-sm text-surface-400 hover:text-danger-400 hover:bg-danger-500/10 transition-all duration-200"
          >
            <ArrowRightOnRectangleIcon className="h-4.5 w-4.5" />
            {logoutMutation.isPending ? 'Logging out...' : 'Sign out'}
          </button>
        </div>
      </motion.aside>
    </>
  );
}
