import api from './api';
import { Usuario, RegistrarDados } from '../types';

export const authService = {
  async login(email: string, senha: string) {
    const response = await api.post('/auth/login', { email, senha });
    return response.data;
  },

  async registrar(dados: RegistrarDados) {
    const response = await api.post('/auth/registrar', dados);
    return response.data;
  },

  async obterPerfil(): Promise<{ usuario: Usuario }> {
    const response = await api.get('/auth/perfil');
    return response.data;
  },

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
  },
};
