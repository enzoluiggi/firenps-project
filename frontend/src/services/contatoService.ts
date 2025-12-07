import api from './api';
import { Contato } from '../types';

export const contatoService = {
  async criar(dados: { nome: string; email: string; telefone: string }) {
    const response = await api.post('/contatos', dados);
    return response.data;
  },

  async criarEmLote(contatos: Array<{ nome: string; email: string; telefone: string }>) {
    const response = await api.post('/contatos/lote', { contatos });
    return response.data;
  },

  async listarMeusContatos(): Promise<{ contatos: Contato[] }> {
    const response = await api.get('/contatos/meus');
    return response.data;
  },

  async listarTodos(): Promise<{ contatos: Contato[] }> {
    const response = await api.get('/contatos/todos');
    return response.data;
  },

  async listarPendentes(): Promise<{ contatos: Contato[] }> {
    const response = await api.get('/contatos/pendentes');
    return response.data;
  },

  async buscarPorId(id: string): Promise<{ contato: Contato }> {
    const response = await api.get(`/contatos/${id}`);
    return response.data;
  },

  async atualizar(id: string, dados: { nome: string; email: string; telefone: string }) {
    const response = await api.put(`/contatos/${id}`, dados);
    return response.data;
  },

  async deletar(id: string) {
    const response = await api.delete(`/contatos/${id}`);
    return response.data;
  },
};
