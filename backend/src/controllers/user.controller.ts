import { wrap } from '../utils/wrap';
import { userService } from '../services/user.service';

const toInt = (val: unknown, fallback: number) => {
  const n = Number(val);
  return Number.isNaN(n) || n < 1 ? fallback : n;
};

const toStr = (val: unknown): string | undefined => (typeof val === 'string' && val ? val : undefined);

export const userController = {
  findAll: wrap(async (req, res) => {
    const page = toInt(req.query.page, 1);
    const limit = toInt(req.query.limit, 10);
    const filters = {
      name: toStr(req.query.name),
      email: toStr(req.query.email),
      phone: toStr(req.query.phone),
      status: toStr(req.query.status),
    };
    res.json(await userService.findAll(req.userId!, req.userRole!, page, limit, filters));
  }),
  findPending: wrap(async (req, res) => {
    const page = toInt(req.query.page, 1);
    const limit = toInt(req.query.limit, 10);
    res.json(await userService.findPending(req.userRole!, page, limit));
  }),
  findById: wrap(async (req, res) =>
    res.json(await userService.findById(req.params.id as string)),
  ),
  approve: wrap(async (req, res) =>
    res.json(
      await userService.approve(req.params.id as string, req.userId!, req.userRole!, req.body),
    ),
  ),
  update: wrap(async (req, res) =>
    res.json(await userService.update(req.params.id as string, req.body)),
  ),
};
