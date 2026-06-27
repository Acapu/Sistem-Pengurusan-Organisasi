import {
  Model,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
  ForeignKey,
} from 'sequelize'
import sequelize from './database.js'

export type JoinRequestStatus = 'MENUNGGU' | 'DILULUSKAN' | 'DITOLAK'

class JoinRequest extends Model<
  InferAttributes<JoinRequest>,
  InferCreationAttributes<JoinRequest>
> {
  declare idPermintaan: CreationOptional<string>
  declare idPengguna: ForeignKey<string>
  declare idOrganisasi: ForeignKey<string>
  declare jawatan: string | null
  declare mesej: string | null
  declare dokumenSokonganUrl: string | null
  declare status: CreationOptional<JoinRequestStatus>
  declare catatanPenolakan: string | null
  declare diproseOleh: ForeignKey<string> | null
  declare tarikhDiminta: CreationOptional<Date>
  declare tarikhDiproses: Date | null
}

JoinRequest.init(
  {
    idPermintaan: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    idPengguna: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    idOrganisasi: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    jawatan: {
      type: DataTypes.STRING(150),
      allowNull: true,
    },
    mesej: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    dokumenSokonganUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('MENUNGGU', 'DILULUSKAN', 'DITOLAK'),
      allowNull: false,
      defaultValue: 'MENUNGGU',
    },
    catatanPenolakan: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    diproseOleh: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    tarikhDiminta: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    tarikhDiproses: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'permintaan_sertai',
    timestamps: false,
  }
)

export default JoinRequest
