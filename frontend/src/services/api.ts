import type { User, Campaign, Organization, CashDonation, DashboardStats, OrgDashboardStats, Notification, AdminUser, AdminStats, AuditLog, AuditLogListResult, JoinRequest, OrgMember } from '../types';

const TOKEN_KEY = 'spoku_token';

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY),
  set: (t: string, remember = false) => {
    if (remember) {
      localStorage.setItem(TOKEN_KEY, t);
    } else {
      sessionStorage.setItem(TOKEN_KEY, t);
    }
  },
  clear: () => {
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
  },
};

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const isFormData = body instanceof FormData;
  const headers: Record<string, string> = isFormData ? {} : { 'Content-Type': 'application/json' };
  const token = tokenStorage.get();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`/api${path}`, {
    method,
    headers,
    body: body !== undefined ? (isFormData ? body as FormData : JSON.stringify(body)) : undefined,
  });

  const json = await res.json();
  if (!json.success) throw new Error(json.error || 'Ralat pelayan');
  return json.data as T;
}

const get   = <T>(path: string)                => request<T>('GET', path);
const post  = <T>(path: string, body: unknown) => request<T>('POST', path, body);
const put   = <T>(path: string, body: unknown) => request<T>('PUT', path, body);
const patch = <T>(path: string, body: unknown) => request<T>('PATCH', path, body);
const del   = <T>(path: string)                => request<T>('DELETE', path);

// ── Normalizers (backend Malay fields → frontend English types) ──────────────

function normalizeUser(u: any): User {
  return {
    id: u.idPengguna,
    name: u.namaLengkap,
    email: u.emel,
    role: u.tahapAkses,
    phone: u.noTelefon ?? undefined,
    avatar: u.avatar ?? undefined,
    createdAt: new Date(u.tarikhDaftar ?? u.createdAt),
    organizationId: u.idOrganisasi ?? undefined,
    orgRole: u.perananOrg ?? undefined,
  };
}

function normalizeOrg(o: any): Organization {
  return {
    id: o.idOrganisasi,
    name: o.namaOrganisasi,
    registrationNumber: o.noPendaftaran ?? '',
    type: o.jenis ?? '',
    email: o.emel ?? '',
    phone: o.noTelefon ?? '',
    address: o.alamat ?? '',
    website: o.laman ?? undefined,
    logo: o.logo ?? undefined,
    registrationCertUrl: o.sijilPendaftaranUrl ?? undefined,
    supportDocUrl:       o.dokumenSokongUrl    ?? undefined,
    vision: o.visi ?? '',
    mission: o.misi ?? '',
    yearEstablished: o.tahunDitubuhkan ?? 0,
    memberCount: o.bilanganAhli ?? 0,
    status: o.status,
    managerId: '',
    createdAt: new Date(o.tarikhDaftar ?? o.createdAt ?? Date.now()),
  };
}

function normalizeCampaign(c: any): Campaign {
  return {
    id: c.idKempen,
    title: c.tajukKempen,
    description: c.deskripsi ?? '',
    objectives: c.objektif ?? [],
    category: c.kategori,
    organizationId: c.idOrganisasi,
    organization: c.organisasi ? normalizeOrg(c.organisasi) : undefined,
    creatorId: c.idPencipta,
    targetAmount: Number(c.jumlahSasaran),
    currentAmount: Number(c.jumlahSemasa),
    acceptItems: c.terimaSumbangan ?? false,
    acceptedItemTypes: c.jenisSumbanganDiterima ?? [],
    mainImage: c.gambarUtama ?? '',
    gallery: c.galeri ?? [],
    videoUrl: c.urlVideo ?? undefined,
    startDate: new Date(c.tarikhMula),
    endDate: new Date(c.tarikhTamat),
    status: c.status,
    donorCount: c.bilanganPenderma ?? 0,
    creatorName: c.pencipta?.namaLengkap ?? undefined,
    reviewNote: c.catatanPindaan ?? undefined,
    createdAt: new Date(c.tarikhCipta),
    updatedAt: new Date(c.updatedAt),
  };
}

