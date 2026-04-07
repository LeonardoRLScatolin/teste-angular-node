import { hash } from 'bcryptjs';
import { User, Activity } from '../models';

const isDev = () => process.env.NODE_ENV !== 'production';

const seedAdmin = async (pw: string) => {
  const exists = await User.findOne({ where: { email: 'admin@admin.com' } });
  if (exists) return exists;

  return User.create({
    name: 'Administrador',
    email: 'admin@admin.com',
    password: pw,
    phone: '0000000000',
    street: 'Rua Central',
    number: '1',
    city: 'São Paulo',
    role: 'admin',
    status: 'active',
  });
};

const seedDevData = async (pw: string) => {
  const { fakerPT_BR: faker } = await import('@faker-js/faker');

  const createUser = (role: string, managerId?: string) =>
    User.create({
      name: faker.person.fullName(),
      email: faker.internet.email().toLowerCase(),
      password: pw,
      phone: faker.phone.number({ style: 'national' }),
      street: faker.location.street(),
      number: String(faker.number.int({ min: 1, max: 9999 })),
      complement: faker.helpers.maybe(() => faker.location.secondaryAddress()) ?? null,
      city: faker.location.city(),
      role,
      status: 'active',
      managerId,
    });

  const createActivity = (userId: string) =>
    Activity.create({
      name: faker.company.catchPhrase(),
      description: faker.lorem.sentence(),
      startDate: faker.date.recent({ days: 30 }),
      endDate: faker.date.soon({ days: 60 }),
      userId,
    });

  const gerentes = await Promise.all(Array.from({ length: 5 }, () => createUser('gerente')));

  for (const gerente of gerentes) {
    const users = await Promise.all(
      Array.from({ length: 10 }, () => createUser('user', gerente.id)),
    );
    await Promise.all(users.flatMap((u) => Array.from({ length: 3 }, () => createActivity(u.id))));
    await Promise.all(Array.from({ length: 2 }, () => createActivity(gerente.id)));
  }
};

export const seed = async () => {
  const pw = await hash('admin123', 10);
  await seedAdmin(pw);
  if (isDev() && (await User.count()) <= 1) await seedDevData(pw);
};
