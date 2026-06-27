import {
  Model,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
  ForeignKey,
} from 'sequelize'
import sequelize from './database.js'

class CashDonation extends Model<InferAttributes<CashDonation>, InferCreationAttributes<CashDonation>> {
  declare idSumbanganTunai: CreationOptional<string>
  declare idSumbangan: ForeignKey<string>
  declare namaPenderma: string
  declare emelPenderma: string
  declare noTelefonPenderma: string | null
  declare gatewayBayaran: string
  declare kaedahBayaran: string
  declare noTransaksiGateway: string | null
  declare urlResit: string | null
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
}

CashDonation.init(
  {
    idSumbanganTunai: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    idSumbangan: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'sumbangan', key: 'idSumbangan' },
    },
    namaPenderma: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    emelPenderma: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    noTelefonPenderma: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    gatewayBayaran: {
      type: DataTypes.STRING(50),
      allowNull: false,
      comment: 'e.g. FPX, Stripe, PayPal',
    },
    kaedahBayaran: {
      type: DataTypes.STRING(50),
      allowNull: false,
      comment: 'e.g. Online Banking, Credit Card, Debit Card',
    },
    noTransaksiGateway: {
      type: DataTypes.STRING(100),
      allowNull: true,
      comment: 'ToyyibPay BillCode returned from createBill',
    },
    urlResit: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  {
    sequelize,
    tableName: 'sumbangan_tunai',
    indexes: [
      { unique: true, fields: ['idSumbangan'], name: 'sumbangan_tunai_id_sumbangan_unique' },
    ],
  }
)

export default CashDonation
