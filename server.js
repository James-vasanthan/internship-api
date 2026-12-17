const express = require('express');
const { db, initDatabase } = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

/**
 * Parses a positive integer ID from route params.
 * Returns null if the value is not a valid positive integer.
 */
function parseId(rawId) {
  if (!/^\d+$/.test(rawId)) {
    return null;
  }
  const id = Number(rawId);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

/**
 * Parses pagination query parameters (`page` and `limit`).
 */
function parsePagination(query) {
  const pageRaw = query.page;
  const limitRaw = query.limit;

  const page = pageRaw === undefined ? 1 : Number(pageRaw);
  const limit = limitRaw === undefined ? 10 : Number(limitRaw);

  if (!Number.isInteger(page) || page < 1) {
    return { error: 'page must be a positive integer' };
  }
  if (!Number.isInteger(limit) || limit < 1) {
    return { error: 'limit must be a positive integer' };
  }

  return { page, limit };
}

/**
 * Validates and normalizes the request body for creating/updating an internship.
 */
function validateInternshipInput(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Request body must be a JSON object' };
  }

  const requiredStringFields = ['title', 'company', 'location', 'duration'];
  const cleaned = {};

  for (const field of requiredStringFields) {
    const value = body[field];
    if (typeof value !== 'string' || value.trim() === '') {
      return { error: `${field} is required and must be a non-empty string` };
    }
    cleaned[field] = value.trim();
  }

  if (body.stipend === undefined || body.stipend === null) {
    return { error: 'stipend is required and must be a number' };
  }
  if (typeof body.stipend !== 'number' || !Number.isFinite(body.stipend)) {
    return { error: 'stipend must be a number' };
  }
  if (body.stipend < 0) {
    return { error: 'stipend must be a non-negative number' };
  }
  cleaned.stipend = body.stipend;

  if (body.skills === undefined || body.skills === null) {
    cleaned.skills = '';
  } else if (typeof body.skills === 'string') {
    cleaned.skills = body.skills.trim();
  } else if (
    Array.isArray(body.skills) &&
    body.skills.every((item) => typeof item === 'string')
  ) {
    cleaned.skills = body.skills
      .map((item) => item.trim())
      .filter(Boolean)
      .join(', ');
  } else {
    return { error: 'skills must be a string or an array of strings' };
  }

  return { data: cleaned };
}

// GET /api/internships - List internships with pagination
app.get('/api/internships', (req, res) => {
  const pagination = parsePagination(req.query);
  if (pagination.error) {
    return res.status(400).json({ error: pagination.error });
  }

  const { page, limit } = pagination;
  const offset = (page - 1) * limit;

  const { total } = db.prepare('SELECT COUNT(*) AS total FROM internships').get();
  const internships = db
    .prepare('SELECT * FROM internships ORDER BY id ASC LIMIT ? OFFSET ?')
    .all(limit, offset);

  return res.status(200).json({
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
    data: internships,
  });
});

// GET /api/internships/:id - Get a single internship by ID
app.get('/api/internships/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: 'Invalid internship ID' });
  }

  const internship = db.prepare('SELECT * FROM internships WHERE id = ?').get(id);
  if (!internship) {
    return res.status(404).json({ error: 'Internship not found' });
  }

  return res.status(200).json(internship);
});

// POST /api/internships - Create a new internship
app.post('/api/internships', (req, res) => {
  const validation = validateInternshipInput(req.body);
  if (validation.error) {
    return res.status(400).json({ error: validation.error });
  }

  const { title, company, location, stipend, duration, skills } = validation.data;

  const result = db
    .prepare(
      `INSERT INTO internships (title, company, location, stipend, duration, skills)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(title, company, location, stipend, duration, skills);

  const created = db
    .prepare('SELECT * FROM internships WHERE id = ?')
    .get(result.lastInsertRowid);

  return res.status(201).json(created);
});

// PUT /api/internships/:id - Update an existing internship
app.put('/api/internships/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: 'Invalid internship ID' });
  }

  const existing = db.prepare('SELECT * FROM internships WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Internship not found' });
  }

  const validation = validateInternshipInput(req.body);
  if (validation.error) {
    return res.status(400).json({ error: validation.error });
  }

  const { title, company, location, stipend, duration, skills } = validation.data;

  db.prepare(
    `UPDATE internships
     SET title = ?, company = ?, location = ?, stipend = ?, duration = ?, skills = ?
     WHERE id = ?`
  ).run(title, company, location, stipend, duration, skills, id);

  const updated = db.prepare('SELECT * FROM internships WHERE id = ?').get(id);
  return res.status(200).json(updated);
});

// DELETE /api/internships/:id - Delete an internship
app.delete('/api/internships/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: 'Invalid internship ID' });
  }

  const existing = db.prepare('SELECT * FROM internships WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Internship not found' });
  }

  db.prepare('DELETE FROM internships WHERE id = ?').run(id);
  return res.status(200).json({ message: 'Internship deleted successfully' });
});

// Handle invalid JSON bodies cleanly
app.use((err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON in request body' });
  }
  return next(err);
});

// Fallback for unknown routes
app.use((req, res) => {
  return res.status(404).json({ error: 'Endpoint not found' });
});

// Initialize SQLite database, table, and seed data before listening
initDatabase();

app.listen(PORT, () => {
  console.log(`Internship API server running at http://localhost:${PORT}`);
});
