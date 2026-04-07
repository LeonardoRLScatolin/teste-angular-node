import { sequelize, User } from '../../src/models';
import { authService } from '../../src/services/auth.service';

beforeAll(() => sequelize.sync({ force: true }));
afterEach(() => User.destroy({ where: {} }));

const validUser = {
  name: 'John',
  email: 'john@test.com',
  password: 'password123',
  phone: '11999999999',
  street: 'Rua Test',
  number: '100',
  city: 'São Paulo',
};

const activateUser = async (email: string) => {
  await User.update({ status: 'active' }, { where: { email } });
};

describe('AuthService', () => {
  describe('register', () => {
    it('should register a new user without token (pending)', async () => {
      const result = await authService.register(validUser);
      expect(result).not.toHaveProperty('token');
      expect(result.email).toBe(validUser.email);
      expect(result.role).toBe('user');
    });

    it('should throw 409 for duplicate email', async () => {
      await authService.register(validUser);
      await expect(authService.register(validUser)).rejects.toMatchObject({ status: 409 });
    });
  });

  describe('login', () => {
    it('should login with valid credentials when active', async () => {
      await authService.register(validUser);
      await activateUser(validUser.email);
      const result = await authService.login({ email: validUser.email, password: validUser.password });
      expect(result).toHaveProperty('token');
      expect(result.role).toBe('user');
    });

    it('should throw 403 for pending user', async () => {
      await authService.register(validUser);
      await expect(
        authService.login({ email: validUser.email, password: validUser.password }),
      ).rejects.toMatchObject({ status: 403 });
    });

    it('should throw 401 for invalid password', async () => {
      await authService.register(validUser);
      await activateUser(validUser.email);
      await expect(
        authService.login({ email: validUser.email, password: 'wrong' }),
      ).rejects.toMatchObject({ status: 401 });
    });

    it('should throw 401 for non-existent email', async () => {
      await expect(
        authService.login({ email: 'none@test.com', password: 'pass' }),
      ).rejects.toMatchObject({ status: 401 });
    });
  });
});
