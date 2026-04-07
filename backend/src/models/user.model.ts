import { DataTypes, Model, Sequelize } from 'sequelize';
import { Role, UserStatus } from '../types';

export class User extends Model {
  declare id: string;
  declare name: string;
  declare email: string;
  declare password: string;
  declare phone: string;
  declare street: string;
  declare number: string;
  declare complement: string | null;
  declare city: string;
  declare role: Role;
  declare status: UserStatus;
  declare managerId: string | null;

  static setup(sequelize: Sequelize) {
    User.init(
      {
        id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
        name: { type: DataTypes.STRING, allowNull: false },
        email: { type: DataTypes.STRING, allowNull: false, unique: true },
        password: { type: DataTypes.STRING, allowNull: false },
        phone: { type: DataTypes.STRING, allowNull: false },
        street: { type: DataTypes.STRING, allowNull: false },
        number: { type: DataTypes.STRING, allowNull: false },
        complement: { type: DataTypes.STRING },
        city: { type: DataTypes.STRING, allowNull: false },
        role: { type: DataTypes.STRING, allowNull: false, defaultValue: 'user' },
        status: { type: DataTypes.STRING, allowNull: false, defaultValue: 'pending' },
        managerId: { type: DataTypes.UUID },
      },
      { sequelize, tableName: 'users' },
    );
  }
}
