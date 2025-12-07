import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Registrar from './pages/Registrar';
import DashboardCliente from './pages/DashboardCliente';
import DashboardAdmin from './pages/DashboardAdmin';
import ContatosCliente from './pages/ContatosCliente';

const DashboardRouter: React.FC = () => {
  const { usuario } = useAuth();

  if (!usuario) {
    return <Navigate to="/login" replace />;
  }

  if (usuario.funcao === 'admin') {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return <Navigate to="/cliente/dashboard" replace />;
};

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Rotas públicas */}
          <Route path="/login" element={<Login />} />
          <Route path="/registrar" element={<Registrar />} />

          {/* Rota de redirecionamento do dashboard */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardRouter />
              </ProtectedRoute>
            }
          />

          {/* Rotas do Cliente */}
          <Route
            path="/cliente/dashboard"
            element={
              <ProtectedRoute requiredType="client">
                <DashboardCliente />
              </ProtectedRoute>
            }
          />
          <Route
            path="/contatos"
            element={
              <ProtectedRoute requiredType="client">
                <ContatosCliente />
              </ProtectedRoute>
            }
          />

          {/* Rotas do Admin */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute requiredType="admin">
                <DashboardAdmin />
              </ProtectedRoute>
            }
          />

          {/* Rota padrão */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
