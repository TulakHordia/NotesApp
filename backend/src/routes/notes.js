import express from 'express';
import { body, validationResult } from 'express-validator';
import pool from '../db/config.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Get all notes for user
router.get('/', async (req, res) => {
  try {
    const { notebook_id, is_favorite, is_archived, limit = 100, offset = 0 } = req.query;

    let query = `
      SELECT n.*,
        nb.name as notebook_name,
        nb.color as notebook_color,
        ARRAY_AGG(DISTINCT t.name) FILTER (WHERE t.name IS NOT NULL) as tags
      FROM notes n
      LEFT JOIN notebooks nb ON n.notebook_id = nb.id
      LEFT JOIN note_tags nt ON n.id = nt.note_id
      LEFT JOIN tags t ON nt.tag_id = t.id
      WHERE n.user_id = $1
    `;

    const params = [req.user.id];
    let paramCount = 2;

    if (notebook_id) {
      query += ` AND n.notebook_id = $${paramCount++}`;
      params.push(notebook_id);
    }

    if (is_favorite !== undefined) {
      query += ` AND n.is_favorite = $${paramCount++}`;
      params.push(is_favorite === 'true');
    }

    if (is_archived !== undefined) {
      query += ` AND n.is_archived = $${paramCount++}`;
      params.push(is_archived === 'true');
    }

    query += `
      GROUP BY n.id, nb.name, nb.color
      ORDER BY n.updated_at DESC
      LIMIT $${paramCount++} OFFSET $${paramCount++}
    `;

    params.push(limit, offset);

    const result = await pool.query(query, params);

    res.json(result.rows);
  } catch (error) {
    console.error('Get notes error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get single note
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT n.*,
        nb.name as notebook_name,
        nb.color as notebook_color,
        ARRAY_AGG(DISTINCT jsonb_build_object('id', t.id, 'name', t.name, 'color', t.color))
          FILTER (WHERE t.id IS NOT NULL) as tags,
        ARRAY_AGG(DISTINCT jsonb_build_object('id', a.id, 'filename', a.original_filename,
          'file_path', a.file_path, 'file_size', a.file_size, 'mime_type', a.mime_type))
          FILTER (WHERE a.id IS NOT NULL) as attachments
      FROM notes n
      LEFT JOIN notebooks nb ON n.notebook_id = nb.id
      LEFT JOIN note_tags nt ON n.id = nt.note_id
      LEFT JOIN tags t ON nt.tag_id = t.id
      LEFT JOIN attachments a ON n.id = a.note_id
      WHERE n.id = $1 AND n.user_id = $2
      GROUP BY n.id, nb.name, nb.color`,
      [req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Note not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get note error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create note
router.post(
  '/',
  [
    body('title').optional().trim().isLength({ max: 255 }),
    body('content').optional(),
    body('notebook_id').optional().isInt()
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, content, notebook_id } = req.body;

    // Extract plain text from HTML content for search
    const contentPlain = content
      ? content.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
      : '';

    try {
      const result = await pool.query(
        `INSERT INTO notes (user_id, title, content, content_plain, notebook_id)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [req.user.id, title || 'Untitled', content || '', contentPlain, notebook_id || null]
      );

      res.status(201).json(result.rows[0]);
    } catch (error) {
      console.error('Create note error:', error);
      res.status(500).json({ error: 'Server error' });
    }
  }
);

// Update note
router.put(
  '/:id',
  [
    body('title').optional().trim().isLength({ max: 255 }),
    body('content').optional(),
    body('notebook_id').optional(),
    body('is_favorite').optional().isBoolean(),
    body('is_archived').optional().isBoolean()
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, content, notebook_id, is_favorite, is_archived } = req.body;
    const updates = [];
    const values = [];
    let paramCount = 1;

    if (title !== undefined) {
      updates.push(`title = $${paramCount++}`);
      values.push(title);
    }
    if (content !== undefined) {
      updates.push(`content = $${paramCount++}`);
      values.push(content);

      const contentPlain = content.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
      updates.push(`content_plain = $${paramCount++}`);
      values.push(contentPlain);
    }
    if (notebook_id !== undefined) {
      updates.push(`notebook_id = $${paramCount++}`);
      values.push(notebook_id);
    }
    if (is_favorite !== undefined) {
      updates.push(`is_favorite = $${paramCount++}`);
      values.push(is_favorite);
    }
    if (is_archived !== undefined) {
      updates.push(`is_archived = $${paramCount++}`);
      values.push(is_archived);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    values.push(req.params.id, req.user.id);

    try {
      const result = await pool.query(
        `UPDATE notes
         SET ${updates.join(', ')}
         WHERE id = $${paramCount++} AND user_id = $${paramCount++}
         RETURNING *`,
        values
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Note not found' });
      }

      res.json(result.rows[0]);
    } catch (error) {
      console.error('Update note error:', error);
      res.status(500).json({ error: 'Server error' });
    }
  }
);

// Delete note
router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM notes WHERE id = $1 AND user_id = $2 RETURNING *',
      [req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Note not found' });
    }

    res.json({ message: 'Note deleted successfully' });
  } catch (error) {
    console.error('Delete note error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
