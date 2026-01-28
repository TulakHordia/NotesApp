import express from 'express';
import { body, validationResult } from 'express-validator';
import pool from '../db/config.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Get all PowerShell scripts for user
router.get('/', async (req, res) => {
  try {
    const { category, is_favorite, search, limit = 100, offset = 0 } = req.query;

    let query = `
      SELECT * FROM powershell_scripts
      WHERE user_id = $1
    `;

    const params = [req.user.id];
    let paramCount = 2;

    if (category) {
      query += ` AND category = $${paramCount++}`;
      params.push(category);
    }

    if (is_favorite !== undefined) {
      query += ` AND is_favorite = $${paramCount++}`;
      params.push(is_favorite === 'true');
    }

    if (search) {
      query += ` AND (
        title ILIKE $${paramCount} OR
        description ILIKE $${paramCount} OR
        code ILIKE $${paramCount}
      )`;
      params.push(`%${search}%`);
      paramCount++;
    }

    query += `
      ORDER BY updated_at DESC
      LIMIT $${paramCount++} OFFSET $${paramCount++}
    `;

    params.push(limit, offset);

    const result = await pool.query(query, params);

    res.json(result.rows);
  } catch (error) {
    console.error('Get PowerShell scripts error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get single PowerShell script
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM powershell_scripts WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Script not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get PowerShell script error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get all categories for user
router.get('/meta/categories', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT DISTINCT category FROM powershell_scripts
       WHERE user_id = $1 AND category IS NOT NULL
       ORDER BY category`,
      [req.user.id]
    );

    res.json(result.rows.map(row => row.category));
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create PowerShell script
router.post(
  '/',
  [
    body('title').trim().notEmpty().isLength({ max: 255 }),
    body('code').notEmpty(),
    body('description').optional().trim(),
    body('category').optional().trim().isLength({ max: 100 }),
    body('tags').optional().isArray(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, code, description, category, tags } = req.body;

    try {
      const result = await pool.query(
        `INSERT INTO powershell_scripts (user_id, title, code, description, category, tags)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING *`,
        [req.user.id, title, code, description || null, category || null, tags || null]
      );

      res.status(201).json(result.rows[0]);
    } catch (error) {
      console.error('Create PowerShell script error:', error);
      res.status(500).json({ error: 'Server error' });
    }
  }
);

// Update PowerShell script
router.put(
  '/:id',
  [
    body('title').optional().trim().isLength({ max: 255 }),
    body('code').optional(),
    body('description').optional().trim(),
    body('category').optional().trim().isLength({ max: 100 }),
    body('tags').optional().isArray(),
    body('is_favorite').optional().isBoolean(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, code, description, category, tags, is_favorite } = req.body;
    const updates = [];
    const values = [];
    let paramCount = 1;

    if (title !== undefined) {
      updates.push(`title = $${paramCount++}`);
      values.push(title);
    }
    if (code !== undefined) {
      updates.push(`code = $${paramCount++}`);
      values.push(code);
    }
    if (description !== undefined) {
      updates.push(`description = $${paramCount++}`);
      values.push(description);
    }
    if (category !== undefined) {
      updates.push(`category = $${paramCount++}`);
      values.push(category);
    }
    if (tags !== undefined) {
      updates.push(`tags = $${paramCount++}`);
      values.push(tags);
    }
    if (is_favorite !== undefined) {
      updates.push(`is_favorite = $${paramCount++}`);
      values.push(is_favorite);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    values.push(req.params.id, req.user.id);

    try {
      const result = await pool.query(
        `UPDATE powershell_scripts
         SET ${updates.join(', ')}
         WHERE id = $${paramCount++} AND user_id = $${paramCount++}
         RETURNING *`,
        values
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Script not found' });
      }

      res.json(result.rows[0]);
    } catch (error) {
      console.error('Update PowerShell script error:', error);
      res.status(500).json({ error: 'Server error' });
    }
  }
);

// Delete PowerShell script
router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM powershell_scripts WHERE id = $1 AND user_id = $2 RETURNING *',
      [req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Script not found' });
    }

    res.json({ message: 'Script deleted successfully' });
  } catch (error) {
    console.error('Delete PowerShell script error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
