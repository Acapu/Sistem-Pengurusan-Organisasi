import {
  Model,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
} from 'sequelize'
import sequelize from './database.js'

export type AuditTindakan =
  | 'LOGIN' | 'DAFTAR'
  | 'CIPTA' | 'KEMASKINI' | 'PADAM'
  | 'LULUS' | 'TOLAK' | 'MAKLUMAT'
  | 'AKTIF' | 'NYAHAKTIF' | 'RESET_KATA_LALUAN'

export type AuditModul = 'AUTH' | 'PENGGUNA' | 'ORGANISASI' | 'KEMPEN' | 'SUMBANGAN'

class AuditLog extends Model<InferAttributes<AuditLog>, InferCreationAttributes<AuditLog>> {
  declare idLog: CreationOptional<string>
  declare idPengguna: string | null
  declare namaPengguna: string | null
  declare peranan: string | null
  declare tindakan: AuditTindakan
  declare modul: AuditModul
  declare idSumber: string | null
  declare perihal: string
  declare dataBefore: object | null
  declare dataAfter: object | null
  declare ipAddress: string | null
  declare tarikhCipta: CreationOptional<Date>
}

AuditLog.init(
  {
    idLog: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    idPengguna: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    namaPengguna: {
      type: DataTypes.STRING(150),
      allowNull: true,
    },
    peranan: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    tindakan: {
      type: DataTypes.ENUM(
        'LOGIN', 'DAFTAR',
        'CIPTA', 'KEMASKINI', 'PADAM',
        'LULUS', 'TOLAK', 'MAKLUMAT',
        'AKTIF', 'NYAHAKTIF'
      ),
      allowNull: false,
    },
    modul: {
      type: DataTypes.ENUM('AUTH', 'PENGGUNA', 'ORGANISASI', 'KEMPEN', 'SUMBANGAN'),
      allowNull: false,
    },
    idSumber: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    perihal: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    dataBefore: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    dataAfter: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    ipAddress: {
      type: DataTypes.STRING(45),
      allowNull: true,
    },
    tarikhCipta: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    tableName: 'log_audit',
    timestamps: false,
    indexes: [
      { fields: ['idPengguna'] },
      { fields: ['modul'] },
      { fields: ['tindakan'] },
      { fields: ['tarikhCipta'] },
    ],
  }
)

export default AuditLog
