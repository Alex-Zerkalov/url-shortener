import { Router } from 'express';
import { register } from './register.js';

export const router = Router();

router.post('/auth/register', register);

router.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});
