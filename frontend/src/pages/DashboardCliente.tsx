import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { pesquisaService } from '../services/pesquisaService';
import { NPSMetrics } from '../types';

const DashboardCliente: React.FC = () => {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();
  const [metricas, setMetricas] = useState<NPSMetrics | null>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    carregarMetricas();
  }, []);

  const carregarMetricas = async () => {
    try {
      const data = await pesquisaService.obterMetricas();
      setMetricas(data.metricas);
    } catch (error) {
      console.error('Erro ao carregar métricas:', error);
    } finally {
      setCarregando(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getCorClassificacao = (classificacao: string) => {
    switch (classificacao) {
      case 'Excelente':
        return '#4caf50';
      case 'Muito Bom':
        return '#8bc34a';
      case 'Razoável':
        return '#ff9800';
      case 'Crítico':
        return '#f44336';
      default:
        return '#9e9e9e';
    }
  };

  if (carregando) {
    return <div style={styles.loading}>Carregando...</div>;
  }

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.headerTitle}>FireNPS - Dashboard Cliente</h1>
        <div style={styles.headerActions}>
          <span style={styles.userName}>{usuario?.nome_completo}</span>
          <button onClick={handleLogout} style={styles.logoutButton}>Sair</button>
        </div>
      </header>

      <nav style={styles.nav}>
        <button onClick={() => navigate('/dashboard')} style={styles.navButton}>Dashboard</button>
        <button onClick={() => navigate('/contatos')} style={styles.navButton}>Meus Contatos</button>
      </nav>

      <main style={styles.main}>
        <h2 style={styles.pageTitle}>Métricas NPS da Empresa</h2>

        {metricas && metricas.total_respostas > 0 ? (
          <div style={styles.metricsContainer}>
            <div style={styles.npsCard}>
              <h3 style={styles.cardTitle}>Score NPS</h3>
              <div style={{
                ...styles.npsScore,
                color: getCorClassificacao(metricas.classificacao),
              }}>
                {metricas.nps_score.toFixed(1)}
              </div>
              <div style={{
                ...styles.classificacao,
                backgroundColor: getCorClassificacao(metricas.classificacao),
              }}>
                {metricas.classificacao}
              </div>
            </div>

            <div style={styles.statsGrid}>
              <div style={styles.statCard}>
                <h4 style={styles.statTitle}>Total de Respostas</h4>
                <p style={styles.statValue}>{metricas.total_respostas}</p>
              </div>

              <div style={{ ...styles.statCard, borderLeft: '4px solid #4caf50' }}>
                <h4 style={styles.statTitle}>Promotores (9-10)</h4>
                <p style={styles.statValue}>{metricas.promotores}</p>
                <p style={styles.statPercent}>{metricas.percentual_promotores.toFixed(1)}%</p>
              </div>

              <div style={{ ...styles.statCard, borderLeft: '4px solid #ff9800' }}>
                <h4 style={styles.statTitle}>Neutros (7-8)</h4>
                <p style={styles.statValue}>{metricas.neutros}</p>
                <p style={styles.statPercent}>{metricas.percentual_neutros.toFixed(1)}%</p>
              </div>

              <div style={{ ...styles.statCard, borderLeft: '4px solid #f44336' }}>
                <h4 style={styles.statTitle}>Detratores (0-6)</h4>
                <p style={styles.statValue}>{metricas.detratores}</p>
                <p style={styles.statPercent}>{metricas.percentual_detratores.toFixed(1)}%</p>
              </div>
            </div>

            <div style={styles.infoBox}>
              <h3 style={styles.infoTitle}>Interpretação do NPS</h3>
              <ul style={styles.infoList}>
                <li><strong>Excelente (75 a 100):</strong> Empresa com altíssima lealdade de clientes</li>
                <li><strong>Muito Bom (50 a 74):</strong> Empresa com boa reputação e clientes satisfeitos</li>
                <li><strong>Razoável (0 a 49):</strong> Há espaço significativo para melhorias</li>
                <li><strong>Crítico (-100 a -1):</strong> Necessidade urgente de ações corretivas</li>
              </ul>
            </div>
          </div>
        ) : (
          <div style={styles.emptyState}>
            <h3>Nenhuma pesquisa realizada ainda</h3>
            <p>Aguarde enquanto o administrador analisa seus contatos.</p>
          </div>
        )}
      </main>
    </div>
  );
};

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#ff6b35',
    color: 'white',
    padding: '20px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    margin: 0,
    fontSize: '24px',
  },
  headerActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
  },
  userName: {
    fontSize: '16px',
  },
  logoutButton: {
    padding: '8px 16px',
    backgroundColor: 'white',
    color: '#ff6b35',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold',
  },
  nav: {
    backgroundColor: 'white',
    padding: '15px 20px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    display: 'flex',
    gap: '10px',
  },
  navButton: {
    padding: '10px 20px',
    backgroundColor: '#ff6b35',
    border: '1px solid #ddd',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold',
  },
  main: {
    padding: '30px',
    maxWidth: '1200px',
    margin: '0 auto',
  },
  pageTitle: {
    color: '#333',
    marginBottom: '30px',
  },
  loading: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    fontSize: '20px',
  },
  metricsContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '30px',
  },
  npsCard: {
    backgroundColor: 'white',
    padding: '40px',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    textAlign: 'center',
  },
  cardTitle: {
    color: '#555',
    marginBottom: '20px',
  },
  npsScore: {
    fontSize: '72px',
    fontWeight: 'bold',
    margin: '20px 0',
  },
  classificacao: {
    display: 'inline-block',
    padding: '10px 30px',
    borderRadius: '20px',
    color: 'white',
    fontWeight: 'bold',
    fontSize: '18px',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '20px',
  },
  statCard: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
  },
  statTitle: {
    color: '#555',
    fontSize: '14px',
    marginBottom: '10px',
  },
  statValue: {
    fontSize: '32px',
    fontWeight: 'bold',
    color: '#333',
    margin: '10px 0',
  },
  statPercent: {
    fontSize: '18px',
    color: '#777',
  },
  infoBox: {
    backgroundColor: 'white',
    padding: '30px',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
  },
  infoTitle: {
    color: '#333',
    marginBottom: '15px',
  },
  infoList: {
    lineHeight: '1.8',
    color: '#555',
  },
  emptyState: {
    backgroundColor: 'white',
    padding: '60px',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    textAlign: 'center',
    color: '#777',
  },
};

export default DashboardCliente;
