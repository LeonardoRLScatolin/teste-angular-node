import { wrap } from '../utils/wrap';
import { activityService } from '../services/activity.service';

export const activityController = {
  findAll: wrap(async (req, res) => {
    const userId = typeof req.query.userId === 'string' ? req.query.userId : undefined;
    res.json(await activityService.findAll(req.userId!, req.userRole!, userId));
  }),
  findById: wrap(async (req, res) =>
    res.json(await activityService.findById(req.params.id as string, req.userId!, req.userRole!)),
  ),
  create: wrap(async (req, res) =>
    res.status(201).json(await activityService.create(req.userId!, req.userRole!, req.body)),
  ),
  update: wrap(async (req, res) =>
    res.json(
      await activityService.update(req.params.id as string, req.userId!, req.userRole!, req.body),
    ),
  ),
  remove: wrap(async (req, res) => {
    await activityService.remove(req.params.id as string, req.userId!, req.userRole!);
    res.status(204).send();
  }),
  assignableUsers: wrap(async (req, res) =>
    res.json(await activityService.assignableUsers(req.userId!, req.userRole!)),
  ),
};
