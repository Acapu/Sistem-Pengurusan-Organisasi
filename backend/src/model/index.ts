import sequelize from './database.js'
import User from './User.js'
import Organization from './Organization.js'
import Campaign from './Campaign.js'
import Donation from './Donation.js'
import CashDonation from './CashDonation.js'
import ItemDonation from './ItemDonation.js'
import Notification from './Notification.js'
import Report from './Report.js'
import AuditLog from './AuditLog.js'
import PasswordResetToken from './PasswordResetToken.js'
import JoinRequest from './JoinRequest.js'

// PengurusOrganisasi belongs to Organisasi
User.belongsTo(Organization, { foreignKey: 'idOrganisasi', as: 'organisasi' })
Organization.hasMany(User, { foreignKey: 'idOrganisasi', as: 'pengurus' })

// Organisasi has many Kempen
Organization.hasMany(Campaign, { foreignKey: 'idOrganisasi', as: 'kempen' })
Campaign.belongsTo(Organization, { foreignKey: 'idOrganisasi', as: 'organisasi' })

// Pengurus (Pengguna) creates many Kempen
User.hasMany(Campaign, { foreignKey: 'idPencipta', as: 'kempenDicipta' })
Campaign.belongsTo(User, { foreignKey: 'idPencipta', as: 'pencipta' })

// Pengguna has many Sumbangan
User.hasMany(Donation, { foreignKey: 'idPengguna', as: 'sumbangan' })
Donation.belongsTo(User, { foreignKey: 'idPengguna', as: 'pengguna' })

// Kempen has many Sumbangan
Campaign.hasMany(Donation, { foreignKey: 'idKempen', as: 'sumbangan' })
Donation.belongsTo(Campaign, { foreignKey: 'idKempen', as: 'kempen' })

// Sumbangan has one SumbanganTunai (joined table)
Donation.hasOne(CashDonation, { foreignKey: 'idSumbangan', as: 'tunai' })
CashDonation.belongsTo(Donation, { foreignKey: 'idSumbangan', as: 'sumbangan' })

// Sumbangan has one SumbanganBarang (joined table)
Donation.hasOne(ItemDonation, { foreignKey: 'idSumbangan', as: 'barang' })
ItemDonation.belongsTo(Donation, { foreignKey: 'idSumbangan', as: 'sumbangan' })

// Pengguna has many Pemberitahuan
User.hasMany(Notification, { foreignKey: 'idPengguna', as: 'pemberitahuan' })
Notification.belongsTo(User, { foreignKey: 'idPengguna', as: 'pengguna' })

// Kempen has many Laporan
Campaign.hasMany(Report, { foreignKey: 'idKempen', as: 'laporan' })
Report.belongsTo(Campaign, { foreignKey: 'idKempen', as: 'kempen' })

// JoinRequest associations
JoinRequest.belongsTo(User, { foreignKey: 'idPengguna', as: 'pemohon' })
JoinRequest.belongsTo(Organization, { foreignKey: 'idOrganisasi', as: 'organisasi' })
JoinRequest.belongsTo(User, { foreignKey: 'diproseOleh', as: 'pemproses' })
Organization.hasMany(JoinRequest, { foreignKey: 'idOrganisasi', as: 'permintaanSertai' })
User.hasMany(JoinRequest, { foreignKey: 'idPengguna', as: 'permintaanSertai' })

export {
  sequelize,
  User,
  Organization,
  Campaign,
  Donation,
  CashDonation,
  ItemDonation,
  Notification,
  Report,
  AuditLog,
  PasswordResetToken,
  JoinRequest,
}
