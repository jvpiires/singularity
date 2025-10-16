import  express , { Request, Response} from 'express';
import { requireAuth, requireRole } from '../middleware/requireAuth';
import db from '../db/index';
import z from 'zod';
import { 
  createPostSchema,
  CreatePostInput,
  updatePostSchema,
  UpdatePostInput
} from '../schemas/post.schema';
import { getPagination } from '../utils/pagination';

const router = express.Router();

// Rota para criar um novo post
router.post('/', requireAuth, async (req: Request<{}, {}, CreatePostInput>, res: Response) => {
  try {
    const { title, content } = createPostSchema.parse(req).body;
    const userId = req.user.userId;

    const newPost = await db.query(
      'INSERT INTO public.posts (title, content, user_id) VALUES ($1, $2, $3) RETURNING *',
      [title, content, userId]
    );

    res.status(201).json({ message: 'Post criado com sucesso', post: newPost.rows[0] });
  } catch (error: any) {
    if (error instanceof Error && 'issues' in error) {
      return res.status(400).json({ errors: (error as any).issues });
    }
    console.error('Erro ao criar post:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Rota para obter todos os posts
router.get('/', async (req: Request, res: Response) => {
  try {
    const { userId } = req.query;
    
    let filter;
    if (userId) {
      filter = { clause: 'WHERE user_id = $1', params: [userId] };
    }

    const pagination = await getPagination({ req, tableName: 'posts', filter });
    
    let queryText = `
      SELECT p.id, p.title, p.content, p.created_at, p.updated_at,
        json_build_object('id', u.id, 'name', u.name) as author
      FROM posts p
      JOIN users u ON p.user_id = u.id
    `;
    let queryParams = filter ? filter.params : [];

    if (filter) {
      queryText += ` ${filter.clause}`;
    }
    
    queryText += ` ORDER BY p.created_at DESC LIMIT $${queryParams.length + 1} OFFSET $${queryParams.length + 2}`;
    queryParams.push(pagination.limit.toString(), pagination.offset.toString());

    const postsResult = await db.query(queryText, queryParams);

    res.status(200).json({
      message: 'Posts listados com sucesso!',
      pagination: {
        totalItems: pagination.totalItems,
        totalPages: pagination.totalPages,
        currentPage: pagination.currentPage,
        itemsPerPage: pagination.limit,
      },
      posts: postsResult.rows,
    });
  } catch (error: any) {
    if (error instanceof Error && 'issues' in error) {
      return res.status(400).json({ errors: (error as any).issues });
    }
  }
});

// Rota para obter um post específico pelo ID
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const queryText = `
      SELECT 
        p.id, p.title, p.content, p.created_at, p.updated_at,
        json_build_object(
          'id', u.id,
          'name', u.name
        ) as author
      FROM posts p
      JOIN users u ON p.user_id = u.id
      WHERE p.id = $1
    `;

    const result = await db.query(queryText, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Post não encontrado' });
    }

    res.status(200).json({
      message: 'Post encontrado com sucesso',
      post: result.rows[0]
    });
  } catch (error:any) {
    console.error(`Erro ao buscar o post no ID: ${req.params.id}`, error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Rota para atualizar um post existente
router.patch('/:id',  requireAuth,  async (req: Request<UpdatePostInput['params'], {}, UpdatePostInput['body']>, res: Response) => {
    try {
      const { id } = req.params;
      const { title, content } = updatePostSchema.parse(req).body;

      const userIdFromToken = req.user.userId;

      const postResult = await db.query('SELECT * FROM public.posts WHERE id = $1', [id]);
      if (postResult.rows.length === 0) {
        return res.status(404).json({ message: 'Post não encontrado' });
      }
      const post = postResult.rows[0];

      if (post.user_id !== userIdFromToken) {
        return res.status(403).json({ message: 'Você não tem permissão para atualizar este post' });
      }

      const updatePost = await db.query(
        'UPDATE posts SET title = $1, content = $2, updated_at = NOW() WHERE id = $3 RETURNING *',
        [title ?? post.title, content ?? post.content, id]
      );

      res.status(200).json({
        message: 'Post atualizado com sucesso',
        post: updatePost.rows[0]
      });
    } catch (error) {
      console.error('Erro ao atualizar o post', error);
      res.status(500).json({ message: 'Erro interno do servidor' });
    }
  }
);

// Rota para deletar um post
router.delete('/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userIdFromToken = req.user.userId;
    const postResult = await db.query('SELECT * FROM public.posts WHERE id = $1', [id]);

    if (postResult.rows.length === 0) {
      return res.status(404).json({ message: 'Post não encontrado' });
    }

    const post = postResult.rows[0];
    if (post.user_id !== userIdFromToken && userIdFromToken.role !== 'admin') {
      return res.status(403).json({ message: 'Você não tem permissão para deletar este post' });
    }

    await db.query('DELETE FROM public.posts WHERE id = $1', [id]);

    res.status(204).send();

  } catch (error : any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ errors: error.issues });
    }
    console.error('Erro ao deletar o post', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Rota protegida para administradores - apenas usuários com a role 'admin' podem acessar
router.get('/admin/stats', requireAuth, requireRole('admin'), async (req, res) => {
  const postCountResult = await db.query('SELECT COUNT(*) FROM public.posts');
  const userCountResult = await db.query('SELECT COUNT(*) FROM public.users');

  res.status(200).json({
    message: `Estatísticas do administrador: ${req.user.name}`,
    totalPosts: parseInt(postCountResult.rows[0].count, 10),
    totalUsers: parseInt(userCountResult.rows[0].count, 10)
  });
});


export default router;