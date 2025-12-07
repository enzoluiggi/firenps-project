import { Router } from 'express';
import { AuthController } from '../controllers/authController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// Rotas públicas
router.post('/registrar', AuthController.registrar);
router.post('/login', AuthController.login);

// Rotas protegidas
router.get('/perfil', authenticateToken, AuthController.perfil);

export default router;
