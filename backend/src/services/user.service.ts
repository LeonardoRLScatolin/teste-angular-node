import { Op, WhereOptions } from 'sequelize';
import { User } from '../models';
import { httpError } from '../utils/error';
import { Role, ApproveDTO } from '../types';

const SAFE_FIELDS = ['id', 'name', 'email', 'phone', 'street', 'number', 'complement', 'city', 'role', 'status', 'managerId', 'createdAt'] as const;

interface UserFilters {
  name?: string;
  email?: string;
  phone?: string;
  status?: string;
}

const buildWhere = (base: WhereOptions, filters: UserFilters): WhereOptions => {
  const where: WhereOptions = { ...base };
  if (filters.name) Object.assign(where, { name: { [Op.like]: `%${filters.name}%` } });
  if (filters.email) Object.assign(where, { email: { [Op.like]: `%${filters.email}%` } });
  if (filters.phone) Object.assign(where, { phone: { [Op.like]: `%${filters.phone}%` } });
  if (filters.status) Object.assign(where, { status: filters.status });
  return where;
};

const paginate = async (where: WhereOptions, page: number, limit: number) => {
  const { rows, count } = await User.findAndCountAll({
    attributes: [...SAFE_FIELDS],
    where,
    order: [['createdAt', 'DESC']],
    limit,
    offset: (page - 1) * limit,
  });
  return { rows, count };
};

const findAll = async (requesterId: string, role: Role, page = 1, limit = 10, filters: UserFilters = {}) => {
  const base: WhereOptions =
    role === 'admin' ? {} : role === 'gerente' ? { managerId: requesterId } : { id: requesterId };
  return paginate(buildWhere(base, filters), page, limit);
};

const findPending = async (role: Role, page = 1, limit = 10) => {
  if (role !== 'admin' && role !== 'gerente') throw httpError(403, 'Forbidden');
  return paginate({ status: 'pending' }, page, limit);
};

const findById = async (id: string) => {
  const user = await User.findByPk(id, { attributes: [...SAFE_FIELDS] });
  if (!user) throw httpError(404, 'User not found');
  return user;
};

const approve = async (userId: string, approverId: string, approverRole: Role, data: ApproveDTO) => {
  const user = await User.findByPk(userId);
  if (!user) throw httpError(404, 'User not found');
  if (user.status !== 'pending') throw httpError(400, 'User is not pending');

  const update: Record<string, unknown> = { status: 'active' };

  if (approverRole === 'admin') {
    update.role = data.role;
  } else if (approverRole === 'gerente') {
    update.role = 'user';
    update.managerId = approverId;
  } else {
    throw httpError(403, 'Forbidden');
  }

  await user.update(update);
  return user.reload({ attributes: [...SAFE_FIELDS] });
};

const update = async (id: string, data: Partial<{ name: string; phone: string; street: string; number: string; complement: string; city: string }>) => {
  const user = await User.findByPk(id);
  if (!user) throw httpError(404, 'User not found');
  return user.update(data);
};

export const userService = { findAll, findPending, findById, approve, update };
