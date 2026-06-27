import {
  Model,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
} from 'sequelize'
import sequelize from './database.js'

export type OrganizationStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'MORE_INFO_REQUIRED'

class Organization extends Model<InferAttributes<Organization>, InferCreationAttributes<Organization>> {
  declare idOrganisasi: CreationOptional<string>
  declare namaOrganisasi: string
  declare jenis: string | null
  declare noPendaftaran: string
  declare alamat: string
  declare emel: string
  declare noTelefon: string | null
  declare laman: string | null
  declare logo: string | null
  declare visi: string | null
  declare misi: string | null
  declare tahunDitubuhkan: number | null
  declare bilanganAhli: number | null
  declare toyyibPayCategoryCode: string | null
  declare sijilPendaftaranUrl: string | null
  declare dokumenSokongUrl: string | null
  declare status: CreationOptional<OrganizationStatus>
  declare tarikhDaftar: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
}

Organization.init(
  {
    idOrganisasi: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    namaOrganisasi: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    jenis: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    noPendaftaran: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    alamat: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    emel: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    noTelefon: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    laman: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    logo: {
      type: DataTypes.TEXT('medium'),
      allowNull: true,
    },
    visi: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    misi: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    tahunDitubuhkan: {
      type: DataTypes.SMALLINT,
      allowNull: true,
    },
    bilanganAhli: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 0,
    },
    toyyibPayCategoryCode: {
      type: DataTypes.STRING(100),
      allowNull: true,
      comment: 'ToyyibPay category code for this org — bills created under this category pay to the org bank account',
    },
    sijilPendaftaranUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    dokumenSokongUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('PENDING', 'APPROVED', 'REJECTED', 'MORE_INFO_REQUIRED'),
      allowNull: false,
      defaultValue: 'PENDING',
    },
    tarikhDaftar: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    updatedAt: DataTypes.DATE,
  },
  {
    sequelize,
    tableName: 'organisasi',
    createdAt: 'tarikhDaftar',
    updatedAt: 'updatedAt',
    indexes: [
      { unique: true, fields: ['noPendaftaran'], name: 'organisasi_no_pendaftaran_unique' },
      { unique: true, fields: ['emel'], name: 'organisasi_emel_unique' },
    ],
  }
)

export default Organization
