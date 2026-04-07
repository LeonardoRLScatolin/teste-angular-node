import { DataTypes, Model, Sequelize } from 'sequelize';

export class Activity extends Model {
  declare id: string;
  declare name: string;
  declare description: string;
  declare startDate: Date;
  declare endDate: Date;
  declare userId: string;

  static setup(sequelize: Sequelize) {
    Activity.init(
      {
        id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
        name: { type: DataTypes.STRING, allowNull: false },
        description: { type: DataTypes.TEXT, allowNull: false },
        startDate: { type: DataTypes.DATE, allowNull: false },
        endDate: { type: DataTypes.DATE, allowNull: false },
        userId: { type: DataTypes.UUID, allowNull: false },
      },
      { sequelize, tableName: 'activities' },
    );
  }
}
