import pool from '../config/database';
import { PesquisaNPS, NPSMetrics } from '../types';
import { v4 as uuidv4 } from 'uuid';

export class PesquisaNPSModel {
  static async criar(
    contato_id: string,
    cliente_id: string,
    pontuacao: number,
    analisado_por: string,
    feedback?: string,
    regiao?: string,
    estado?: string
  ): Promise<PesquisaNPS> {
    const id = uuidv4();
    const query = `
      INSERT INTO pesquisas_nps (
        id, contato_id, cliente_id, pontuacao, feedback, regiao, estado, analisado_por
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;
    const values = [id, contato_id, cliente_id, pontuacao, feedback, regiao, estado, analisado_por];
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async buscarPorId(id: string): Promise<PesquisaNPS | null> {
    const query = 'SELECT * FROM pesquisas_nps WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  }

  static async listarPorCliente(cliente_id: string): Promise<PesquisaNPS[]> {
    const query = `
      SELECT pn.*, c.nome as contato_nome, c.email as contato_email
      FROM pesquisas_nps pn
      INNER JOIN contatos c ON pn.contato_id = c.id
      WHERE pn.cliente_id = $1
      ORDER BY pn.analisado_em DESC
    `;
    const result = await pool.query(query, [cliente_id]);
    return result.rows;
  }

  static async listarTodas(): Promise<PesquisaNPS[]> {
    const query = `
      SELECT pn.*, c.nome as contato_nome, c.email as contato_email,
             p.nome_completo as cliente_nome, p.empresa
      FROM pesquisas_nps pn
      INNER JOIN contatos c ON pn.contato_id = c.id
      INNER JOIN perfis p ON pn.cliente_id = p.id
      ORDER BY pn.analisado_em DESC
    `;
    const result = await pool.query(query);
    return result.rows;
  }

  static async calcularMetricasPorCliente(cliente_id: string): Promise<NPSMetrics> {
    const query = `
      SELECT 
        COUNT(*) as total_respostas,
        SUM(CASE WHEN pontuacao >= 9 THEN 1 ELSE 0 END) as promotores,
        SUM(CASE WHEN pontuacao >= 7 AND pontuacao <= 8 THEN 1 ELSE 0 END) as neutros,
        SUM(CASE WHEN pontuacao <= 6 THEN 1 ELSE 0 END) as detratores
      FROM pesquisas_nps
      WHERE cliente_id = $1
    `;
    const result = await pool.query(query, [cliente_id]);
    const row = result.rows[0];

    const total = parseInt(row.total_respostas) || 0;
    const promotores = parseInt(row.promotores) || 0;
    const neutros = parseInt(row.neutros) || 0;
    const detratores = parseInt(row.detratores) || 0;

    if (total === 0) {
      return {
        nps_score: 0,
        total_respostas: 0,
        promotores: 0,
        neutros: 0,
        detratores: 0,
        percentual_promotores: 0,
        percentual_neutros: 0,
        percentual_detratores: 0,
        classificacao: 'Sem dados',
      };
    }

    const percentual_promotores = (promotores / total) * 100;
    const percentual_neutros = (neutros / total) * 100;
    const percentual_detratores = (detratores / total) * 100;
    const nps_score = percentual_promotores - percentual_detratores;

    let classificacao = '';
    if (nps_score >= 75) {
      classificacao = 'Excelente';
    } else if (nps_score >= 50) {
      classificacao = 'Muito Bom';
    } else if (nps_score >= 0) {
      classificacao = 'Razoável';
    } else {
      classificacao = 'Crítico';
    }

    return {
      nps_score: Math.round(nps_score * 100) / 100,
      total_respostas: total,
      promotores,
      neutros,
      detratores,
      percentual_promotores: Math.round(percentual_promotores * 100) / 100,
      percentual_neutros: Math.round(percentual_neutros * 100) / 100,
      percentual_detratores: Math.round(percentual_detratores * 100) / 100,
      classificacao,
    };
  }

  static async deletar(id: string): Promise<boolean> {
    const query = 'DELETE FROM pesquisas_nps WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rowCount !== null && result.rowCount > 0;
  }
}
