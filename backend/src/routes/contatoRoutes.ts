import { Router } from 'express';
import { ContatoController } from '../controllers/contatoController';
import { authenticateToken, requireClient, requireAdmin } from '../middleware/auth';

const router = Router();

// Rotas para clientes
router.post('/', authenticateToken, requireClient, ContatoController.criar);
router.post('/lote', authenticateToken, requireClient, ContatoController.criarEmLote);
router.get('/meus', authenticateToken, requireClient, ContatoController.listarMeusContatos);
router.put('/:id', authenticateToken, requireClient, ContatoController.atualizar);
router.delete('/:id', authenticateToken, requireClient, ContatoController.deletar);

// Rotas para administradores
router.get('/todos', authenticateToken, requireAdmin, ContatoController.listarTodos);
router.get('/pendentes', authenticateToken, requireAdmin, ContatoController.listarPendentes);

// Rota compartilhada (com verificação de permissão no controller)
router.get('/:id', authenticateToken, ContatoController.buscarPorId);

export default router;
