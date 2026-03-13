const db = require('../db');

const Placement = {
  getAll({ status, employerId } = {}) {
    let query = `
      SELECT p.*, i.firstName, i.lastName, i.email as candidateEmail, i.careerStage,
             j.title as jobTitle, j.location as jobLocation,
             e.companyName as employerName
      FROM placements p
      LEFT JOIN intake_submissions i ON p.submissionId = i.id
      LEFT JOIN jobs j ON p.jobId = j.id
      LEFT JOIN employers e ON p.employerId = e.id
      WHERE 1=1
    `;
    const params = [];
    if (status) { query += ' AND p.status = ?'; params.push(status); }
    if (employerId) { query += ' AND p.employerId = ?'; params.push(employerId); }
    query += ' ORDER BY p.placedAt DESC';
    return db.prepare(query).all(...params);
  },

  getById(id) {
    return db.prepare(`
      SELECT p.*, i.firstName, i.lastName, i.email as candidateEmail,
             j.title as jobTitle, e.companyName as employerName
      FROM placements p
      LEFT JOIN intake_submissions i ON p.submissionId = i.id
      LEFT JOIN jobs j ON p.jobId = j.id
      LEFT JOIN employers e ON p.employerId = e.id
      WHERE p.id = ?
    `).get(id);
  },

  create(data) {
    const result = db.prepare(`
      INSERT INTO placements (submissionId, jobId, employerId, status, placedAt, outcome)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      data.submissionId, data.jobId, data.employerId,
      data.status || 'placed', data.placedAt || new Date().toISOString(),
      data.outcome || null
    );
    return Placement.getById(result.lastInsertRowid);
  },

  update(id, fields) {
    const allowed = ['status', 'outcome', 'placedAt'];
    const updates = [];
    const values = [];
    for (const key of allowed) {
      if (fields[key] !== undefined) {
        updates.push(`${key} = ?`);
        values.push(fields[key]);
      }
    }
    if (updates.length === 0) return Placement.getById(id);
    values.push(id);
    db.prepare(`UPDATE placements SET ${updates.join(', ')} WHERE id = ?`).run(...values);
    return Placement.getById(id);
  },

  count() {
    return db.prepare('SELECT COUNT(*) as count FROM placements').get().count;
  },

  getMonthlyTrends() {
    return db.prepare(`
      SELECT strftime('%Y-%m', placedAt) as month, COUNT(*) as count
      FROM placements
      GROUP BY month
      ORDER BY month ASC
    `).all();
  },

  getByOutcome() {
    return db.prepare(
      'SELECT outcome, COUNT(*) as count FROM placements GROUP BY outcome ORDER BY count DESC'
    ).all();
  }
};

module.exports = Placement;
