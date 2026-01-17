import express from 'express';
import { body, validationResult } from 'express-validator';
import pool from '../db/config.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Get all notebooks for user
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT n.*,
        (SELECT COUNT(*) FROM notes WHERE notebook_id = n.id) as note_count
       FROM notebooks n
       WHERE n.user_id = $1
       ORDER BY n.position, n.created_at`,
      [req.user.id]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Get notebooks error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get single notebook
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT n.*,
        (SELECT COUNT(*) FROM notes WHERE notebook_id = n.id) as note_count
       FROM notebooks n
       WHERE n.id = $1 AND n.user_id = $2`,
      [req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Notebook not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get notebook error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create notebook
router.post(
  '/',
  [
    body('name').trim().notEmpty().isLength({ max: 255 }),
    body('color').optional().matches(/^#[0-9A-F]{6}$/i),
    body('icon').optional().isLength({ max: 50 }),
    body('parent_id').optional().isInt()
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, color, icon, parent_id } = req.body;

    try {
      const result = await pool.query(
        `INSERT INTO notebooks (user_id, name, color, icon, parent_id)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [req.user.id, name, color || '#3B82F6', icon || 'folder', parent_id || null]
      );

      res.status(201).json(result.rows[0]);
    } catch (error) {
      console.error('Create notebook error:', error);
      res.status(500).json({ error: 'Server error' });
    }
  }
);

// Update notebook
router.put(
  '/:id',
  [
    body('name').optional().trim().notEmpty().isLength({ max: 255 }),
    body('color').optional().matches(/^#[0-9A-F]{6}$/i),
    body('icon').optional().isLength({ max: 50 }),
    body('parent_id').optional(),
    body('position').optional().isInt()
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, color, icon, parent_id, position } = req.body;
    const updates = [];
    const values = [];
    let paramCount = 1;

    if (name !== undefined) {
      updates.push(`name = $${paramCount++}`);
      values.push(name);
    }
    if (color !== undefined) {
      updates.push(`color = $${paramCount++}`);
      values.push(color);
    }
    if (icon !== undefined) {
      updates.push(`icon = $${paramCount++}`);
      values.push(icon);
    }
    if (parent_id !== undefined) {
      updates.push(`parent_id = $${paramCount++}`);
      values.push(parent_id);
    }
    if (position !== undefined) {
      updates.push(`position = $${paramCount++}`);
      values.push(position);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    values.push(req.params.id, req.user.id);

    try {
      const result = await pool.query(
        `UPDATE notebooks
         SET ${updates.join(', ')}
         WHERE id = $${paramCount++} AND user_id = $${paramCount++}
         RETURNING *`,
        values
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Notebook not found' });
      }

      res.json(result.rows[0]);
    } catch (error) {
      console.error('Update notebook error:', error);
      res.status(500).json({ error: 'Server error' });
    }
  }
);

// Delete notebook
router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM notebooks WHERE id = $1 AND user_id = $2 RETURNING *',
      [req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Notebook not found' });
    }

    res.json({ message: 'Notebook deleted successfully' });
  } catch (error) {
    console.error('Delete notebook error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
