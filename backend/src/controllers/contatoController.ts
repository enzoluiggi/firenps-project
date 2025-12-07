import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { ContatoModel } from '../models/Contato';

export class ContatoController {
  static async criar(req: AuthRequest, res: Response): Promise<void> {
    try {
      const cliente_id = req.user?.userId;
      const { nome, email, telefone } = req.body;

      if (!cliente_id) {
        res.status(401).json({ error: 'Usuário não autenticado' });
        return;
      }

      if (!nome || !email || !telefone) {
        res.status(400).json({ error: 'Nome, email e telefone são obrigatórios' });
        return;
      }

      const contato = await ContatoModel.criar(cliente_id, nome, email, telefone);
      res.status(201).json({ message: 'Contato criado com sucesso', contato });
    } catch (error) {
      console.error('Erro ao criar contato:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  static async criarEmLote(req: AuthRequest, res: Response): Promise<void> {
    try {
      const cliente_id = req.user?.userId;
      const { contatos } = req.body;

      if (!cliente_id) {
        res.status(401).json({ error: 'Usuário não autenticado' });
        return;
      }

      if (!Array.isArray(contatos) || contatos.length === 0) {
        res.status(400).json({ error: 'Lista de contatos inválida' });
        return;
      }

      // Validar cada contato
      for (const contato of contatos) {
        if (!contato.nome || !contato.email || !contato.telefone) {
          res.status(400).json({ error: 'Todos os contatos devem ter nome, email e telefone' });
          return;
        }
      }

      const contatosCriados = await ContatoModel.criarEmLote(cliente_id, contatos);
      res.status(201).json({
        message: `${contatosCriados.length} contatos criados com sucesso`,
        contatos: contatosCriados,
      });
    } catch (error) {
      console.error('Erro ao criar contatos em lote:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  static async listarMeusContatos(req: AuthRequest, res: Response): Promise<void> {
    try {
      const cliente_id = req.user?.userId;

      if (!cliente_id) {
        res.status(401).json({ error: 'Usuário não autenticado' });
        return;
      }

      const contatos = await ContatoModel.listarPorCliente(cliente_id);
      res.json({ contatos });
    } catch (error) {
      console.error('Erro ao listar contatos:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  static async listarTodos(req: AuthRequest, res: Response): Promise<void> {
    try {
      const contatos = await ContatoModel.listarTodos();
      res.json({ contatos });
    } catch (error) {
      console.error('Erro ao listar todos os contatos:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  static async listarPendentes(req: AuthRequest, res: Response): Promise<void> {
    try {
      const contatos = await ContatoModel.listarPendentes();
      res.json({ contatos });
    } catch (error) {
      console.error('Erro ao listar contatos pendentes:', error);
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
      const contato = await ContatoModel.buscarPorId(id);

      if (!contato) {
        res.status(404).json({ error: 'Contato não encontrado' });
        return;
      }

	      // Se for cliente, verificar se o contato pertence a ele
	      if (req.user?.funcao === 'client' && contato.cliente_id !== req.user.userId) {
	        res.status(403).json({ error: 'Acesso negado' });
	        return;
	      }

      res.json({ contato });
    } catch (error) {
      console.error('Erro ao buscar contato:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  static async atualizar(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      if (!id) {
        res.status(400).json({ error: 'ID não fornecido' });
        return;
      }
      const { nome, email, telefone } = req.body;
      const cliente_id = req.user?.userId;

      if (!cliente_id) {
        res.status(401).json({ error: 'Usuário não autenticado' });
        return;
      }

      // Verificar se o contato existe e pertence ao cliente
      const contatoExistente = await ContatoModel.buscarPorId(id);
      if (!contatoExistente) {
        res.status(404).json({ error: 'Contato não encontrado' });
        return;
      }

      if (contatoExistente.cliente_id !== cliente_id) {
        res.status(403).json({ error: 'Acesso negado' });
        return;
      }

      const contato = await ContatoModel.atualizar(id, nome, email, telefone);
      res.json({ message: 'Contato atualizado com sucesso', contato });
    } catch (error) {
      console.error('Erro ao atualizar contato:', error);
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
      const cliente_id = req.user?.userId;

      if (!cliente_id) {
        res.status(401).json({ error: 'Usuário não autenticado' });
        return;
      }

      // Verificar se o contato existe e pertence ao cliente
      const contatoExistente = await ContatoModel.buscarPorId(id);
      if (!contatoExistente) {
        res.status(404).json({ error: 'Contato não encontrado' });
        return;
      }

      if (contatoExistente.cliente_id !== cliente_id) {
        res.status(403).json({ error: 'Acesso negado' });
        return;
      }

      await ContatoModel.deletar(id);
      res.json({ message: 'Contato deletado com sucesso' });
    } catch (error) {
      console.error('Erro ao deletar contato:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }
}
