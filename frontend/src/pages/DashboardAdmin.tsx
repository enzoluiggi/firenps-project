import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { contatoService } from '../services/contatoService';
import { pesquisaService } from '../services/pesquisaService';
import { Contato } from '../types';

const BR_STATES = [
  '', 'AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG',
  'PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'
];

const DashboardAdmin: React.FC = () => {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();
  const [contatos, setContatos] = useState<Contato[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [contatoSelecionado, setContatoSelecionado] = useState<Contato | null>(null);
  const [formPesquisa, setFormPesquisa] = useState({
    pontuacao: 0,
    feedback: '',
    estado: '',
  });

  useEffect(() => {
    carregarContatosPendentes();
  }, []);

  const carregarContatosPendentes = async () => {
    try {
      const data = await contatoService.listarPendentes();
      setContatos(data.contatos);
    } catch (error) {
      console.error('Erro ao carregar contatos:', error);
    } finally {
      setCarregando(false);
    }
  };

  const handleAvaliar = (contato: Contato) => {
    setContatoSelecionado(contato);
    setMostrarFormulario(true);
    setFormPesquisa({
      pontuacao: 0,
      feedback: '',
      estado: '',
    });
  };

  const handleSubmitPesquisa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contatoSelecionado) return;

    try {
      await pesquisaService.criar({
        contato_id: contatoSelecionado.id,
        pontuacao: formPesquisa.pontuacao,
        feedback: formPesquisa.feedback || undefined,
        estado: formPesquisa.estado || undefined,
      });
      alert('Pesquisa NPS registrada com sucesso!');
      setMostrarFormulario(false);
      setContatoSelecionado(null);
      carregarContatosPendentes();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Erro ao registrar pesquisa');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (carregando) {
    return <div style={styles.loading}>Carregando...</div>;
  }

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.headerTitle}>FireNPS - Dashboard Admin</h1>
        <div style={styles.headerActions}>
          <span style={styles.userName}>{usuario?.nome_completo}</span>
          <button onClick={handleLogout} style={styles.logoutButton}>Sair</button>
        </div>
      </header>

      <nav style={styles.nav}>
        <button onClick={() => navigate('/dashboard')} style={styles.navButton}>Dashboard</button>

      </nav>

      <main style={styles.main}>
        <h2 style={styles.pageTitle}>Contatos Pendentes de Avaliação</h2>

        {mostrarFormulario && contatoSelecionado && (
          <div style={styles.formCard}>
            <h3>Avaliar Contato: {contatoSelecionado.nome}</h3>
            <p><strong>Email:</strong> {contatoSelecionado.email}</p>
            <p><strong>Telefone:</strong> {contatoSelecionado.telefone}</p>
            <p><strong>Cliente:</strong> {contatoSelecionado.cliente_nome} {contatoSelecionado.empresa ? `(${contatoSelecionado.empresa})` : ''}</p>

            <form onSubmit={handleSubmitPesquisa} style={styles.form}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Pontuação NPS (0-10): *</label>
                <select
                  value={formPesquisa.pontuacao}
                  onChange={(e) => setFormPesquisa({ ...formPesquisa, pontuacao: parseInt(e.target.value, 10) })}
                  required
                  style={styles.input}
                >
                  {Array.from({ length: 11 }, (_, i) => (
                    <option key={i} value={i}>{i}</option>
                  ))}
                </select>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Feedback (opcional):</label>
                <textarea
                  value={formPesquisa.feedback}
                  onChange={(e) => setFormPesquisa({ ...formPesquisa, feedback: e.target.value })}
                  style={{ ...styles.input, minHeight: '100px' }}
                  placeholder="Comentários do cliente..."
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Estado (opcional):</label>
                <select
                  value={formPesquisa.estado}
                  onChange={(e) => setFormPesquisa({ ...formPesquisa, estado: e.target.value })}
                  style={styles.input}
                >
                  {BR_STATES.map((s) => (
                    <option key={s} value={s}>{s === '' ? '— Selecione (opcional) —' : s}</option>
                  ))}
                </select>
              </div>

              <div style={styles.formActions}>
                <button type="submit" style={styles.submitButton}>Registrar Pesquisa</button>
                <button type="button" onClick={() => setMostrarFormulario(false)} style={styles.cancelButton}>
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        )}

        {contatos.length > 0 ? (
          <div style={styles.tableContainer}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.tableHeader}>
                  <th style={styles.th}>Nome</th>
                  <th style={styles.th}>Email</th>
                  <th style={styles.th}>Telefone</th>
                  <th style={styles.th}>Cliente</th>
                  <th style={styles.th}>Empresa</th>
                  <th style={styles.th}>Ações</th>
                </tr>
              </thead>
              <tbody>
                {contatos.map((contato) => (
                  <tr key={contato.id} style={styles.tableRow}>
                    <td style={styles.td}>{contato.nome}</td>
                    <td style={styles.td}>{contato.email}</td>
                    <td style={styles.td}>{contato.telefone}</td>
                    <td style={styles.td}>{contato.cliente_nome}</td>
                    <td style={styles.td}>{contato.empresa || '-'}</td>
                    <td style={styles.td}>
                      <button onClick={() => handleAvaliar(contato)} style={styles.avaliarButton}>
                        Avaliar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={styles.emptyState}>
            <h3>Nenhum contato pendente de avaliação</h3>
            <p>Todos os contatos já foram avaliados.</p>
          </div>
        )}
      </main>
    </div>
  );
};

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f5f5f5ff',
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
    border: '1px solid #ddddddff',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold',
  },
  main: {
    padding: '30px',
    maxWidth: '1400px',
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
  formCard: {
    backgroundColor: 'white',
    padding: '30px',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    marginBottom: '30px',
  },
  form: {
    marginTop: '20px',
  },
  formRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '15px',
    marginBottom: '20px',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    marginBottom: '20px',
  },
  label: {
    marginBottom: '5px',
    color: '#555',
    fontWeight: 'bold',
  },
  input: {
    padding: '10px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '16px',
  },
  formActions: {
    display: 'flex',
    gap: '10px',
  },
  submitButton: {
    padding: '12px 24px',
    backgroundColor: '#4caf50',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold',
  },
  cancelButton: {
    padding: '12px 24px',
    backgroundColor: '#9e9e9e',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold',
  },
  tableContainer: {
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    overflow: 'hidden',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  tableHeader: {
    backgroundColor: '#f5f5f5',
  },
  th: {
    padding: '15px',
    textAlign: 'left',
    fontWeight: 'bold',
    color: '#555',
    borderBottom: '2px solid #ddd',
  },
  tableRow: {
    borderBottom: '1px solid #eee',
  },
  td: {
    padding: '15px',
    color: '#333',
  },
  avaliarButton: {
    padding: '8px 16px',
    backgroundColor: '#2196f3',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold',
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

export default DashboardAdmin;