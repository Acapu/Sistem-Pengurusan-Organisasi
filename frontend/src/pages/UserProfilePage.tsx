import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Edit2, Save, X, Upload, User, Mail, Phone, Building2, Crown, CalendarDays, Briefcase } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { useAuthStore } from '../store/authStore';
import { users as usersApi, organizations as orgApi } from '../services/api';
import { isValidPhone, normalizePhone } from '../utils/phone';
import { OrgMember } from '../types';
import { toast } from '../store/toastStore';

const containerVariants = {
  hidden:  { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
};
const itemVariants = {
  hidden:  { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};

export const UserProfilePage = () => {
  const { user, updateUser } = useAuthStore();
  const fileRef = useRef<HTMLInputElement>(null);

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(user?.avatar ?? null);
  const [avatarBase64, setAvatarBase64] = useState<string | null>(null);

  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');

  const [orgName, setOrgName] = useState<string | null>(null);
  const [membership, setMembership] = useState<OrgMember | null>(null);
  const [orgLoading, setOrgLoading] = useState(false);

  const orgId = (user as any)?.organizationId;

  useEffect(() => {
    if (!orgId) return;
    setOrgLoading(true);
    Promise.all([orgApi.get(orgId), orgApi.listMembers()])
      .then(([org, members]) => {
        setOrgName(org.name);
        const me = members.find(m => m.id === user?.id) ?? null;
        setMembership(me);
      })
      .catch(() => {})
      .finally(() => setOrgLoading(false));
  }, [orgId, user?.id]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarPreview(URL.createObjectURL(file));
    const reader = new FileReader();
    reader.onload = () => setAvatarBase64(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleCancel = () => {
    setName(user?.name ?? '');
    setEmail(user?.email ?? '');
    setPhone(user?.phone ?? '');
    setAvatarPreview(user?.avatar ?? null);
    setAvatarBase64(null);
    setIsEditing(false);
  };

  const handleSave = async () => {
    if (!user) return;
    const trimmedPhone = phone.trim();
    if (trimmedPhone && !isValidPhone(trimmedPhone)) {
      toast.error('Format nombor telefon tidak sah', 'Gunakan format 01XXXXXXXX atau +601XXXXXXXX');
      return;
    }
    setIsSaving(true);
    try {
      const updated = await usersApi.update(user.id, {
        name: name.trim() || undefined,
        email: email.trim() || undefined,
        phone: trimmedPhone ? normalizePhone(trimmedPhone) : undefined,
        avatar: avatarBase64 ?? undefined,
      });
      updateUser(updated);
      setAvatarBase64(null);
      setIsEditing(false);
      toast.success('Profil dikemaskini');
    } catch (err: any) {
      toast.error('Gagal mengemaskini profil', err?.message);
    } finally {
      setIsSaving(false);
    }
  };

  const initials = (user?.name ?? '?').charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-primary-50/30 to-secondary-50/30">
      <motion.section
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
        className="container-custom pt-12 lg:pt-16 pb-8"
      >
        <h1 className="text-3xl lg:text-4xl font-display font-bold text-neutral-900 mb-2">Profil Saya</h1>
        <p className="text-neutral-500 text-sm">Urus maklumat peribadi dan keahlian organisasi anda.</p>
      </motion.section>

      <div className="container-custom pb-16">
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6 max-w-2xl">

          {/* Personal Information */}
          <motion.div variants={itemVariants}>
            <Card>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-display font-bold text-neutral-900">Maklumat Peribadi</h2>
                {!isEditing ? (
                  <Button variant="outline" size="sm" leftIcon={<Edit2 size={14} />} onClick={() => setIsEditing(true)}>
                    Kemaskini
                  </Button>
                ) : (
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" leftIcon={<X size={14} />} onClick={handleCancel}>
                      Batal
                    </Button>
                    <Button size="sm" leftIcon={<Save size={14} />} isLoading={isSaving} onClick={handleSave}>
                      Simpan
                    </Button>
                  </div>
                )}
              </div>

              {/* Avatar */}
              <div className="flex items-center gap-5 mb-6">
                <div className="relative shrink-0">
                  {avatarPreview ? (
                    <img src={avatarPreview} alt={user?.name} className="w-20 h-20 rounded-2xl object-cover" />
                  ) : (
                    <div className="w-20 h-20 bg-gradient-to-br from-primary-400 to-secondary-500 rounded-2xl flex items-center justify-center">
                      <span className="text-white text-2xl font-bold select-none">{initials}</span>
                    </div>
                  )}
                </div>
                {isEditing && (
                  <div>
                    <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
                    <Button variant="outline" size="sm" leftIcon={<Upload size={14} />} onClick={() => fileRef.current?.click()}>
                      Tukar Gambar
                    </Button>
                    <p className="text-xs text-neutral-400 mt-1.5">JPG, PNG atau WebP. Maksimum 2MB.</p>
                  </div>
                )}
              </div>

              {/* Fields */}
              <div className="space-y-4">
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-1.5">
                    <User size={12} /> Nama Penuh
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
                    />
                  ) : (
                    <p className="text-neutral-800 font-medium">{user?.name || '—'}</p>
                  )}
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-1.5">
                    <Mail size={12} /> Emel
                  </label>
                  {isEditing ? (
                    <input
                      type="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
                    />
                  ) : (
                    <p className="text-neutral-800 font-medium">{user?.email || '—'}</p>
                  )}
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-1.5">
                    <Phone size={12} /> No. Telefon
                  </label>
                  {isEditing ? (
                    <input
                      type="tel"
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      placeholder="Cth: 0123456789"
                      maxLength={15}
                      className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
                    />
                  ) : (
                    <p className="text-neutral-800 font-medium">{user?.phone || '—'}</p>
                  )}
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Organisation Membership */}
          {orgId && (
            <motion.div variants={itemVariants}>
              <Card>
                <h2 className="text-lg font-display font-bold text-neutral-900 mb-6">Keahlian Organisasi</h2>

                {orgLoading ? (
                  <p className="text-sm text-neutral-400">Memuatkan maklumat organisasi...</p>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <label className="flex items-center gap-1.5 text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-1.5">
                        <Building2 size={12} /> Organisasi
                      </label>
                      <Link
                        to="/org/profile"
                        className="text-primary-600 font-medium hover:underline"
                      >
                        {orgName ?? '—'}
                      </Link>
                    </div>

                    <div>
                      <label className="flex items-center gap-1.5 text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-1.5">
                        <Crown size={12} /> Peranan
                      </label>
                      {user?.orgRole === 'PENTADBIR'
                        ? <Badge variant="warning" size="sm">Pentadbir</Badge>
                        : <Badge variant="info" size="sm">Ahli</Badge>
                      }
                    </div>

                    <div>
                      <label className="flex items-center gap-1.5 text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-1.5">
                        <Briefcase size={12} /> Jawatan
                      </label>
                      <p className="text-neutral-800 font-medium">{membership?.jawatan || '—'}</p>
                    </div>

                    <div>
                      <label className="flex items-center gap-1.5 text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-1.5">
                        <CalendarDays size={12} /> Tarikh Menyertai
                      </label>
                      <p className="text-neutral-800 font-medium">
                        {membership?.joinedAt
                          ? membership.joinedAt.toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric' })
                          : '—'}
                      </p>
                    </div>
                  </div>
                )}
              </Card>
            </motion.div>
          )}

        </motion.div>
      </div>
    </div>
  );
};
