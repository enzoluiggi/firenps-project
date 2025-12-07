import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { PerfilModel } from '../models/Perfil';
import bcrypt from 'bcryptjs';
import { JWTPayload } from '../types';

export class AuthController {
  static async registrar(req: Request, res: Response): Promise<void> {
    try {
      const { nome_completo, email, senha, funcao, empresa, segmento_negocio } = req.body;

      // Validações básicas
      if (!nome_completo || !email || !senha || !funcao) {
        res.status(400).json({ error: 'Campos obrigatórios faltando' });
        return;
      }

      if (!['admin', 'client'].includes(funcao)) {
        res.status(400).json({ error: 'Tipo de usuário inválido' });
        return;
      }

      // Verificar se email já existe
      const usuarioExistente = await PerfilModel.buscarPorEmail(email);
      if (usuarioExistente) {
        res.status(409).json({ error: 'Email já cadastrado' });
        return;
      }

      // Criar usuário (a senha será hasheada no model)
      const novoUsuario = await PerfilModel.criar(
        nome_completo,
        email,
        senha,
        funcao,
        empresa,
        segmento_negocio
      );

      // Remover senha da resposta
      const { senha: _, ...usuarioSemSenha } = novoUsuario;

      res.status(201).json({
        message: 'Usuário registrado com sucesso',
        usuario: usuarioSemSenha,
      });
    } catch (error) {
      console.error('Erro ao registrar usuário:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  static async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, senha } = req.body;

      if (!email || !senha) {
        res.status(400).json({ error: 'Email e senha são obrigatórios' });
        return;
      }

      // Buscar usuário
      const usuario = await PerfilModel.buscarPorEmail(email);
      if (!usuario) {
        res.status(401).json({ error: 'Credenciais inválidas' });
        return;
      }

      // Comparar senha hasheada
      const senhaValida = await bcrypt.compare(senha, usuario.senha);
      if (!senhaValida) {
        res.status(401).json({ error: 'Credenciais inválidas' });
        return;
      }

      // Gerar token JWT
      const payload: JWTPayload = {
        userId: usuario.id,
        email: usuario.email,
        funcao: usuario.funcao,
      };

      const secret = process.env.JWT_SECRET || 'secret';
      const token = jwt.sign(payload, secret, { expiresIn: '24h' });

      // Remover senha da resposta
      const { senha: _, ...usuarioSemSenha } = usuario;

      res.json({
        message: 'Login realizado com sucesso',
        token,
        usuario: usuarioSemSenha,
      });
    } catch (error) {
      console.error('Erro ao fazer login:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  static async perfil(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.userId;

      if (!userId) {
        res.status(401).json({ error: 'Usuário não autenticado' });
        return;
      }

      const usuario = await PerfilModel.buscarPorId(userId);
      if (!usuario) {
        res.status(404).json({ error: 'Usuário não encontrado' });
        return;
      }

      // Remover senha da resposta
      const { senha: _, ...usuarioSemSenha } = usuario;

      res.json({ usuario: usuarioSemSenha });
    } catch (error) {
      console.error('Erro ao buscar perfil:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }
}
