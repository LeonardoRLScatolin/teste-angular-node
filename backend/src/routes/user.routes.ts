import { Router } from 'express';
import { userController } from '../controllers/user.controller';
import { requireRole } from '../middlewares/role.middleware';

const router = Router();

router.get('/', requireRole('admin', 'gerente', 'user'), userController.findAll);
router.get('/pending', requireRole('admin', 'gerente'), userController.findPending);
router.get('/:id', requireRole('admin', 'gerente'), userController.findById);
router.patch('/:id/approve', requireRole('admin', 'gerente'), userController.approve);
router.put('/:id', requireRole('admin', 'gerente'), userController.update);

export default router;
