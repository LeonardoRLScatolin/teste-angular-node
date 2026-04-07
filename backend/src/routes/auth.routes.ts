import { Router } from 'express';
import { authController } from '../controllers/auth.controller';
import { validate } from '../utils/validate';

const router = Router();

router.post(
  '/register',
  validate('name', 'email', 'password', 'phone', 'street', 'number', 'city'),
  authController.register,
);
router.post('/login', validate('email', 'password'), authController.login);

export default router;
