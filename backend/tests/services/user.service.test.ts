import { sequelize, User } from '../../src/models';
import { userService } from '../../src/services/user.service';
import { hash } from 'bcryptjs';

const createUser = async (overrides: Partial<Record<string, unknown>> = {}) =>
  User.create({
    name: 'Test',
    email: `test-${Date.now()}@test.com`,
    password: await hash('pass', 10),
    phone: '11999999999',
    street: 'Rua Test',
    number: '1',
    city: 'SP',
    role: 'user',
    status: 'pending',
    ...overrides,
  });

beforeAll(() => sequelize.sync({ force: true }));
afterEach(() => User.destroy({ where: {} }));

describe('UserService', () => {
  describe('findAll', () => {
    it('admin sees all users (paginated)', async () => {
      const admin = await createUser({ role: 'admin', status: 'active', email: 'admin@t.com' });
      await createUser({ email: 'u1@t.com', status: 'active' });
      await createUser({ email: 'u2@t.com', status: 'active' });
      const result = await userService.findAll(admin.id, 'admin', 1, 10);
      expect(result.count).toBeGreaterThanOrEqual(3);
      expect(result.rows.length).toBeGreaterThanOrEqual(3);
    });

    it('gerente sees only subordinates', async () => {
      const gerente = await createUser({ role: 'gerente', status: 'active', email: 'g@t.com' });
      await createUser({ email: 'sub@t.com', managerId: gerente.id, status: 'active' });
      await createUser({ email: 'other@t.com', status: 'active' });
      const result = await userService.findAll(gerente.id, 'gerente', 1, 10);
      expect(result.rows).toHaveLength(1);
      expect(result.rows[0].email).toBe('sub@t.com');
    });

    it('user sees only themselves', async () => {
      const user = await createUser({ email: 'me@t.com', status: 'active' });
      await createUser({ email: 'nope@t.com', status: 'active' });
      const result = await userService.findAll(user.id, 'user', 1, 10);
      expect(result.rows).toHaveLength(1);
      expect(result.rows[0].id).toBe(user.id);
    });

    it('respects pagination limit', async () => {
      const admin = await createUser({ role: 'admin', status: 'active', email: 'admpg@t.com' });
      for (let i = 0; i < 5; i++) await createUser({ email: `pg${i}@t.com`, status: 'active' });
      const result = await userService.findAll(admin.id, 'admin', 1, 3);
      expect(result.rows).toHaveLength(3);
      expect(result.count).toBe(6);
    });
  });

  describe('findPending', () => {
    it('returns paginated pending users for admin', async () => {
      await createUser({ email: 'p1@t.com', status: 'pending' });
      await createUser({ email: 'a1@t.com', status: 'active' });
      const result = await userService.findPending('admin', 1, 10);
      expect(result.rows).toHaveLength(1);
      expect(result.count).toBe(1);
    });

    it('throws 403 for regular user', async () => {
      await expect(userService.findPending('user')).rejects.toMatchObject({ status: 403 });
    });
  });

  describe('approve', () => {
    it('admin approves and sets role', async () => {
      const admin = await createUser({ role: 'admin', status: 'active', email: 'adm@t.com' });
      const pending = await createUser({ email: 'pend@t.com' });
      const result = await userService.approve(pending.id, admin.id, 'admin', { role: 'gerente' });
      expect(result.status).toBe('active');
      expect(result.role).toBe('gerente');
    });

    it('gerente approves and links user', async () => {
      const gerente = await createUser({ role: 'gerente', status: 'active', email: 'ger@t.com' });
      const pending = await createUser({ email: 'pend2@t.com' });
      const result = await userService.approve(pending.id, gerente.id, 'gerente', { role: 'user' });
      expect(result.status).toBe('active');
      expect(result.managerId).toBe(gerente.id);
    });

    it('throws 400 for already active user', async () => {
      const admin = await createUser({ role: 'admin', status: 'active', email: 'adm2@t.com' });
      const active = await createUser({ email: 'act@t.com', status: 'active' });
      await expect(
        userService.approve(active.id, admin.id, 'admin', { role: 'user' }),
      ).rejects.toMatchObject({ status: 400 });
    });
  });

  describe('update', () => {
    it('updates user data', async () => {
      const user = await createUser({ email: 'upd@t.com' });
      const updated = await userService.update(user.id, { name: 'Updated Name' });
      expect(updated.name).toBe('Updated Name');
    });

    it('throws 404 for non-existent user', async () => {
      await expect(userService.update('fake-id', { name: 'X' })).rejects.toMatchObject({
        status: 404,
      });
    });
  });
});
