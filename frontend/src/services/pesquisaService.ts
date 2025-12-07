import api from './api';
import { PesquisaNPS, NPSMetrics } from '../types';

export const pesquisaService = {
  async criar(dados: {
    contato_id: string;
    pontuacao: number;
    feedback?: string;
    regiao?: string;
    estado?: string;
  }) {
    const response = await api.post('/pesquisas', dados);
    return response.data;
  },

  async listarMinhasPesquisas(): Promise<{ pesquisas: PesquisaNPS[] }> {
    const response = await api.get('/pesquisas/minhas');
    return response.data;
  },

  async listarTodas(): Promise<{ pesquisas: PesquisaNPS[] }> {
    const response = await api.get('/pesquisas/todas');
    return response.data;
  },

  async obterMetricas(): Promise<{ metricas: NPSMetrics }> {
    const response = await api.get('/pesquisas/metricas');
    return response.data;
  },

  async obterMetricasPorCliente(cliente_id: string): Promise<{ metricas: NPSMetrics }> {
    const response = await api.get(`/pesquisas/metricas/${cliente_id}`);
    return response.data;
  },

  async buscarPorId(id: string): Promise<{ pesquisa: PesquisaNPS }> {
    const response = await api.get(`/pesquisas/${id}`);
    return response.data;
  },

  async deletar(id: string) {
    const response = await api.delete(`/pesquisas/${id}`);
    return response.data;
  },
};
