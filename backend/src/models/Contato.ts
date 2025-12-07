import pool from '../config/database';
import { Contato } from '../types';
import { v4 as uuidv4 } from 'uuid';

export class ContatoModel {
  static async criar(
    cliente_id: string,
    nome: string,
    email: string,
    telefone: string
  ): Promise<Contato> {
    const id = uuidv4();
    const query = `
      INSERT INTO contatos (id, cliente_id, nome, email, telefone)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;
    const values = [id, cliente_id, nome, email, telefone];
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async buscarPorId(id: string): Promise<Contato | null> {
    const query = 'SELECT * FROM contatos WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  }

  static async listarPorCliente(cliente_id: string): Promise<Contato[]> {
    const query = 'SELECT * FROM contatos WHERE cliente_id = $1 ORDER BY criado_em DESC';
    const result = await pool.query(query, [cliente_id]);
    return result.rows;
  }

  static async listarTodos(): Promise<Contato[]> {
    const query = `
	      SELECT c.*, p.nome_completo as cliente_nome, p.empresa
	      FROM contatos c
	      INNER JOIN perfis p ON c.cliente_id = p.id
	      ORDER BY c.criado_em DESC
    `;
    const result = await pool.query(query);
    return result.rows;
  }

  static async listarPendentes(): Promise<Contato[]> {
    const query = `
	      SELECT c.*, p.nome_completo as cliente_nome, p.empresa
	      FROM contatos c
	      INNER JOIN perfis p ON c.cliente_id = p.id
	      LEFT JOIN pesquisas_nps pn ON c.id = pn.contato_id
	      WHERE pn.id IS NULL
	      ORDER BY c.criado_em DESC
    `;
    const result = await pool.query(query);
    return result.rows;
  }

  static async atualizar(
    id: string,
    nome: string,
    email: string,
    telefone: string
  ): Promise<Contato | null> {
    const query = `
      UPDATE contatos
      SET nome = $1, email = $2, telefone = $3
      WHERE id = $4
      RETURNING *
    `;
    const result = await pool.query(query, [nome, email, telefone, id]);
    return result.rows[0] || null;
  }

  static async deletar(id: string): Promise<boolean> {
    const query = 'DELETE FROM contatos WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rowCount !== null && result.rowCount > 0;
  }

  static async criarEmLote(
    cliente_id: string,
    contatos: Array<{ nome: string; email: string; telefone: string }>
  ): Promise<Contato[]> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const contatosCriados: Contato[] = [];

      for (const contato of contatos) {
        const id = uuidv4();
        const query = `
          INSERT INTO contatos (id, cliente_id, nome, email, telefone)
          VALUES ($1, $2, $3, $4, $5)
          RETURNING *
        `;
        const result = await client.query(query, [
          id,
          cliente_id,
          contato.nome,
          contato.email,
          contato.telefone,
        ]);
        contatosCriados.push(result.rows[0]);
      }

      await client.query('COMMIT');
      return contatosCriados;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}
