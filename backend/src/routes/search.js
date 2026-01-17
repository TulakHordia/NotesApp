import express from 'express';
import pool from '../db/config.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticateToken);

// Search notes
router.get('/', async (req, res) => {
  const { q, limit = 50 } = req.query;

  if (!q || q.trim().length === 0) {
    return res.status(400).json({ error: 'Search query required' });
  }

  try {
    const searchQuery = q.trim();

    const result = await pool.query(
      `SELECT n.*,
        nb.name as notebook_name,
        nb.color as notebook_color,
        ts_rank(to_tsvector('english', n.title || ' ' || COALESCE(n.content_plain, '')),
                plainto_tsquery('english', $1)) as rank
      FROM notes n
      LEFT JOIN notebooks nb ON n.notebook_id = nb.id
      WHERE n.user_id = $2
        AND (
          to_tsvector('english', n.title || ' ' || COALESCE(n.content_plain, ''))
          @@ plainto_tsquery('english', $1)
          OR n.title ILIKE $3
        )
      ORDER BY rank DESC, n.updated_at DESC
      LIMIT $4`,
      [searchQuery, req.user.id, `%${searchQuery}%`, limit]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
