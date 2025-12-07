import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Usuario, AuthContextType, RegistrarDados } from '../types';
import { authService } from '../services/authService';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Carregar dados do localStorage ao iniciar
    const storedToken = localStorage.getItem('token');
    const storedUsuario = localStorage.getItem('usuario');

    if (storedToken && storedUsuario) {
      setToken(storedToken);
      setUsuario(JSON.parse(storedUsuario));
    }
    setLoading(false);
  }, []);

  const login = async (email: string, senha: string) => {
    try {
      const data = await authService.login(email, senha);
      setToken(data.token);
      setUsuario(data.usuario);
      localStorage.setItem('token', data.token);
      localStorage.setItem('usuario', JSON.stringify(data.usuario));
    } catch (error) {
      throw error;
    }
  };

  const registrar = async (dados: RegistrarDados) => {
    // O tipo de usuário é fixo como 'client' no RegistrarDados do frontend
    // O backend irá validar se a função é 'client' para esta rota

    try {
      await authService.registrar(dados);
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    authService.logout();
    setToken(null);
    setUsuario(null);
  };

  const value: AuthContextType = {
    usuario,
    token,
    login,
    registrar,
    logout,
    isAuthenticated: !!token && !!usuario,
    isAdmin: usuario?.funcao === 'admin',
    isClient: usuario?.funcao === 'client',
  };

  if (loading) {
    return <div>Carregando...</div>;
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
};
