import {
  Model,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
  ForeignKey,
} from 'sequelize'
import sequelize from './database.js'

class PasswordResetToken extends Model<
  InferAttributes<PasswordResetToken>,
  InferCreationAttributes<PasswordResetToken>
> {
  declare id: CreationOptional<string>
  declare idPengguna: ForeignKey<string>
  declare tokenHash: string
  declare tamatTempoh: Date
  declare digunakanPada: CreationOptional<Date | null>
  declare tarikhCipta: CreationOptional<Date>
}

PasswordResetToken.init(
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    idPengguna: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    tokenHash: {
      type: DataTypes.STRING(64),
      allowNull: false,
    },
    tamatTempoh: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    digunakanPada: {
      type: DataTypes.DATE,
      allowNull: true,
      defaultValue: null,
    },
    tarikhCipta: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    tableName: 'token_reset_kata_laluan',
    timestamps: false,
    indexes: [
      { unique: true, fields: ['tokenHash'], name: 'token_reset_token_hash_unique' },
    ],
  }
)

export default PasswordResetToken
