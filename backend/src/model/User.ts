import {
  Model,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
  ForeignKey,
} from 'sequelize'
import sequelize from './database.js'

export type UserRole = 'PUBLIC' | 'ORG_MANAGER' | 'ADMIN'
export type OrgRole = 'PENTADBIR' | 'AHLI'

class User extends Model<InferAttributes<User>, InferCreationAttributes<User>> {
  declare idPengguna: CreationOptional<string>
  declare namaLengkap: string
  declare emel: string
  declare kataLaluan: string
  declare noTelefon: string | null
  declare tahapAkses: UserRole
  declare statusAktif: CreationOptional<boolean>

  // PengurusOrganisasi fields
  declare idOrganisasi: ForeignKey<string> | null
  declare jawatan: string | null
  declare perananOrg: OrgRole | null
  declare statusPengesahan: boolean | null
  declare avatar: string | null

  declare tarikhDaftar: CreationOptional<Date>
  declare tarikhKemaskini: CreationOptional<Date>
}

User.init(
  {
    idPengguna: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4
    },
    namaLengkap: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    emel: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    kataLaluan: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    noTelefon: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    tahapAkses: {
      type: DataTypes.ENUM('PUBLIC', 'ORG_MANAGER', 'ADMIN'),
      allowNull: false,
      defaultValue: 'PUBLIC',
    },
    statusAktif: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    idOrganisasi: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    jawatan: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    perananOrg: {
      type: DataTypes.ENUM('PENTADBIR', 'AHLI'),
      allowNull: true,
    },
    statusPengesahan: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
    },
    avatar: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    tarikhDaftar: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    tarikhKemaskini: DataTypes.DATE,
  },
  {
    sequelize,
    tableName: 'pengguna',
    createdAt: 'tarikhDaftar',
    updatedAt: 'tarikhKemaskini',
    indexes: [
      { unique: true, fields: ['emel'], name: 'pengguna_emel_unique' },
    ],
    // defaultScope: {
    //   attributes: { exclude: ['kataLaluan'] },
    // }
  }
)

export default User
