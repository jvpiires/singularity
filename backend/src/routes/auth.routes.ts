import express, { Request, Response } from 'express';
import db from '../db/index';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import {v4 as uuidv4} from 'uuid';
import { z } from 'zod';
import multer from 'multer';
import multerConfig from '../config/multer';

import { 
  loginUserSchema,
  LoginUserInput,
  createUserSchema,
  CreateUserInput
} from '../schemas/user.schema';

const router = express.Router();
const upload = multer(multerConfig);

// Rota de Login

router.post('/login', async (req: Request<{}, {}, LoginUserInput>, res: Response) => {
  try {
    // Validação dos dados de entrada
    const { email, password,  } = loginUserSchema.parse(req).body;

    const result = await db.query('SELECT * FROM public.users WHERE email = $1', [email]);
    const user: any = result.rows[0];

    if (!user) {
      return res.status(401).json({ message: 'Usuário não encontrado' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Senha inválida' });
    }

    const tokenPayload = { userId: user.id, name: user.name, email: user.email, role: user.role, profile_picture: user.profile_picture };
    const token = jwt.sign(
      tokenPayload,
      process.env.JWT_SECRET as string,
      { expiresIn: '1h' }
    );

    res.status(200).json({ message: 'Login bem-sucedido', token });

  } catch (error) {
    if (error instanceof Error && 'issues' in error) {
      return res.status(400).json({ errors: (error as any).issues });
    }
    console.error('Erro no login:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Rota de Registro de Usuário

router.post('/register', upload.single('profileImage'), async (req: Request, res: Response) => {
    try {
      const { name, email, password } = createUserSchema.parse(req).body;

      const userExists = await db.query('SELECT email FROM users WHERE email = $1', [email]);
      if (userExists.rows.length > 0) {
        return res.status(409).json({ message: 'Um usuário com este email já existe' });
      }

      const saltRounds = 10;
      const passwordHash = await bcrypt.hash(password, saltRounds);
      const userUuid = uuidv4();
      
      let profileImageUrl = null; // Começa como nulo
      if (req.file) {
        profileImageUrl = `${process.env.APP_URL}/files/${req.file.filename}`;
      }

      const newUser = await db.query(
        'INSERT INTO users (uuid, name, email, password_hash, profile_image_url) VALUES ($1, $2, $3, $4, $5) RETURNING id, email, name, role, profile_image_url, created_at',
        [userUuid, name, email, passwordHash, profileImageUrl]
      );

      res.status(201).json({
        message: 'Usuário criado com sucesso!',
        user: newUser.rows[0],
      });

    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.issues });
      }
      console.error('Erro no registro:', error);
      res.status(500).json({ message: 'Erro interno do servidor' });
    }
  }
);

export default router;