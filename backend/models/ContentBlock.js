const db = require('../db');

const ContentBlock = {
  getBySection(section) {
    return db.prepare(
      'SELECT * FROM content_blocks WHERE section = ? AND isPublished = 1 ORDER BY sortOrder ASC'
    ).all(section);
  },

  getById(id) {
    return db.prepare('SELECT * FROM content_blocks WHERE id = ?').get(id);
  },

  create(data) {
    const result = db.prepare(`
      INSERT INTO content_blocks (section, pathway, title, body, mediaUrl, sortOrder, isPublished, updatedBy)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      data.section, data.pathway || null, data.title, data.body || null,
      data.mediaUrl || null, data.sortOrder || 0,
      data.isPublished !== undefined ? data.isPublished : 1,
      data.updatedBy || null
    );
    return ContentBlock.getById(result.lastInsertRowid);
  },

  update(id, fields) {
    const allowed = ['title', 'body', 'mediaUrl', 'sortOrder', 'isPublished', 'pathway', 'updatedBy'];
    const updates = [];
    const values = [];
    for (const key of allowed) {
      if (fields[key] !== undefined) {
        updates.push(`${key} = ?`);
        values.push(fields[key]);
      }
    }
    if (updates.length === 0) return ContentBlock.getById(id);
    updates.push("updatedAt = datetime('now')");
    values.push(id);
    db.prepare(`UPDATE content_blocks SET ${updates.join(', ')} WHERE id = ?`).run(...values);
    return ContentBlock.getById(id);
  },

  delete(id) {
    db.prepare('DELETE FROM content_blocks WHERE id = ?').run(id);
  }
};

module.exports = ContentBlock;
