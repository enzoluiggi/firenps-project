import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { contatoService } from '../services/contatoService';
import { Contato } from '../types';

const ContatosCliente: React.FC = () => {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();
  const [contatos, setContatos] = useState<Contato[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [contatoEmEdicao, setContatoEmEdicao] = useState<Contato | null>(null);
  const [dadosFormulario, setDadosFormulario] = useState({
    nome: '',
    email: '',
    telefone: '',
  });

  useEffect(() => {
    carregarContatos();
  }, []);

  const carregarContatos = async () => {
    try {
      const data = await contatoService.listarMeusContatos();
      setContatos(data.contatos);
    } catch (error) {
      console.error('Erro ao carregar contatos:', error);
    } finally {
      setCarregando(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (contatoEmEdicao) {
        // Lógica de Edição
        await contatoService.atualizar(contatoEmEdicao.id, dadosFormulario);
        alert('Contato atualizado com sucesso!');
      } else {
        // Lógica de Criação
        await contatoService.criar(dadosFormulario);
        alert('Contato criado com sucesso!');
      }
      setDadosFormulario({ nome: '', email: '', telefone: '' });
      setContatoEmEdicao(null);
      setMostrarFormulario(false);
      carregarContatos();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Erro ao salvar contato');
    }
  };

  const handleEditar = (contato: Contato) => {
    setContatoEmEdicao(contato);
    setDadosFormulario({ nome: contato.nome, email: contato.email, telefone: contato.telefone });
    setMostrarFormulario(true);
  };

  const handleDeletar = async (id: string) => {
    if (window.confirm('Deseja realmente deletar este contato?')) {
      try {
        await contatoService.deletar(id);
        carregarContatos();
        alert('Contato deletado com sucesso!');
      } catch (error: any) {
        alert(error.response?.data?.error || 'Erro ao deletar contato');
      }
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
        <h1 style={styles.headerTitle}>FireNPS - Meus Contatos</h1>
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
        <div style={styles.titleBar}>
          <h2 style={styles.pageTitle}>Meus Contatos</h2>
          <button onClick={() => {
            setMostrarFormulario(!mostrarFormulario);
            setContatoEmEdicao(null);
            setDadosFormulario({ nome: '', email: '', telefone: '' });
          }} style={styles.addButton}>
            {mostrarFormulario ? 'Cancelar' : '+ Adicionar Contato'}
          </button>
        </div>

	        {mostrarFormulario && (
	          <div style={styles.formCard}>
	            <h3>{contatoEmEdicao ? 'Editar Contato' : 'Novo Contato'}</h3>
	            <form onSubmit={handleSubmit} style={styles.form}>
	              <div style={styles.formRow}>
	                <div style={styles.formGroup}>
	                  <label style={styles.label}>Nome:</label>
	                  <input
	                    type="text"
	                    value={dadosFormulario.nome}
	                    onChange={(e) => setDadosFormulario({ ...dadosFormulario, nome: e.target.value })}
	                    required
	                    style={styles.input}
	                  />
	                </div>
	                <div style={styles.formGroup}>
	                  <label style={styles.label}>Email:</label>
	                  <input
	                    type="email"
	                    value={dadosFormulario.email}
	                    onChange={(e) => setDadosFormulario({ ...dadosFormulario, email: e.target.value })}
	                    required
	                    style={styles.input}
	                  />
	                </div>
	                <div style={styles.formGroup}>
	                  <label style={styles.label}>Telefone:</label>
	                  <input
	                    type="tel"
	                    value={dadosFormulario.telefone}
	                    onChange={(e) => setDadosFormulario({ ...dadosFormulario, telefone: e.target.value })}
	                    required
	                    style={styles.input}
	                  />
	                </div>
	              </div>
	              <button type="submit" style={styles.submitButton}>
	                {contatoEmEdicao ? 'Salvar Alterações' : 'Criar Contato'}
	              </button>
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
                  <th style={styles.th}>Data de Cadastro</th>
                  <th style={styles.th}>Ações</th>
                </tr>
              </thead>
              <tbody>
                {contatos.map((contato) => (
                  <tr key={contato.id} style={styles.tableRow}>
                    <td style={styles.td}>{contato.nome}</td>
                    <td style={styles.td}>{contato.email}</td>
                    <td style={styles.td}>{contato.telefone}</td>
                    <td style={styles.td}>{new Date(contato.criado_em).toLocaleDateString('pt-BR')}</td>
	                    <td style={styles.td}>
	                      <button onClick={() => handleEditar(contato)} style={styles.editButton}>
	                        Editar
	                      </button>
	                      <button onClick={() => handleDeletar(contato.id)} style={styles.deleteButton}>
	                        Deletar
	                      </button>
	                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={styles.emptyState}>
            <h3>Nenhum contato cadastrado</h3>
            <p>Clique em "Adicionar Contato" para começar.</p>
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
  titleBar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '30px',
  },
  pageTitle: {
    color: '#333',
    margin: 0,
  },
  addButton: {
    padding: '12px 24px',
    backgroundColor: '#4caf50',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold',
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
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '15px',
    marginBottom: '20px',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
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
  submitButton: {
    padding: '12px 24px',
    backgroundColor: '#ff6b35',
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
	  editButton: {
	    padding: '6px 12px',
	    backgroundColor: '#2196f3',
	    color: 'white',
	    border: 'none',
	    borderRadius: '4px',
	    cursor: 'pointer',
	    fontSize: '14px',
	    marginRight: '10px',
	  },
	  deleteButton: {
	    padding: '6px 12px',
	    backgroundColor: '#f44336',
	    color: 'white',
	    border: 'none',
	    borderRadius: '4px',
	    cursor: 'pointer',
	    fontSize: '14px',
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

export default ContatosCliente;
