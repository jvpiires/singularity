import express, { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { requireAuth } from '../middleware/requireAuth';
import { requireRole } from '../middleware/requireAuth';
import { updateUserSchema } from '../schemas/user.schema';
import db from '../db';
import { getPagination } from '../utils/pagination';
import multerConfig from '../config/multer';
import multer from 'multer';

const router = express.Router();
const upload = multer(multerConfig);  

// =================================================================
// ROTA PARA LISTAR TODOS OS USUÁRIOS (PROTEGIDA - ADMIN ONLY)
// =================================================================
router.get(
  '/',
  requireAuth,
  requireRole('admin'),
  async (req: Request, res: Response) => {
    try {
      const pagination = await getPagination({ req, tableName: 'users' });
      
      const usersResult = await db.query(
        'SELECT id, uuid, name, email, role, created_at FROM users ORDER BY id ASC LIMIT $1 OFFSET $2',
        [pagination.limit, pagination.offset]
      );

      res.status(200).json({
        message: 'Usuários listados com sucesso!',
        pagination: {
          totalItems: pagination.totalItems,
          totalPages: pagination.totalPages,
          currentPage: pagination.currentPage,
          itemsPerPage: pagination.limit,
        },
        users: usersResult.rows,
      });

    } catch (error: any) {
      console.error('Erro ao listar usuários:', error);
      res.status(500).json({ message: 'Erro interno do servidor.' });
    }
  }
);

// =================================================================
// ROTA PARA ATUALIZAR O PRÓPRIO PERFIL (PROTEGIDA)
// =================================================================
router.patch(
  '/me',
  requireAuth,
  upload.single('profileImage'),
  async (req: Request, res: Response) => {
    try {
      const { name, password } = updateUserSchema.parse(req).body;
      const userId = req.user.userId;

      const fieldsToUpdate = [];
      const values = [];
      let queryIndex = 1;

      if (name) {
        fieldsToUpdate.push(`name = $${queryIndex++}`);
        values.push(name);
      }
      if (password) {
        const passwordHash = await bcrypt.hash(password, 10);
        fieldsToUpdate.push(`password_hash = $${queryIndex++}`);
        values.push(passwordHash);
      }
      
      if (req.file) {
        const fileUrl = `${process.env.APP_URL}/files/${req.file.filename}`;
        fieldsToUpdate.push(`profile_image_url = $${queryIndex++}`);
        values.push(fileUrl);
      }

      if (fieldsToUpdate.length === 0) {
        return res.status(400).json({ message: 'Nenhum dado fornecido para atualização.' });
      }
      
      values.push(userId);

      const queryText = `
        UPDATE users 
        SET ${fieldsToUpdate.join(', ')}, updated_at = NOW() 
        WHERE id = $${queryIndex} 
        RETURNING id, name, email, role, profile_image_url, updated_at
      `;

      const updatedUser = await db.query(queryText, values);

      res.status(200).json({
        message: 'Usuário atualizado com sucesso!',
        user: updatedUser.rows[0],
      });

    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.issues });
      }
      console.error('Erro ao atualizar usuário:', error);
      res.status(500).json({ message: 'Erro interno do servidor.' });
    }
  }
);

// =================================================================
// ROTA PARA DELETAR UM USUÁRIO (PROTEGIDA - ADMIN ONLY)
// =================================================================
router.delete(
  '/:id',
  requireAuth,
  requireRole('admin'),
  async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const adminId = req.user.userId;

      const userIdToDelete = parseInt(id, 10);
      if (isNaN(userIdToDelete)) {
        return res.status(400).json({ message: 'O ID do usuário deve ser um número.' });
      }

      if (userIdToDelete === adminId) {
        return res.status(403).json({ message: 'Acesso negado: você não pode deletar sua própria conta de administrador.' });
      }

      const deleteResult = await db.query('DELETE FROM users WHERE id = $1', [userIdToDelete]);
      
      if (deleteResult.rowCount === 0) {
        return res.status(404).json({ message: 'Usuário não encontrado.' });
      }

      return res.status(204).send();

    } catch (error: any) {
      console.error('Erro ao deletar usuário:', error);
      res.status(500).json({ message: 'Erro interno do servidor.' });
    }
  }
);

export default router;