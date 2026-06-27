import {
  Model,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
  ForeignKey,
} from 'sequelize'
import sequelize from './database.js'

export type ReportType = 'KEWANGAN' | 'KEMPEN' | 'SUMBANGAN' | 'ORGANISASI' | 'TAHUNAN'
export type ReportFormat = 'PDF' | 'EXCEL' | 'CSV'

class Report extends Model<InferAttributes<Report>, InferCreationAttributes<Report>> {
  declare idLaporan: CreationOptional<string>
  declare idKempen: ForeignKey<string>
  declare jenisLaporan: ReportType
  declare tarikhMula: Date
  declare tarikhTamat: Date
  declare formatLaporan: ReportFormat
  declare urlLaporan: string | null
  declare tarikhDijana: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
}

Report.init(
  {
    idLaporan: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    idKempen: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'kempen', key: 'idKempen' },
    },
    jenisLaporan: {
      type: DataTypes.ENUM('KEWANGAN', 'KEMPEN', 'SUMBANGAN', 'ORGANISASI', 'TAHUNAN'),
      allowNull: false,
    },
    tarikhMula: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    tarikhTamat: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    formatLaporan: {
      type: DataTypes.ENUM('PDF', 'EXCEL', 'CSV'),
      allowNull: false,
      defaultValue: 'PDF',
    },
    urlLaporan: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    tarikhDijana: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    updatedAt: DataTypes.DATE,
  },
  {
    sequelize,
    tableName: 'laporan',
    createdAt: 'tarikhDijana',
    updatedAt: 'updatedAt',
  }
)

export default Report
