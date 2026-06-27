import {
  Model,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
  ForeignKey,
} from 'sequelize'
import sequelize from './database.js'

export type NotificationType = 'DONATION_RECEIVED' | 'CAMPAIGN_UPDATE' | 'ORG_STATUS' | 'SYSTEM'

class Notification extends Model<InferAttributes<Notification>, InferCreationAttributes<Notification>> {
  declare idPemberitahuan: CreationOptional<string>
  declare idPengguna: ForeignKey<string>
  declare jenis: NotificationType
  declare tajuk: string
  declare mesej: string
  declare sudahBaca: CreationOptional<boolean>
  declare pautan: string | null
  declare tarikhCipta: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
}

Notification.init(
  {
    idPemberitahuan: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    idPengguna: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'pengguna', key: 'idPengguna' },
    },
    jenis: {
      type: DataTypes.ENUM('DONATION_RECEIVED', 'CAMPAIGN_UPDATE', 'ORG_STATUS', 'SYSTEM'),
      allowNull: false,
    },
    tajuk: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    mesej: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    sudahBaca: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    pautan: {
      type: DataTypes.STRING(500),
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
    tableName: 'pemberitahuan',
    createdAt: 'tarikhCipta',
    updatedAt: 'updatedAt',
    indexes: [{ fields: ['idPengguna', 'sudahBaca'] }],
  }
)

export default Notification
