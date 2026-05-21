import { Router, Request, Response } from 'express';
import { pool } from '../db';
import { authenticate } from '../middleware/authenticate';

export const userRouter = Router();

// Get current user profile
userRouter.get('/me', authenticate, async (req: Request, res: Response) => {
  try {
    const result = await pool.query(
      'SELECT id, name, email, role, avatar_url, created_at FROM users WHERE id = $1',
      [(req as any).user.userId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    return res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all users (admin only)
userRouter.get('/', authenticate, async (req: Request, res: Response) => {
  const user = (req as any).user;
  if (user.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden' });
  }
  try {
    const result = await pool.query(
      'SELECT id, name, email, role, avatar_url, created_at FROM users ORDER BY created_at DESC'
    );
    return res.json(result.rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});
