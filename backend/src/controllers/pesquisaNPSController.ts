import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { PesquisaNPSModel } from '../models/PesquisaNPS';
import { ContatoModel } from '../models/Contato';

export class PesquisaNPSController {
  static async criar(req: AuthRequest, res: Response): Promise<void> {
    try {
      const analisado_por = req.user?.userId;
      const { contato_id, pontuacao, feedback, regiao, estado } = req.body;

      if (!analisado_por) {
        res.status(401).json({ error: 'Usuário não autenticado' });
        return;
      }

      if (!contato_id || pontuacao === undefined) {
        res.status(400).json({ error: 'Contato e pontuação são obrigatórios' });
        return;
      }

      if (pontuacao < 0 || pontuacao > 10) {
        res.status(400).json({ error: 'Pontuação deve estar entre 0 e 10' });
        return;
      }

      // Buscar contato para obter o cliente_id
      const contato = await ContatoModel.buscarPorId(contato_id);
      if (!contato) {
        res.status(404).json({ error: 'Contato não encontrado' });
        return;
      }

      const pesquisa = await PesquisaNPSModel.criar(
        contato_id,
        contato.cliente_id,
        pontuacao,
        analisado_por,
        feedback,
        regiao,
        estado
      );

      res.status(201).json({ message: 'Pesquisa NPS criada com sucesso', pesquisa });
    } catch (error) {
      console.error('Erro ao criar pesquisa NPS:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  static async listarMinhasPesquisas(req: AuthRequest, res: Response): Promise<void> {
    try {
      const cliente_id = req.user?.userId;

      if (!cliente_id) {
        res.status(401).json({ error: 'Usuário não autenticado' });
        return;
      }

      const pesquisas = await PesquisaNPSModel.listarPorCliente(cliente_id);
      res.json({ pesquisas });
    } catch (error) {
      console.error('Erro ao listar pesquisas:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  static async listarTodas(req: AuthRequest, res: Response): Promise<void> {
    try {
      const pesquisas = await PesquisaNPSModel.listarTodas();
      res.json({ pesquisas });
    } catch (error) {
      console.error('Erro ao listar todas as pesquisas:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  static async obterMetricas(req: AuthRequest, res: Response): Promise<void> {
    try {
      const cliente_id = req.user?.userId;

      if (!cliente_id) {
        res.status(401).json({ error: 'Usuário não autenticado' });
        return;
      }

      const metricas = await PesquisaNPSModel.calcularMetricasPorCliente(cliente_id);
      res.json({ metricas });
    } catch (error) {
      console.error('Erro ao calcular métricas:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  static async obterMetricasPorCliente(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { cliente_id } = req.params;

      if (!cliente_id) {
        res.status(400).json({ error: 'ID do cliente é obrigatório' });
        return;
      }

      const metricas = await PesquisaNPSModel.calcularMetricasPorCliente(cliente_id);
      res.json({ metricas });
    } catch (error) {
      console.error('Erro ao calcular métricas por cliente:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  static async buscarPorId(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      if (!id) {
        res.status(400).json({ error: 'ID não fornecido' });
        return;
      }
      const pesquisa = await PesquisaNPSModel.buscarPorId(id);

      if (!pesquisa) {
        res.status(404).json({ error: 'Pesquisa não encontrada' });
        return;
      }

	      // Se for cliente, verificar se a pesquisa pertence a ele
	      if (req.user?.funcao === 'client' && pesquisa.cliente_id !== req.user.userId) {
	        res.status(403).json({ error: 'Acesso negado' });
	        return;
	      }

      res.json({ pesquisa });
    } catch (error) {
      console.error('Erro ao buscar pesquisa:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  static async deletar(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      if (!id) {
        res.status(400).json({ error: 'ID não fornecido' });
        return;
      }

      const pesquisa = await PesquisaNPSModel.buscarPorId(id);
      if (!pesquisa) {
        res.status(404).json({ error: 'Pesquisa não encontrada' });
        return;
      }

      await PesquisaNPSModel.deletar(id);
      res.json({ message: 'Pesquisa deletada com sucesso' });
    } catch (error) {
      console.error('Erro ao deletar pesquisa:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }
}
