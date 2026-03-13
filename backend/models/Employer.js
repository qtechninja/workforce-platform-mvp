const db = require('../db');

const Employer = {
  getAll({ accessStatus } = {}) {
    let query = 'SELECT * FROM employers WHERE 1=1';
    const params = [];
    if (accessStatus) { query += ' AND accessStatus = ?'; params.push(accessStatus); }
    query += ' ORDER BY createdAt DESC';
    return db.prepare(query).all(...params);
  },

  getById(id) {
    return db.prepare('SELECT * FROM employers WHERE id = ?').get(id);
  },

  getByUserId(userId) {
    return db.prepare('SELECT * FROM employers WHERE userId = ?').get(userId);
  },

  create(data) {
    const result = db.prepare(`
      INSERT INTO employers (userId, companyName, industry, contactName, contactEmail, region, accessStatus, engagementScore)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      data.userId || null, data.companyName, data.industry || null,
      data.contactName || null, data.contactEmail || null,
      data.region || null, data.accessStatus || 'pending',
      data.engagementScore || 0
    );
    return Employer.getById(result.lastInsertRowid);
  },

  update(id, fields) {
    const allowed = ['companyName', 'industry', 'contactName', 'contactEmail', 'region', 'accessStatus', 'engagementScore'];
    const updates = [];
    const values = [];
    for (const key of allowed) {
      if (fields[key] !== undefined) {
        updates.push(`${key} = ?`);
        values.push(fields[key]);
      }
    }
    if (updates.length === 0) return Employer.getById(id);
    values.push(id);
    db.prepare(`UPDATE employers SET ${updates.join(', ')} WHERE id = ?`).run(...values);
    return Employer.getById(id);
  },

  count() {
    return db.prepare('SELECT COUNT(*) as count FROM employers').get().count;
  },

  countByStatus() {
    return db.prepare(
      'SELECT accessStatus, COUNT(*) as count FROM employers GROUP BY accessStatus'
    ).all();
  }
};

module.exports = Employer;
