import 'dotenv/config';
import app from './app';
import { sequelize } from './models';
import { seed } from './config/seed';

const PORT = process.env.PORT || 3000;

sequelize.sync().then(async () => {
  await seed();
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});
