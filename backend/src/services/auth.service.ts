import { hash, compare } from 'bcryptjs';
import { User } from '../models';
import { generateToken } from '../utils/token';
import { httpError } from '../utils/error';
import { RegisterDTO, LoginDTO } from '../types';

const userResponse = (user: User) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
});

const register = async (data: RegisterDTO) => {
  if (await User.findOne({ where: { email: data.email } }))
    throw httpError(409, 'Email already registered');

  const user = await User.create({
    ...data,
    password: await hash(data.password, 10),
    role: 'user',
    status: 'pending',
  });

  return userResponse(user);
};

const login = async ({ email, password }: LoginDTO) => {
  const user = await User.findOne({ where: { email } });
  if (!user || !(await compare(password, user.password))) throw httpError(401, 'Invalid credentials');
  if (user.status === 'pending') throw httpError(403, 'Account pending approval');

  return { ...userResponse(user), token: generateToken(user.id) };
};

export const authService = { register, login };
