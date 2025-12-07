import pool from '../config/database';
import { Perfil } from '../types';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

export class PerfilModel {
  static async criar(
    nome_completo: string,
    email: string,
    senha: string,
    funcao: 'admin' | 'client',
    empresa?: string,
    segmento_negocio?: string
  ): Promise<Perfil> {
    const id = uuidv4();
    const salt = await bcrypt.genSalt(10);
    const senhaHash = await bcrypt.hash(senha, salt);
    const query = `
      INSERT INTO perfis (id, nome_completo, email, senha, funcao, empresa, segmento_negocio)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;
    const values = [id, nome_completo, email, senhaHash, funcao, empresa, segmento_negocio];
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async buscarPorEmail(email: string): Promise<Perfil | null> {
    const query = 'SELECT * FROM perfis WHERE email = $1';
    const result = await pool.query(query, [email]);
    return result.rows[0] || null;
  }

  static async buscarPorId(id: string): Promise<Perfil | null> {
    const query = 'SELECT * FROM perfis WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  }

  static async listarTodos(): Promise<Perfil[]> {
    const query = 'SELECT * FROM perfis ORDER BY criado_em DESC';
    const result = await pool.query(query);
    return result.rows;
  }

  static async atualizar(
    id: string,
    dados: Partial<Perfil>
  ): Promise<Perfil | null> {
    const campos = [];
    const valores = [];
    let contador = 1;

    if (dados.nome_completo) {
      campos.push(`nome_completo = $${contador++}`);
      valores.push(dados.nome_completo);
    }
    if (dados.email) {
      campos.push(`email = $${contador++}`);
      valores.push(dados.email);
    }
    if (dados.senha) {
      const salt = await bcrypt.genSalt(10);
      const senhaHash = await bcrypt.hash(dados.senha, salt);
      campos.push(`senha = $${contador++}`);
      valores.push(senhaHash);
    }
    if (dados.empresa !== undefined) {
      campos.push(`empresa = $${contador++}`);
      valores.push(dados.empresa);
    }
    if (dados.segmento_negocio !== undefined) {
      campos.push(`segmento_negocio = $${contador++}`);
      valores.push(dados.segmento_negocio);
    }

    if (campos.length === 0) {
      return null;
    }

    campos.push(`atualizado_em = CURRENT_TIMESTAMP`);
    valores.push(id);

    const query = `
      UPDATE perfis
      SET ${campos.join(', ')}
      WHERE id = $${contador}
      RETURNING *
    `;

    const result = await pool.query(query, valores);
    return result.rows[0] || null;
  }

  static async deletar(id: string): Promise<boolean> {
    const query = 'DELETE FROM perfis WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rowCount !== null && result.rowCount > 0;
  }
}