function normalizeCashDonation(d: any): CashDonation {
  const campaign = d.kempen
    ? {
        id: d.idKempen,
        title: d.kempen.tajukKempen ?? '',
        mainImage: d.kempen.gambarUtama ?? '',
        targetAmount: Number(d.kempen.jumlahSasaran ?? 0),
        currentAmount: Number(d.kempen.jumlahSemasa ?? 0),
        donorCount: d.kempen.bilanganPenderma ?? 0,
        category: d.kempen.kategori ?? 'LAIN_LAIN',
        description: '',
        objectives: [],
        organizationId: d.idKempen,
        creatorId: '',
        acceptItems: false,
        acceptedItemTypes: [],
        gallery: [],
        startDate: new Date(),
        endDate: new Date(),
        status: 'ACTIVE' as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    : undefined;

  return {
    id: d.idSumbangan,
    campaignId: d.idKempen,
    userId: d.idPengguna ?? undefined,
    donorName: d.tunai?.namaPenderma ?? '',
    donorEmail: d.tunai?.emelPenderma ?? '',
    donorPhone: d.tunai?.noTelefonPenderma ?? '',
    amount: Number(d.jumlah ?? 0),
    paymentMethod: d.tunai?.kaedahBayaran ?? '',
    receiptUrl: d.tunai?.urlResit ?? '',
    status: d.status,
    createdAt: new Date(d.tarikhSumbang),
    campaign,
  };
}

// ── Auth ─────────────────────────────────────────────────────────────────────

export interface LoginResult { token: string; user: User & { organizationId?: string } }
export interface RegisterData {
  name: string; email: string; password: string;
  role: 'PUBLIC' | 'ORG_MANAGER';
  phone?: string;
  orgName?: string; orgRegistrationNumber?: string; orgType?: string;
  orgVision?: string; orgMission?: string;
  orgMemberCount?: number; orgYearEstablished?: number;
}

export const auth = {
  login: async (email: string, password: string): Promise<LoginResult> => {
    const data = await post<any>('/auth/login', { email, password });
    return { token: data.token, user: normalizeUser(data.user) };
  },
  register: async (d: RegisterData): Promise<LoginResult> => {
    const data = await post<any>('/auth/register', d);
    return { token: data.token, user: normalizeUser(data.user) };
  },
  me: async (): Promise<User & { organizationId?: string }> => {
    const data = await get<any>('/auth/me');
    return normalizeUser(data);
  },
  logout: () => post<void>('/auth/logout', {}),
  forgotPassword: (email: string) => post<void>('/auth/forgot-password', { email }),
  resetPassword: (token: string, newPassword: string) =>
    post<void>('/auth/reset-password', { token, newPassword }),
};

// ── Campaigns ────────────────────────────────────────────────────────────────

export interface CampaignListParams {
  search?: string; category?: string; organizationId?: string;
  status?: string; targetMin?: number; targetMax?: number;
  sortBy?: string; page?: number; limit?: number;
}
export interface CampaignListResult {
  data: Campaign[]; total: number; page: number; limit: number; totalPages: number;
}

export const campaigns = {
  list: async (params: CampaignListParams = {}): Promise<CampaignListResult> => {
    const q = new URLSearchParams();
    if (params.search)         q.set('search', params.search);
    if (params.category)       q.set('category', params.category);
    if (params.organizationId) q.set('organizationId', params.organizationId);
    if (params.status)         q.set('status', params.status);
    if (params.targetMin != null) q.set('targetMin', String(params.targetMin));
    if (params.targetMax != null) q.set('targetMax', String(params.targetMax));
    if (params.sortBy)         q.set('sortBy', params.sortBy);
    if (params.page)           q.set('page', String(params.page));
    if (params.limit)          q.set('limit', String(params.limit));

    const data = await get<any>(`/campaigns?${q}`);
    return {
      data: data.data.map(normalizeCampaign),
      total: data.total,
      page: data.page,
      limit: data.limit,
      totalPages: data.totalPages,
    };
  },
  get: async (id: string): Promise<Campaign> => {
    const data = await get<any>(`/campaigns/${id}`);
    return normalizeCampaign(data);
  },
  getDonations: async (id: string): Promise<CashDonation[]> => {
    const data = await get<any>(`/campaigns/${id}/donations`);
    const list = Array.isArray(data) ? data : (data?.data ?? []);
    return list.map(normalizeCashDonation);
  },
  donateCash: (id: string, body: object) => post<any>(`/campaigns/${id}/donate/cash`, body),
  donateItems: (id: string, body: object) => post<any>(`/campaigns/${id}/donate/items`, body),
  create: async (body: object): Promise<Campaign> => {
    const data = await post<any>('/campaigns', body);
    return normalizeCampaign(data);
  },
  update: async (id: string, body: object): Promise<Campaign> => {
    const data = await put<any>(`/campaigns/${id}`, body);
    return normalizeCampaign(data);
  },
  mine: async (): Promise<Campaign[]> => {
    const data = await get<any>('/campaigns/mine');
    const list = Array.isArray(data) ? data : (data?.data ?? []);
    return list.map(normalizeCampaign);
  },
  orgCampaigns: async (): Promise<Campaign[]> => {
    const data = await get<any>('/campaigns/org');
    const list = Array.isArray(data) ? data : (data?.data ?? []);
    return list.map(normalizeCampaign);
  },
  approveCampaign: (id: string) =>
    patch<any>(`/campaigns/${id}/approve`, {}),
  returnForAmendment: (id: string, note?: string) =>
    patch<any>(`/campaigns/${id}/return`, { note }),
  rejectCampaign: (id: string, note?: string) =>
    patch<any>(`/campaigns/${id}/reject`, { note }),
};

// ── Organizations ─────────────────────────────────────────────────────────────

export const organizations = {
  list: async (): Promise<Organization[]> => {
    const data = await get<any>('/organizations');
    const list = Array.isArray(data) ? data : (data?.data ?? []);
    return list.map(normalizeOrg);
  },
  get: async (id: string): Promise<Organization> => {
    const data = await get<any>(`/organizations/${id}`);
    return normalizeOrg(data);
  },
  getMyProfile: async (): Promise<Organization & { toyyibPayCategoryCode: string | null }> => {
    const data = await get<any>('/organizations/my/profile');
    return { ...normalizeOrg(data), toyyibPayCategoryCode: data.toyyibPayCategoryCode ?? null };
  },
  create: (body: FormData | object) => post<any>('/organizations', body),
  update: async (id: string, body: object): Promise<Organization> => {
    const data = await put<any>(`/organizations/${id}`, body);
    return normalizeOrg(data);
  },
  updateDocuments: (orgId: string, fd: FormData) =>
    request<{ sijilPendaftaranUrl: string | null; dokumenSokongUrl: string | null }>(
      'PATCH', `/organizations/${orgId}/documents`, fd
    ),
  resubmit: (orgId: string) => post<any>(`/organizations/${orgId}/resubmit`, {}),
  getCampaigns: async (id: string): Promise<Campaign[]> => {
    const data = await get<any>(`/organizations/${id}/campaigns`);
    const list = Array.isArray(data) ? data : (data?.data ?? []);
    return list.map(normalizeCampaign);
  },
  submitJoinRequest: (orgId: string, fd: FormData) =>
    request<any>('POST', `/organizations/${orgId}/join-request`, fd),
  getMyApplication: async (): Promise<JoinRequest | null> => {
    const data = await get<any>('/organizations/my/application')
    if (!data) return null
    return {
      id: data.idPermintaan,
      userId: data.idPengguna,
      userName: '',
      userEmail: '',
      organizationId: data.idOrganisasi,
      mesej: data.mesej ?? undefined,
      dokumenSokonganUrl: data.dokumenSokonganUrl ?? undefined,
      status: data.status,
      catatanPenolakan: data.catatanPenolakan ?? undefined,
      requestedAt: new Date(data.tarikhDiminta),
      processedAt: data.tarikhDiproses ? new Date(data.tarikhDiproses) : undefined,
      orgName: data.organisasi?.namaOrganisasi ?? undefined,
      orgLogo: data.organisasi?.logo ?? undefined,
      orgRegistrationNumber: data.organisasi?.noPendaftaran ?? undefined,
    }
  },
  cancelMyApplication: () => del<void>('/organizations/my/application'),
  listJoinRequests: async (): Promise<JoinRequest[]> => {
    const data = await get<any>('/organizations/my/join-requests');
    const list = Array.isArray(data) ? data : (data?.data ?? []);
    return list.map((r: any): JoinRequest => ({
      id: r.idPermintaan,
      userId: r.idPengguna,
      userName: r.pemohon?.namaLengkap ?? '',
      userEmail: r.pemohon?.emel ?? '',
      userPhone: r.pemohon?.noTelefon ?? undefined,
      userAvatar: r.pemohon?.avatar ?? undefined,
      organizationId: r.idOrganisasi,
      jawatan: r.jawatan ?? undefined,
      mesej: r.mesej ?? undefined,
      dokumenSokonganUrl: r.dokumenSokonganUrl ?? undefined,
      status: r.status,
      catatanPenolakan: r.catatanPenolakan ?? undefined,
      requestedAt: new Date(r.tarikhDiminta),
      processedAt: r.tarikhDiproses ? new Date(r.tarikhDiproses) : undefined,
    }));
  },
  approveJoinRequest: (requestId: string) =>
    patch<any>(`/organizations/join-requests/${requestId}/approve`, {}),
  rejectJoinRequest: (requestId: string, catatanPenolakan?: string) =>
    patch<any>(`/organizations/join-requests/${requestId}/reject`, { catatanPenolakan }),
  listMembers: async (): Promise<OrgMember[]> => {
    const data = await get<any>('/organizations/my/members');
    const list = Array.isArray(data) ? data : (data?.data ?? []);
    return list.map((m: any): OrgMember => ({
      id: m.idPengguna,
      name: m.namaLengkap,
      email: m.emel,
      phone: m.noTelefon ?? undefined,
      avatar: m.avatar ?? undefined,
      jawatan: m.jawatan ?? '',
      orgRole: m.perananOrg,
      joinedAt: new Date(m.tarikhDaftar),
    }));
  },
  removeMember: (userId: string) => del<any>(`/organizations/my/members/${userId}`),
  orgItemDonations: async (status?: string): Promise<any[]> => {
    const url = status ? `/organizations/my/item-donations?status=${status}` : '/organizations/my/item-donations'
    const data = await get<any>(url)
    return Array.isArray(data) ? data : (data?.data ?? [])
  },
  updateItemDonationStatus: (id: string, body: { status: string; catatan?: string }) =>
    patch<any>(`/organizations/my/item-donations/${id}`, body),
};

// ── Dashboard ─────────────────────────────────────────────────────────────────

export const dashboard = {
  stats: () => get<DashboardStats | OrgDashboardStats>('/dashboard/stats'),
  trend: async (year?: number): Promise<{ month: string; tunai: number; bilangan: number }[]> => {
    const url = year ? `/dashboard/monthly-trend?year=${year}` : '/dashboard/monthly-trend';
    const data = await get<any>(url);
    return Array.isArray(data) ? data : (data?.data ?? []);
  },
  activity: async (): Promise<any[]> => {
    const data = await get<any>('/dashboard/activity');
    return Array.isArray(data) ? data : (data?.data ?? []);
  },
  recommendedCampaigns: async (): Promise<Campaign[]> => {
    const data = await get<any>('/dashboard/recommended-campaigns');
    const list = Array.isArray(data) ? data : (data?.data ?? []);
    return list.map(normalizeCampaign);
  },
};

// ── Users ─────────────────────────────────────────────────────────────────────

export const users = {
  get: async (id: string): Promise<User> => {
    const data = await get<any>(`/users/${id}`);
    return normalizeUser(data);
  },
  update: async (id: string, body: { name?: string; email?: string; phone?: string; avatar?: string }): Promise<User> => {
    const data = await put<any>(`/users/${id}`, body);
    return normalizeUser(data);
  },
  myDonations: async (): Promise<CashDonation[]> => {
    const data = await get<any>('/users/my-donations');
    const list = Array.isArray(data) ? data : (data?.data ?? []);
    return list.map(normalizeCashDonation);
  },
  notifications: async (): Promise<Notification[]> => {
    const data = await get<any>('/users/notifications');
    const list = Array.isArray(data) ? data : (data?.data ?? []);
    return list.map((n: any) => ({
      id: n.idPemberitahuan,
      userId: n.idPengguna,
      type: n.jenis,
      title: n.tajuk,
      message: n.mesej,
      read: n.sudahBaca,
      link: n.pautan ?? undefined,
      createdAt: new Date(n.tarikhCipta),
    }));
  },
  markNotificationRead: (id: string) => put<any>(`/users/notifications/${id}/read`, {}),
  markAllNotificationsRead: () => put<void>('/users/notifications/read-all', {}),
};

// ── Admin ─────────────────────────────────────────────────────────────────────

function normalizeAdminUser(u: any): AdminUser {
  return {
    id: u.idPengguna,
    name: u.namaLengkap,
    email: u.emel,
    role: u.tahapAkses,
    phone: u.noTelefon ?? undefined,
    isActive: u.statusAktif,
    organizationId: u.idOrganisasi ?? undefined,
    createdAt: new Date(u.tarikhDaftar),
  };
}

export interface AdminUserListResult {
  data: AdminUser[]; total: number; page: number; limit: number; totalPages: number;
}

export const admin = {
  stats: () => get<AdminStats>('/admin/stats'),

  listUsers: async (params: { search?: string; role?: string; status?: string; page?: number } = {}): Promise<AdminUserListResult> => {
    const q = new URLSearchParams();
    if (params.search) q.set('search', params.search);
    if (params.role)   q.set('role', params.role);
    if (params.status) q.set('status', params.status);
    if (params.page)   q.set('page', String(params.page));
    const data = await get<any>(`/admin/users?${q}`);
    return {
      data: data.data.map(normalizeAdminUser),
      total: data.total,
      page: data.page,
      limit: data.limit,
      totalPages: data.totalPages,
    };
  },

  updateUserStatus: (id: string, isActive: boolean) =>
    put<any>(`/admin/users/${id}/status`, { statusAktif: isActive }),

  deleteUser: (id: string) => del<any>(`/admin/users/${id}`),

  listOrganizations: async (params: { status?: string; search?: string } = {}): Promise<Organization[]> => {
    const q = new URLSearchParams();
    if (params.status) q.set('status', params.status);
    if (params.search) q.set('search', params.search);
    const data = await get<any[]>(`/admin/organizations?${q}`);
    return data.map(normalizeOrg);
  },

  verifyOrganization: (id: string, status: string, reason?: string) =>
    put<any>(`/admin/organizations/${id}/verify`, { status, reason }),

  listAuditLogs: async (params: {
    search?: string; modul?: string; tindakan?: string;
    dateFrom?: string; dateTo?: string; page?: number; limit?: number;
  } = {}): Promise<AuditLogListResult> => {
    const q = new URLSearchParams();
    if (params.search)   q.set('search',   params.search);
    if (params.modul)    q.set('modul',    params.modul);
    if (params.tindakan) q.set('tindakan', params.tindakan);
    if (params.dateFrom) q.set('dateFrom', params.dateFrom);
    if (params.dateTo)   q.set('dateTo',   params.dateTo);
    if (params.page)     q.set('page',     String(params.page));
    if (params.limit)    q.set('limit',    String(params.limit));
    const data = await get<any>(`/admin/audit-logs?${q}`);
    return {
      data: data.data.map((l: any): AuditLog => ({
        id: l.idLog,
        userId: l.idPengguna ?? null,
        namaPengguna: l.namaPengguna ?? null,
        peranan: l.peranan ?? null,
        tindakan: l.tindakan,
        modul: l.modul,
        idSumber: l.idSumber ?? null,
        perihal: l.perihal,
        dataBefore: l.dataBefore ?? null,
        dataAfter: l.dataAfter ?? null,
        ipAddress: l.ipAddress ?? null,
        createdAt: new Date(l.tarikhCipta),
      })),
      total: data.total,
      page: data.page,
      limit: data.limit,
      totalPages: data.totalPages,
    };
  },
};

export const payments = {
  getStatus: (billCode: string) => get<any>(`/payments/status/${billCode}`),
};

// ── Chat ──────────────────────────────────────────────────────────────────────

export interface ChatMessagePayload {
  role: 'user' | 'assistant';
  content: string;
}

export const chat = {
  sendMessage: (messages: ChatMessagePayload[]): Promise<{ reply: string }> =>
    post<{ reply: string }>('/chat/message', { messages }),
};
