import { Router } from 'express';
import { PesquisaNPSController } from '../controllers/pesquisaNPSController';
import { authenticateToken, requireClient, requireAdmin } from '../middleware/auth';

const router = Router();

// Rotas para administradores
router.post('/', authenticateToken, requireAdmin, PesquisaNPSController.criar);
router.get('/todas', authenticateToken, requireAdmin, PesquisaNPSController.listarTodas);
router.get('/metricas/:cliente_id', authenticateToken, requireAdmin, PesquisaNPSController.obterMetricasPorCliente);
router.delete('/:id', authenticateToken, requireAdmin, PesquisaNPSController.deletar);

// Rotas para clientes
router.get('/minhas', authenticateToken, requireClient, PesquisaNPSController.listarMinhasPesquisas);
router.get('/metricas', authenticateToken, requireClient, PesquisaNPSController.obterMetricas);

// Rota compartilhada (com verificação de permissão no controller)
router.get('/:id', authenticateToken, PesquisaNPSController.buscarPorId);

export default router;
