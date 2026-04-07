import { Op } from 'sequelize';
import { Activity, User } from '../models';
import { httpError } from '../utils/error';
import { ActivityDTO, Role } from '../types';

const INCLUDE_USER = [{ model: User, attributes: ['id', 'name'] }];

const userIdsForRole = async (requesterId: string, role: Role): Promise<string[] | null> => {
  if (role === 'admin') return null;
  if (role === 'gerente') {
    const subs = await User.findAll({ where: { managerId: requesterId }, attributes: ['id'] });
    return [requesterId, ...subs.map((s) => s.id)];
  }
  return [requesterId];
};

const findAll = async (requesterId: string, role: Role, filterUserId?: string) => {
  const ids = await userIdsForRole(requesterId, role);
  const where: Record<string, unknown> = ids ? { userId: { [Op.in]: ids } } : {};
  if (filterUserId) where.userId = ids ? { [Op.in]: ids.filter((id) => id === filterUserId) } : filterUserId;
  return Activity.findAll({ where, include: INCLUDE_USER, order: [['createdAt', 'DESC']] });
};

const findById = async (id: string, requesterId: string, role: Role) => {
  const activity = await Activity.findByPk(id, { include: INCLUDE_USER });
  if (!activity) throw httpError(404, 'Activity not found');
  const ids = await userIdsForRole(requesterId, role);
  if (ids && !ids.includes(activity.userId)) throw httpError(403, 'Forbidden');
  return activity;
};

const create = async (requesterId: string, role: Role, data: ActivityDTO & { userId?: string }) => {
  const targetId = data.userId || requesterId;

  if (targetId !== requesterId) {
    const target = await User.findByPk(targetId);
    if (!target || target.role === 'admin') throw httpError(400, 'Cannot assign to this user');
    if (role === 'user') throw httpError(403, 'Forbidden');
    if (role === 'gerente' && target.managerId !== requesterId)
      throw httpError(403, 'Forbidden');
  }

  return Activity.create({ ...data, userId: targetId });
};

const update = async (id: string, requesterId: string, role: Role, data: Partial<ActivityDTO>) => {
  const activity = await findById(id, requesterId, role);
  return activity.update(data);
};

const remove = async (id: string, requesterId: string, role: Role) => {
  const activity = await findById(id, requesterId, role);
  await activity.destroy();
};

const assignableUsers = async (requesterId: string, role: Role) => {
  if (role === 'admin') {
    return User.findAll({
      where: { role: { [Op.ne]: 'admin' }, status: 'active' },
      attributes: ['id', 'name'],
      order: [['name', 'ASC']],
    });
  }
  if (role === 'gerente') {
    return User.findAll({
      where: {
        status: 'active',
        [Op.or]: [{ id: requesterId }, { managerId: requesterId }],
      },
      attributes: ['id', 'name'],
      order: [['name', 'ASC']],
    });
  }
  return User.findAll({
    where: { id: requesterId },
    attributes: ['id', 'name'],
  });
};

export const activityService = { findAll, findById, create, update, remove, assignableUsers };
