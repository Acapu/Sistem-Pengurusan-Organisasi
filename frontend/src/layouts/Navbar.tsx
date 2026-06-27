import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Bell } from 'lucide-react';
import { NotificationDropdown } from '../components/NotificationDropdown';
import { useNotificationStore } from '../store/notificationStore';

function UserAvatar({ user }: { user: { name: string; avatar?: string } | null }) {
  if (!user) return null;
  return user.avatar
    ? <img src={user.avatar} alt={user.name} className="w-9 h-9 rounded-xl object-cover" />
    : (
      <div className="w-9 h-9 bg-gradient-to-br from-primary-400 to-secondary-500 rounded-xl flex items-center justify-center">
        <span className="text-white font-bold text-sm select-none">{user.name.charAt(0).toUpperCase()}</span>
      </div>
    );
}
import { Button } from '../components/Button';
import { useAuthStore } from '../store/authStore';

export const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showNotif, setShowNotif] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { isAuthenticated, user, logout } = useAuthStore();
  const { unreadCount, fetch: fetchNotifications } = useNotificationStore();

  useEffect(() => {
    if (isAuthenticated) fetchNotifications();
  }, [isAuthenticated, fetchNotifications]);
  const dashboardHref =
    user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN' ? '/admin/dashboard' :
    user?.role === 'ORG_MANAGER' ? '/org/dashboard' : '/dashboard';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isAdmin     = isAuthenticated && (user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN');
  const isOrgManager = isAuthenticated && user?.role === 'ORG_MANAGER';
  const avatarHref = isOrgManager ? '/profile' : dashboardHref;

  const menuItems: { label: string; href: string }[] = isAdmin ? [
    { label: 'Utama',           href: '/admin/dashboard' },
    { label: 'Pengguna',    href: '/admin/users' },
    { label: 'Organisasi', href: '/admin/organizations' },
    { label: 'Tetapan',  href: '/admin/settings' },
    { label: 'Log Audit',       href: '/admin/audit' },
  ] : isOrgManager ? [
    { label: 'Utama',      href: '/org/dashboard' },
    { label: 'Kempen',     href: '/org/campaigns' },
    { label: 'Organisasi', href: '/org/profile' },
  ] : [
    { label: 'Kempen',     href: '/campaigns' },
    { label: 'Organisasi', href: '/organizations' },
    { label: 'Tentang',    href: '/about' },
  ];

  return (
    <nav
      className="sticky top-0 z-50 bg-primary-50/90 backdrop-blur-md border-b border-primary-100/60 shadow-sm"
      aria-label="Navigasi utama"
    >
      <div className="container-custom">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group" aria-label="SPOKU — Halaman utama">
            <img
              src="/logo/spoku-open-circle-256x256.webp"
              alt=""
              aria-hidden="true"
              className="w-12 h-12 transform group-hover:scale-110 transition-transform"
            />
            <div>
              <span className="text-2xl font-display font-bold text-gradient">SPOKU</span>
              <p className="text-xs text-neutral-600 -mt-1">Bantu. Sumbang. Berikan.</p>
            </div>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden lg:flex items-center gap-8" role="list">
            {menuItems.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                role="listitem"
                className={`font-medium transition-colors pb-1 ${
                  pathname === item.href
                    ? 'text-primary-600 border-b-2 border-primary-500'
                    : 'text-neutral-700 hover:text-primary-600 border-b-2 border-transparent'
                }`}
                aria-current={pathname === item.href ? 'page' : undefined}
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* Desktop Actions */}
          <div className="hidden lg:flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <div className="relative">
                  <button
                    onClick={() => setShowNotif(v => !v)}
                    className="relative p-2 hover:bg-neutral-100 rounded-xl transition-colors"
                    aria-label="Notifikasi"
                    aria-expanded={showNotif}
                    aria-haspopup="dialog"
                  >
                    <Bell className="w-5 h-5 text-neutral-600" aria-hidden="true" />
                    {unreadCount > 0 && (
                      <span
                        className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"
                        aria-label={`${unreadCount} notifikasi belum dibaca`}
                      />
                    )}
                  </button>
                  <NotificationDropdown open={showNotif} onClose={() => setShowNotif(false)} />
                </div>
                <div className="flex items-center gap-3 pl-4 border-l border-neutral-200">
                  <Link to={avatarHref} className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                    <UserAvatar user={user} />
                    <span className="text-sm font-medium text-neutral-700">{user?.name}</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="text-sm text-neutral-600 hover:text-red-600 transition-colors"
                  >
                    Log Keluar
                  </button>
                </div>
              </>
            ) : (
              <>
                <Button variant="ghost" onClick={() => (window.location.href = '/login')}>
                  Log Masuk
                </Button>
                <Button onClick={() => (window.location.href = '/register')}>
                  Daftar Sekarang
                </Button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="lg:hidden p-2 hover:bg-neutral-100 rounded-xl transition-colors"
            aria-label={isOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
          >
            {isOpen
              ? <X className="w-6 h-6" aria-hidden="true" />
              : <Menu className="w-6 h-6" aria-hidden="true" />}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              id="mobile-menu"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden border-t border-neutral-200"
            >
              <div className="py-4 space-y-2" role="list">
                {menuItems.map((item) => (
                  <Link
                    key={item.href}
                    to={item.href}
                    role="listitem"
                    className={`block px-4 py-3 rounded-xl transition-colors ${pathname === item.href ? 'bg-primary-50 text-primary-700 font-medium' : 'hover:bg-neutral-100'}`}
                    aria-current={pathname === item.href ? 'page' : undefined}
                    onClick={() => setIsOpen(false)}
                  >
                    {item.label}
                  </Link>
                ))}
                <div className="border-t border-neutral-200 pt-4 mt-4 space-y-2">
                  {isAuthenticated ? (
                    <>
                      <Link
                        to={dashboardHref}
                        className="block px-4 py-3 hover:bg-neutral-100 rounded-xl transition-colors"
                        onClick={() => setIsOpen(false)}
                      >
                        Dashboard
                      </Link>
                      <button
                        onClick={() => {
                          setIsOpen(false);
                          handleLogout();
                        }}
                        className="block w-full text-left px-4 py-3 hover:bg-red-50 text-red-600 rounded-xl transition-colors"
                      >
                        Log Keluar
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        to="/login"
                        className="block px-4 py-3 hover:bg-neutral-100 rounded-xl transition-colors"
                        onClick={() => setIsOpen(false)}
                      >
                        Log Masuk
                      </Link>
                      <Link
                        to="/register"
                        className="block px-4 py-3 bg-primary-500 text-white rounded-xl transition-colors"
                        onClick={() => setIsOpen(false)}
                      >
                        Daftar Sekarang
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  );
};
