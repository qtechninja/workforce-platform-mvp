const db = require('../db');

const EngagementEvent = {
  getAll({ eventType, region, limit } = {}) {
    let query = 'SELECT * FROM engagement_events WHERE 1=1';
    const params = [];
    if (eventType) { query += ' AND eventType = ?'; params.push(eventType); }
    if (region) { query += ' AND region = ?'; params.push(region); }
    query += ' ORDER BY createdAt DESC';
    if (limit) { query += ' LIMIT ?'; params.push(limit); }
    return db.prepare(query).all(...params);
  },

  create(data) {
    const result = db.prepare(`
      INSERT INTO engagement_events (userId, submissionId, eventType, source, region, metadata)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      data.userId || null, data.submissionId || null,
      data.eventType, data.source || null, data.region || null,
      typeof data.metadata === 'string' ? data.metadata : JSON.stringify(data.metadata || {})
    );
    return db.prepare('SELECT * FROM engagement_events WHERE id = ?').get(result.lastInsertRowid);
  },

  getByRegion() {
    return db.prepare(
      'SELECT region, COUNT(*) as count FROM engagement_events WHERE region IS NOT NULL GROUP BY region ORDER BY count DESC'
    ).all();
  },

  getByType() {
    return db.prepare(
      'SELECT eventType, COUNT(*) as count FROM engagement_events GROUP BY eventType ORDER BY count DESC'
    ).all();
  },

  getMonthlyTrends() {
    return db.prepare(`
      SELECT strftime('%Y-%m', createdAt) as month, eventType, COUNT(*) as count
      FROM engagement_events
      GROUP BY month, eventType
      ORDER BY month ASC
    `).all();
  }
};

module.exports = EngagementEvent;
