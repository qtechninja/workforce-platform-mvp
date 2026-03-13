const db = require('../db');

const IntakeSubmission = {
  getAll({ status, region, careerStage, limit, offset } = {}) {
    let query = 'SELECT * FROM intake_submissions WHERE 1=1';
    const params = [];

    if (status) { query += ' AND status = ?'; params.push(status); }
    if (region) { query += ' AND region = ?'; params.push(region); }
    if (careerStage) { query += ' AND careerStage = ?'; params.push(careerStage); }

    query += ' ORDER BY createdAt DESC';

    if (limit) { query += ' LIMIT ?'; params.push(limit); }
    if (offset) { query += ' OFFSET ?'; params.push(offset); }

    return db.prepare(query).all(...params);
  },

  getById(id) {
    return db.prepare('SELECT * FROM intake_submissions WHERE id = ?').get(id);
  },

  create(data) {
    const result = db.prepare(`
      INSERT INTO intake_submissions (firstName, lastName, email, phone, careerStage, interests, educationLevel, region, participationHistory, permissions, segmentTags, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      data.firstName, data.lastName, data.email, data.phone || null,
      data.careerStage || null,
      typeof data.interests === 'string' ? data.interests : JSON.stringify(data.interests || []),
      data.educationLevel || null,
      data.region || null,
      typeof data.participationHistory === 'string' ? data.participationHistory : JSON.stringify(data.participationHistory || []),
      typeof data.permissions === 'string' ? data.permissions : JSON.stringify(data.permissions || {}),
      typeof data.segmentTags === 'string' ? data.segmentTags : JSON.stringify(data.segmentTags || []),
      data.status || 'new'
    );
    return IntakeSubmission.getById(result.lastInsertRowid);
  },

  update(id, fields) {
    const allowed = ['status', 'segmentTags', 'careerStage', 'region'];
    const updates = [];
    const values = [];
    for (const key of allowed) {
      if (fields[key] !== undefined) {
        updates.push(`${key} = ?`);
        values.push(typeof fields[key] === 'object' ? JSON.stringify(fields[key]) : fields[key]);
      }
    }
    if (updates.length === 0) return IntakeSubmission.getById(id);
    values.push(id);
    db.prepare(`UPDATE intake_submissions SET ${updates.join(', ')} WHERE id = ?`).run(...values);
    return IntakeSubmission.getById(id);
  },

  count(filters = {}) {
    let query = 'SELECT COUNT(*) as count FROM intake_submissions WHERE 1=1';
    const params = [];
    if (filters.status) { query += ' AND status = ?'; params.push(filters.status); }
    if (filters.region) { query += ' AND region = ?'; params.push(region); }
    return db.prepare(query).get(...params).count;
  },

  getByRegion() {
    return db.prepare(
      'SELECT region, COUNT(*) as count FROM intake_submissions GROUP BY region ORDER BY count DESC'
    ).all();
  },

  getByCareerStage() {
    return db.prepare(
      'SELECT careerStage, COUNT(*) as count FROM intake_submissions GROUP BY careerStage ORDER BY count DESC'
    ).all();
  },

  getByStatus() {
    return db.prepare(
      'SELECT status, COUNT(*) as count FROM intake_submissions GROUP BY status ORDER BY count DESC'
    ).all();
  },

  getMonthlyTrends() {
    return db.prepare(`
      SELECT strftime('%Y-%m', createdAt) as month, COUNT(*) as count
      FROM intake_submissions
      GROUP BY month
      ORDER BY month ASC
    `).all();
  }
};

module.exports = IntakeSubmission;
