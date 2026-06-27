import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, Megaphone, Building2, Info, BellOff, CheckCheck, ArrowLeft } from 'lucide-react';
import { Button } from '../components/Button';
import { useNotificationStore } from '../store/notificationStore';
import type { Notification } from '../types';

const TYPE_CONFIG: Record<
  Notification['type'],
  { Icon: React.ElementType; color: string; bg: string; label: string }
> = {
  DONATION_RECEIVED: { Icon: Heart,      color: 'text-green-600',   bg: 'bg-green-100',   label: 'Sumbangan'   },
  CAMPAIGN_UPDATE:   { Icon: Megaphone,  color: 'text-blue-600',    bg: 'bg-blue-100',    label: 'Kempen'      },
  ORG_STATUS:        { Icon: Building2,  color: 'text-orange-600',  bg: 'bg-orange-100',  label: 'Organisasi'  },
  SYSTEM:            { Icon: Info,       color: 'text-neutral-600', bg: 'bg-neutral-100', label: 'Sistem'      },
};

function formatDate(date: Date): string {
  return new Date(date).toLocaleDateString('ms-MY', {
    day: 'numeric', month: 'long', year: 'numeric',
  });
}

function formatTime(date: Date): string {
  return new Date(date).toLocaleTimeString('ms-MY', { hour: '2-digit', minute: '2-digit' });
}

function groupByDate(items: Notification[]): [string, Notification[]][] {
  const todayMs     = new Date(new Date().setHours(0, 0, 0, 0)).getTime();
  const yesterdayMs = todayMs - 86_400_000;

  const map = new Map<string, Notification[]>();
  for (const n of items) {
    const dayMs = new Date(new Date(n.createdAt).setHours(0, 0, 0, 0)).getTime();
    const key =
      dayMs === todayMs     ? 'Hari Ini' :
      dayMs === yesterdayMs ? 'Semalam'  :
      formatDate(n.createdAt);
    const arr = map.get(key) ?? [];
    arr.push(n);
    map.set(key, arr);
  }
  return [...map.entries()];
}

function SkeletonItem() {
  return (
    <div className="bg-white rounded-2xl p-4 animate-pulse">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 bg-neutral-200 rounded-xl shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-4 bg-neutral-200 rounded w-2/3" />
          <div className="h-3 bg-neutral-200 rounded w-full" />
          <div className="h-3 bg-neutral-200 rounded w-1/3" />
        </div>
      </div>
    </div>
  );
}

export const NotificationsPage = () => {
  const { items, loading, fetch, markRead, markAllRead } = useNotificationStore();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const navigate = useNavigate();

  useEffect(() => { fetch(); }, [fetch]);

  const filtered = filter === 'unread' ? items.filter(n => !n.read) : items;
  const groups   = groupByDate(filtered);
  const unread   = items.filter(n => !n.read).length;

  const handleItem = async (n: Notification) => {
    if (!n.read) await markRead(n.id);
    if (n.link) navigate(n.link);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-primary-50/30 to-secondary-50/30">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="container-custom py-8 lg:py-12 max-w-2xl"
      >
        {/* Page header */}
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-neutral-100 rounded-xl transition-colors"
            aria-label="Kembali"
          >
            <ArrowLeft className="w-5 h-5 text-neutral-600" aria-hidden="true" />
          </button>
          <div className="flex-1">
            <h1 className="text-2xl font-display font-bold text-neutral-900">Notifikasi</h1>
            {unread > 0 && (
              <p className="text-sm text-neutral-500 mt-0.5">{unread} notifikasi belum dibaca</p>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => markAllRead()}
            disabled={unread === 0}
            className="flex items-center gap-1.5 shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <CheckCheck className="w-4 h-4" aria-hidden="true" />
            Tandai semua dibaca
          </Button>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-1 p-1 bg-neutral-100 rounded-xl mb-6 w-fit">
          {(['all', 'unread'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                filter === f
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-800'
              }`}
              aria-pressed={filter === f}
            >
              {f === 'all'
                ? 'Semua'
                : `Belum Baca${unread > 0 ? ` (${unread})` : ''}`}
            </button>
          ))}
        </div>

        {/* Content */}
        {loading ? (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => <SkeletonItem key={i} />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4 text-neutral-400">
            <BellOff className="w-16 h-16" aria-hidden="true" />
            <div className="text-center">
              <p className="font-medium text-neutral-600">Tiada notifikasi</p>
              <p className="text-sm mt-1">
                {filter === 'unread'
                  ? 'Semua notifikasi telah dibaca.'
                  : 'Anda tiada notifikasi buat masa ini.'}
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {groups.map(([dateLabel, notifs]) => (
              <section key={dateLabel} aria-labelledby={`group-${dateLabel}`}>
                <p
                  id={`group-${dateLabel}`}
                  className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-3 px-1"
                >
                  {dateLabel}
                </p>
                <div className="space-y-2">
                  {notifs.map(n => {
                    const cfg = TYPE_CONFIG[n.type] ?? TYPE_CONFIG.SYSTEM;
                    return (
                      <motion.button
                        key={n.id}
                        layout
                        onClick={() => handleItem(n)}
                        className={`w-full text-left bg-white rounded-2xl p-4 flex items-start gap-3 hover:shadow-md transition-all border ${
                          n.read
                            ? 'border-neutral-100'
                            : 'border-primary-200 bg-primary-50/30'
                        }`}
                      >
                        <div
                          className={`w-10 h-10 rounded-xl ${cfg.bg} flex items-center justify-center shrink-0 mt-0.5`}
                          aria-hidden="true"
                        >
                          <cfg.Icon className={`w-5 h-5 ${cfg.color}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <p className={`text-sm font-semibold leading-snug ${n.read ? 'text-neutral-700' : 'text-neutral-900'}`}>
                              {n.title}
                            </p>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className="text-xs text-neutral-400">{formatTime(n.createdAt)}</span>
                              {!n.read && (
                                <span
                                  className="w-2 h-2 bg-primary-500 rounded-full"
                                  aria-label="Belum dibaca"
                                />
                              )}
                            </div>
                          </div>
                          <p className="text-sm text-neutral-500 mt-1 leading-relaxed">{n.message}</p>
                          <span className={`text-xs font-medium mt-2 inline-block ${cfg.color}`}>
                            {cfg.label}
                          </span>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
};
