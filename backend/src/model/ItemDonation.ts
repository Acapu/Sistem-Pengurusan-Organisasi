import {
  Model,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
  ForeignKey,
} from 'sequelize'
import sequelize from './database.js'

export type ItemCondition = 'NEW' | 'GOOD' | 'FAIR' | 'USED'

class ItemDonation extends Model<InferAttributes<ItemDonation>, InferCreationAttributes<ItemDonation>> {
  declare idSumbanganBarang: CreationOptional<string>
  declare idSumbangan: ForeignKey<string>
  declare namaPenderma: string
  declare noTelefonPenderma: string | null
  declare emelPenderma: string | null
  declare alamatPenderma: string | null
  declare jenisBarang: string
  declare kuantiti: number
  declare keadaan: ItemCondition
  declare penerangan: string | null
  declare gambar: CreationOptional<string[]>
  declare anggaran: number | null
  declare tarikhAmbil: Date | null
  declare masaAmbil: string | null
  declare noRujukan: string
  declare catatan: string | null
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
}

ItemDonation.init(
  {
    idSumbanganBarang: {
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
    noTelefonPenderma: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    emelPenderma: {
      type: DataTypes.STRING(150),
      allowNull: true,
    },
    alamatPenderma: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    jenisBarang: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    kuantiti: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    keadaan: {
      type: DataTypes.ENUM('NEW', 'GOOD', 'FAIR', 'USED'),
      allowNull: false,
    },
    penerangan: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    gambar: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: [],
    },
    anggaran: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    tarikhAmbil: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    masaAmbil: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    noRujukan: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    catatan: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  {
    sequelize,
    tableName: 'sumbangan_barang',
    indexes: [
      { unique: true, fields: ['idSumbangan'], name: 'sumbangan_barang_id_sumbangan_unique' },
      { unique: true, fields: ['noRujukan'], name: 'sumbangan_barang_no_rujukan_unique' },
    ],
  }
)

export default ItemDonation
