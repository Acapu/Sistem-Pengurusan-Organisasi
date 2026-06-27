export type UserRole = 'PUBLIC' | 'ORG_MANAGER' | 'ADMIN' | 'SUPER_ADMIN';

export type OrgRole = 'PENTADBIR' | 'AHLI';

export type JoinRequestStatus = 'MENUNGGU' | 'DILULUSKAN' | 'DITOLAK';

export interface JoinRequest {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone?: string;
  userAvatar?: string;
  organizationId: string;
  jawatan?: string;
  mesej?: string;
  dokumenSokonganUrl?: string;
  status: JoinRequestStatus;
  catatanPenolakan?: string;
  requestedAt: Date;
  processedAt?: Date;
  // populated when the applicant fetches their own application
  orgName?: string;
  orgLogo?: string;
  orgRegistrationNumber?: string;
}

export interface OrgMember {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  jawatan: string;
  orgRole: OrgRole;
  joinedAt: Date;
}

export type OrganizationStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'MORE_INFO_REQUIRED';

export type CampaignStatus = 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'COMPLETED' | 'CANCELLED' | 'MENUNGGU_KELULUSAN' | 'PINDAAN_DIPERLUKAN' | 'DITOLAK';

export type CampaignCategory = 
  | 'PENDIDIKAN'
  | 'KESIHATAN'
  | 'BENCANA'
  | 'KECEMASAN'
  | 'INFRASTRUKTUR'
  | 'LATIHAN'
  | 'LAIN_LAIN';

export type DonationStatus = 'PENDING' | 'IN_PROCESS' | 'COMPLETED' | 'CANCELLED';

export type ItemCondition = 'NEW' | 'GOOD' | 'FAIR' | 'USED';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  avatar?: string;
  organizationId?: string;
  orgRole?: OrgRole;
  createdAt: Date;
}

export interface Organization {
  id: string;
  name: string;
  registrationNumber: string;
  type: string;
  email: string;
  phone: string;
  address: string;
  website?: string;
  logo?: string;
  registrationCertUrl?: string;
  supportDocUrl?: string;
  vision: string;
  mission: string;
  yearEstablished: number;
  memberCount: number;
  status: OrganizationStatus;
  managerId: string;
  createdAt: Date;
  approvedAt?: Date;
}

export interface Campaign {
  id: string;
  title: string;
  description: string;
  objectives: string[];
  category: CampaignCategory;
  organizationId: string;
  organization?: Organization;
  creatorId: string;
  targetAmount: number;
  currentAmount: number;
  acceptItems: boolean;
  acceptedItemTypes?: string[];
  mainImage: string;
  gallery: string[];
  videoUrl?: string;
  startDate: Date;
  endDate: Date;
  status: CampaignStatus;
  donorCount: number;
  creatorName?: string;
  reviewNote?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CashDonation {
  id: string;
  campaignId: string;
  campaign?: Campaign;
  userId?: string;
  user?: User;
  donorName: string;
  donorEmail: string;
  donorPhone: string;
  amount: number;
  paymentMethod: string;
  receiptUrl: string;
  status: DonationStatus;
  createdAt: Date;
}

export interface ItemDonation {
  id: string;
  campaignId: string;
  campaign?: Campaign;
  userId?: string;
  user?: User;
  donorName: string;
  donorPhone: string;
  donorAddress: string;
  itemType: string;
  quantity: number;
  condition: ItemCondition;
  description: string;
  images: string[];
  estimatedValue?: number;
  pickupDate?: Date;
  pickupTime?: string;
  status: DonationStatus;
  notes?: string;
  referenceNumber: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface DashboardStats {
  totalDonations: number;
  campaignsSupported: number;
  itemsDonated: number;
}

export interface OrgDashboardStats {
  activeCampaigns: number;
  totalFundsRaised: number;
  totalDonors: number;
  pendingItems: number;
}

export interface AdminDashboardStats {
  pendingOrganizations: number;
  activeOrganizations: number;
  activeCampaigns: number;
  todayTransactions: number;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  isActive: boolean;
  organizationId?: string;
  createdAt: Date;
}

export interface AdminStats {
  totalUsers: number;
  activeUsers: number;
  pendingOrgs: number;
  activeOrgs: number;
  activeCampaigns: number;
  totalCampaigns: number;
  todayDonations: number;
}

export type AuditTindakan =
  | 'LOGIN' | 'DAFTAR'
  | 'CIPTA' | 'KEMASKINI' | 'PADAM'
  | 'LULUS' | 'TOLAK' | 'MAKLUMAT'
  | 'AKTIF' | 'NYAHAKTIF';

export type AuditModul = 'AUTH' | 'PENGGUNA' | 'ORGANISASI' | 'KEMPEN' | 'SUMBANGAN';

export interface AuditLog {
  id: string;
  userId: string | null;
  namaPengguna: string | null;
  peranan: string | null;
  tindakan: AuditTindakan;
  modul: AuditModul;
  idSumber: string | null;
  perihal: string;
  dataBefore: object | null;
  dataAfter: object | null;
  ipAddress: string | null;
  createdAt: Date;
}

export interface AuditLogListResult {
  data: AuditLog[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'DONATION_RECEIVED' | 'CAMPAIGN_UPDATE' | 'ORG_STATUS' | 'SYSTEM';
  title: string;
  message: string;
  read: boolean;
  link?: string;
  createdAt: Date;
}
