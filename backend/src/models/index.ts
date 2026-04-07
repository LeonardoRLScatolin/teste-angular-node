import { sequelize } from '../config/database';
import { User } from './user.model';
import { Activity } from './activity.model';

User.setup(sequelize);
Activity.setup(sequelize);

User.hasMany(Activity, { foreignKey: 'userId' });
Activity.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(User, { as: 'subordinates', foreignKey: 'managerId' });
User.belongsTo(User, { as: 'manager', foreignKey: 'managerId' });

export { sequelize, User, Activity };
