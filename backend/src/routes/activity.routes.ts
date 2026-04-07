import { Router } from 'express';
import { activityController } from '../controllers/activity.controller';
import { requireRole } from '../middlewares/role.middleware';
import { validate } from '../utils/validate';

const router = Router();

router.get('/assignable-users', requireRole('admin', 'gerente', 'user'), activityController.assignableUsers);
router.get('/', requireRole('admin', 'gerente', 'user'), activityController.findAll);
router.get('/:id', requireRole('admin', 'gerente', 'user'), activityController.findById);
router.post('/', requireRole('admin', 'gerente', 'user'), validate('name', 'description', 'startDate', 'endDate'), activityController.create);
router.put('/:id', requireRole('admin', 'gerente', 'user'), activityController.update);
router.delete('/:id', requireRole('admin', 'gerente', 'user'), activityController.remove);

export default router;
