import {
  Model,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
  ForeignKey,
} from 'sequelize'
import sequelize from './database.js'

export type DonationType = 'TUNAI' | 'BARANG'
export type DonationStatus = 'PENDING' | 'IN_PROCESS' | 'COMPLETED' | 'CANCELLED'

class Donation extends Model<InferAttributes<Donation>, InferCreationAttributes<Donation>> {
  declare idSumbangan: CreationOptional<string>
  declare idKempen: ForeignKey<string>
  declare idPengguna: ForeignKey<string> | null
  declare jenisSumbangan: DonationType
  declare jumlah: number | null
  declare status: CreationOptional<DonationStatus>
  declare tarikhSumbang: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
}

Donation.init(
  {
    idSumbangan: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    idKempen: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'kempen', key: 'idKempen' },
    },
    idPengguna: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'pengguna', key: 'idPengguna' },
    },
    jenisSumbangan: {
      type: DataTypes.ENUM('TUNAI', 'BARANG'),
      allowNull: false,
    },
    jumlah: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('PENDING', 'IN_PROCESS', 'COMPLETED', 'CANCELLED'),
      allowNull: false,
      defaultValue: 'PENDING',
    },
    tarikhSumbang: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    updatedAt: DataTypes.DATE,
  },
  {
    sequelize,
    tableName: 'sumbangan',
    createdAt: 'tarikhSumbang',
    updatedAt: 'updatedAt',
  }
)

export default Donation
