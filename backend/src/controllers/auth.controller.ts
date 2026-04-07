import { wrap } from '../utils/wrap';
import { authService } from '../services/auth.service';

export const authController = {
  register: wrap(async (req, res) => res.status(201).json(await authService.register(req.body))),
  login: wrap(async (req, res) => res.json(await authService.login(req.body))),
};
