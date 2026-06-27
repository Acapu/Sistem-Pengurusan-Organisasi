import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Megaphone, Building2, Info, BellOff, ArrowRight } from 'lucide-react';
import { useNotificationStore } from '../store/notificationStore';
import type { Notification } from '../types';

const TYPE_CONFIG: Record<
  Notification['type'],
  { Icon: React.ElementType; color: string; bg: string }
> = {
  DONATION_RECEIVED: { Icon: Heart,      color: 'text-green-600',   bg: 'bg-green-100'   },
  CAMPAIGN_UPDATE:   { Icon: Megaphone,  color: 'text-blue-600',    bg: 'bg-blue-100'    },
  ORG_STATUS:        { Icon: Building2,  color: 'text-orange-600',  bg: 'bg-orange-100'  },
  SYSTEM:            { Icon: Info,       color: 'text-neutral-600', bg: 'bg-neutral-100' },
};

function relativeTime(date: Date): string {
  const diff = Date.now() - new Date(date).getTime();
  const mins  = Math.floor(diff / 60_000);
  const hours = Math.floor(diff / 3_600_000);
  const days  = Math.floor(diff / 86_400_000);
  if (mins  < 1)  return 'Baru sahaja';
  if (mins  < 60) return `${mins} minit lalu`;
  if (hours < 24) return `${hours} jam lalu`;
  if (days  < 7)  return `${days} hari lalu`;
  return new Date(date).toLocaleDateString('ms-MY');
}

interface Props {
  open: boolean;
  onClose: () => void;
}

export const NotificationDropdown = ({ open, onClose }: Props) => {
  const { items, loading, fetch, markRead, markAllRead } = useNotificationStore();
  const navigate = useNavigate();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) fetch();
  }, [open, fetch]);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open, onClose]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open, onClose]);

  const recent = items.slice(0, 5);
  const unread = items.filter(n => !n.read).length;

  const handleItem = async (n: Notification) => {
    if (!n.read) await markRead(n.id);
    onClose();
    if (n.link) navigate(n.link);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: -8, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.96 }}
          transition={{ duration: 0.16, ease: 'easeOut' }}
          className="absolute right-0 top-full mt-2 w-96 bg-white rounded-2xl shadow-xl border border-neutral-200 overflow-hidden z-50"
          role="dialog"
          aria-label="Panel notifikasi"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-100">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-neutral-800 text-sm">Notifikasi</h3>
              {unread > 0 && (
                <span className="text-xs bg-primary-100 text-primary-700 font-semibold px-2 py-0.5 rounded-full">
                  {unread} belum baca
                </span>
              )}
            </div>
            {unread > 0 && (
              <button
                onClick={() => markAllRead()}
                className="text-xs text-primary-600 hover:text-primary-800 font-medium transition-colors"
              >
                Tandai semua dibaca
              </button>
            )}
          </div>

          {/* List */}
          <div className="max-h-80 overflow-y-auto divide-y divide-neutral-50">
            {loading ? (
              <div className="py-8 text-center text-sm text-neutral-400">Memuatkan...</div>
            ) : recent.length === 0 ? (
              <div className="py-12 flex flex-col items-center gap-2 text-neutral-400">
                <BellOff className="w-8 h-8" aria-hidden="true" />
                <p className="text-sm">Tiada notifikasi</p>
              </div>
            ) : (
              recent.map(n => {
                const cfg = TYPE_CONFIG[n.type] ?? TYPE_CONFIG.SYSTEM;
                return (
                  <button
                    key={n.id}
                    onClick={() => handleItem(n)}
                    className={`w-full text-left px-4 py-3 flex items-start gap-3 hover:bg-neutral-50 transition-colors ${!n.read ? 'bg-primary-50/50' : ''}`}
                  >
                    <div className={`w-9 h-9 rounded-xl ${cfg.bg} flex items-center justify-center shrink-0 mt-0.5`}>
                      <cfg.Icon className={`w-4 h-4 ${cfg.color}`} aria-hidden="true" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className={`text-sm font-medium leading-snug ${n.read ? 'text-neutral-700' : 'text-neutral-900'}`}>
                          {n.title}
                        </p>
                        {!n.read && (
                          <span className="w-2 h-2 bg-primary-500 rounded-full shrink-0 mt-1.5" aria-label="Belum dibaca" />
                        )}
                      </div>
                      <p className="text-xs text-neutral-500 mt-0.5 line-clamp-2">{n.message}</p>
                      <p className="text-xs text-neutral-400 mt-1">{relativeTime(n.createdAt)}</p>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Footer */}
          <div className="px-4 py-2.5 border-t border-neutral-100">
            <button
              onClick={() => { navigate('/notifications'); onClose(); }}
              className="w-full flex items-center justify-center gap-1.5 text-sm text-primary-600 hover:text-primary-800 font-medium transition-colors py-1"
            >
              Lihat semua notifikasi
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
