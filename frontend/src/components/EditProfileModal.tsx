import { useState, useRef, useEffect, useId } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Camera, User as UserIcon, Save, Phone, Mail } from 'lucide-react';
import { Button } from './Button';
import { Input } from './Input';
import { useAuthStore } from '../store/authStore';
import { users as usersApi } from '../services/api';
import { isValidPhone, normalizePhone } from '../utils/phone';
import { toast } from '../store/toastStore';

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved?: () => void;
}

// Compress image client-side to base64 (max maxPx × maxPx, jpeg quality)
async function compressImage(file: File, maxPx = 256, quality = 0.78): Promise<string> {
  return new Promise(resolve => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(maxPx / img.width, maxPx / img.height, 1);
      const canvas = document.createElement('canvas');
      canvas.width  = Math.round(img.width  * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.src = url;
  });
}

export const EditProfileModal = ({ isOpen, onClose, onSaved }: EditProfileModalProps) => {
  const user       = useAuthStore(s => s.user);
  const updateUser = useAuthStore(s => s.updateUser);
  const fileRef    = useRef<HTMLInputElement>(null);
  const dialogRef  = useRef<HTMLDivElement>(null);
  const titleId    = useId();

  const [name,     setName]     = useState(user?.name  ?? '');
  const [email,    setEmail]    = useState(user?.email ?? '');
  const [phone,    setPhone]    = useState(user?.phone ?? '');
  const [avatar,   setAvatar]   = useState<string | null>(user?.avatar ?? null);
  const [isSaving, setIsSaving] = useState(false);
  const [error,    setError]    = useState('');

  // Reset form fields each time the modal opens
  const handleOpen = () => {
    setName(user?.name   ?? '');
    setEmail(user?.email ?? '');
    setPhone(user?.phone ?? '');
    setAvatar(user?.avatar ?? null);
    setError('');
  };

  // Focus trap + Escape key
  useEffect(() => {
    if (!isOpen) return;

    const dialog = dialogRef.current;
    if (!dialog) return;

    const focusableSelectors =
      'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

    const focusableEls = () =>
      Array.from(dialog.querySelectorAll<HTMLElement>(focusableSelectors));

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'Tab') {
        const els = focusableEls();
        if (!els.length) return;
        const first = els[0];
        const last  = els[els.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    // Move focus into dialog on open
    const firstFocusable = focusableEls()[0];
    firstFocusable?.focus();

    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatar(await compressImage(file));
  };

  const handleSave = async () => {
    if (!user) return;
    if (!name.trim()) { setError('Nama tidak boleh kosong.'); return; }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError('Format emel tidak sah.'); return; }
    const trimmedPhone = phone.trim();
    if (trimmedPhone && !isValidPhone(trimmedPhone)) { setError('Format nombor telefon tidak sah. Gunakan 01XXXXXXXX atau +601XXXXXXXX.'); return; }
    setError('');
    setIsSaving(true);
    try {
      const updated = await usersApi.update(user.id, {
        name:   name.trim(),
        email:  email.trim(),
        phone:  trimmedPhone ? normalizePhone(trimmedPhone) : undefined,
        avatar: avatar ?? undefined,
      });
      updateUser(updated);
      toast.success('Profil dikemaskini', 'Maklumat profil anda telah berjaya disimpan.');
      onSaved?.();
      onClose();
    } catch {
      toast.error('Gagal menyimpan', 'Ralat berlaku. Sila cuba lagi.');
      setError('Gagal menyimpan. Sila cuba lagi.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AnimatePresence onExitComplete={() => {}}>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          aria-hidden="false"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Card */}
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            onAnimationStart={() => { if (isOpen) handleOpen(); }}
            className="relative bg-white rounded-3xl shadow-2xl w-full max-w-md flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-neutral-100 shrink-0">
              <h2 id={titleId} className="text-xl font-display font-bold text-neutral-900">Kemaskini Profil</h2>
              <button
                onClick={onClose}
                className="p-2 hover:bg-neutral-100 rounded-xl transition-colors"
                aria-label="Tutup"
              >
                <X size={20} className="text-neutral-500" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
              {/* Avatar upload */}
              <div className="flex flex-col items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="relative group w-28 h-28 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-400"
                  aria-label="Tukar gambar profil"
                >
                  <div className="w-28 h-28 rounded-full overflow-hidden bg-gradient-to-br from-primary-400 to-secondary-500 flex items-center justify-center shadow-md">
                    {avatar
                      ? <img src={avatar} alt="Avatar" className="w-full h-full object-cover" />
                      : <span className="text-white font-display font-bold text-4xl select-none">
                          {user?.name.charAt(0)}
                        </span>
                    }
                  </div>
                  <div className="absolute inset-0 rounded-full bg-black/45 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Camera size={22} className="text-white" />
                  </div>
                </button>
                <p className="text-xs text-neutral-500">Klik untuk tukar gambar profil</p>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFile}
                />
              </div>

              {/* Fields */}
              <Input
                label="Nama Penuh"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                leftIcon={<UserIcon size={16} />}
              />
              <Input
                label="Alamat Emel"
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                leftIcon={<Mail size={16} />}
                placeholder="nama@contoh.com"
              />
              <Input
                label="Nombor Telefon"
                type="tel"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                leftIcon={<Phone size={16} />}
                placeholder="Cth: 0123456789"
                helperText="Format: 01XXXXXXXX atau +601XXXXXXXX"
                maxLength={15}
              />
              {error && <p className="text-sm text-red-500">{error}</p>}
            </div>

            {/* Footer */}
            <div className="flex justify-end gap-3 px-6 py-4 border-t border-neutral-100 shrink-0">
              <Button variant="ghost" onClick={onClose}>Batal</Button>
              <Button
                variant="primary"
                onClick={handleSave}
                isLoading={isSaving}
                leftIcon={<Save size={16} />}
              >
                Simpan Perubahan
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
