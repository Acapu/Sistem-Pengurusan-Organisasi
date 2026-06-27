export type UserRole = 'PUBLIC' | 'ORG_MANAGER' | 'ADMIN' | 'SUPER_ADMIN'
export type OrganizationStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'MORE_INFO_REQUIRED'
export type CampaignStatus = 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED'
export type CampaignCategory = 'PENDIDIKAN' | 'KESIHATAN' | 'BENCANA' | 'KECEMASAN' | 'INFRASTRUKTUR' | 'LATIHAN' | 'LAIN_LAIN'
export type DonationStatus = 'PENDING' | 'IN_PROCESS' | 'COMPLETED' | 'CANCELLED'
export type ItemCondition = 'NEW' | 'GOOD' | 'FAIR' | 'USED'

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  phone?: string
  address?: string
  avatar?: string
  createdAt: Date
}

export interface UserWithPassword extends User {
  password: string
}

export interface Organization {
  id: string
  name: string
  registrationNumber: string
  type: string
  email: string
  phone: string
  address: string
  website?: string
  logo?: string
  vision: string
  mission: string
  yearEstablished: number
  memberCount: number
  status: OrganizationStatus
  managerId: string
  createdAt: Date
  approvedAt?: Date
}

export interface Campaign {
  id: string
  title: string
  description: string
  objectives: string[]
  category: CampaignCategory
  organizationId: string
  organization?: Organization
  targetAmount: number
  currentAmount: number
  acceptItems: boolean
  acceptedItemTypes?: string[]
  mainImage: string
  gallery: string[]
  videoUrl?: string
  startDate: Date
  endDate: Date
  status: CampaignStatus
  donorCount: number
  createdAt: Date
  updatedAt: Date
}

export interface CampaignUpdate {
  id: string
  campaignId: string
  title: string
  content: string
  createdAt: Date
}

export interface CashDonation {
  id: string
  campaignId: string
  campaign?: Campaign
  userId?: string
  user?: User
  donorName: string
  donorEmail: string
  donorPhone: string
  amount: number
  paymentMethod: string
  receiptUrl: string
  status: DonationStatus
  createdAt: Date
}

export interface ItemDonation {
  id: string
  campaignId: string
  campaign?: Campaign
  userId?: string
  user?: User
  donorName: string
  donorPhone: string
  donorAddress: string
  itemType: string
  quantity: number
  condition: ItemCondition
  description: string
  images: string[]
  estimatedValue?: number
  pickupDate?: Date
  pickupTime?: string
  status: DonationStatus
  notes?: string
  referenceNumber: string
  createdAt: Date
  updatedAt: Date
}

export interface Notification {
  id: string
  userId: string
  type: 'DONATION_RECEIVED' | 'CAMPAIGN_UPDATE' | 'ORG_STATUS' | 'SYSTEM'
  title: string
  message: string
  read: boolean
  link?: string
  createdAt: Date
}

export interface JwtPayload {
  userId: string
  role: UserRole
}

export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  message?: string
  error?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}
