import 'dotenv/config'; 
import express, { Express, Request, Response } from 'express';
import db from './db/index';
import authRouter from './routes/auth.routes';
import postRouter from './routes/post.routes';
import userRouter from './routes/user.routes';

const app: Express = express();

const PORT = process.env.PORT || 8080;

app.use(express.json());

app.use('/api', authRouter);
app.use('/api/posts', postRouter);
app.use('/api/users', userRouter);

async function connectToDatabase() {
  try {
    const result = await db.query('SELECT NOW()');
    console.log('Database connected:', result.rows[0]);
  } catch (error) {
    console.error('Database connection failed:', error);
    process.exit(1);
  }
}

app.get('/', (req: Request, res: Response) => {
  res.json({ status: 'Application is running' });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  connectToDatabase();
});


