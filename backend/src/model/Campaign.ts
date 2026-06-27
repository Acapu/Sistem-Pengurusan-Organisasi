import {
  Model,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
  ForeignKey,
} from 'sequelize'
import sequelize from './database.js'

export type CampaignStatus = 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'COMPLETED' | 'CANCELLED' | 'MENUNGGU_KELULUSAN' | 'PINDAAN_DIPERLUKAN' | 'DITOLAK'
export type CampaignCategory =
  | 'PENDIDIKAN'
  | 'KESIHATAN'
  | 'BENCANA'
  | 'KECEMASAN'
  | 'INFRASTRUKTUR'
  | 'LATIHAN'
  | 'LAIN_LAIN'

class Campaign extends Model<InferAttributes<Campaign>, InferCreationAttributes<Campaign>> {
  declare idKempen: CreationOptional<string>
  declare idOrganisasi: ForeignKey<string>
  declare idPencipta: ForeignKey<string> | null
  declare tajukKempen: string
  declare deskripsi: string
  declare objektif: CreationOptional<string[]>
  declare kategori: CampaignCategory
  declare jumlahSasaran: number
  declare jumlahSemasa: CreationOptional<number>
  declare terimaSumbangan: CreationOptional<boolean>
  declare jenisSumbanganDiterima: CreationOptional<string[]>
  declare gambarUtama: string | null
  declare galeri: CreationOptional<string[]>
  declare urlVideo: string | null
  declare tarikhMula: Date
  declare tarikhTamat: Date
  declare status: CreationOptional<CampaignStatus>
  declare bilanganPenderma: CreationOptional<number>
  declare catatanPindaan: CreationOptional<string | null>
  declare tarikhCipta: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
}

Campaign.init(
  {
    idKempen: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    idOrganisasi: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'organisasi', key: 'idOrganisasi' },
    },
    idPencipta: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'pengguna', key: 'idPengguna' },
    },
    tajukKempen: {
      type: DataTypes.STRING(300),
      allowNull: false,
    },
    deskripsi: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    objektif: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: [],
    },
    kategori: {
      type: DataTypes.ENUM(
        'PENDIDIKAN',
        'KESIHATAN',
        'BENCANA',
        'KECEMASAN',
        'INFRASTRUKTUR',
        'LATIHAN',
        'LAIN_LAIN'
      ),
      allowNull: false,
    },
    jumlahSasaran: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
    },
    jumlahSemasa: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0,
    },
    terimaSumbangan: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      comment: 'Whether this campaign accepts item donations',
    },
    jenisSumbanganDiterima: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: [],
    },
    gambarUtama: {
      type: DataTypes.TEXT('medium'),
      allowNull: true,
    },
    galeri: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: [],
    },
    urlVideo: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    tarikhMula: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    tarikhTamat: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('DRAFT', 'ACTIVE', 'PAUSED', 'COMPLETED', 'CANCELLED', 'MENUNGGU_KELULUSAN', 'PINDAAN_DIPERLUKAN', 'DITOLAK'),
      allowNull: false,
      defaultValue: 'DRAFT',
    },
    bilanganPenderma: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    catatanPindaan: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    tarikhCipta: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    updatedAt: DataTypes.DATE,
  },
  {
    sequelize,
    tableName: 'kempen',
    createdAt: 'tarikhCipta',
    updatedAt: 'updatedAt',
  }
)

export default Campaign
