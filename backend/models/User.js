const db = require('../db');
const crypto = require('crypto');

const SALT = 'workforce-mvp-2024';

function hashPassword(password) {
  return crypto.createHash('sha256').update(SALT + password).digest('hex');
}

function generateToken() {
  return crypto.randomBytes(32).toString('hex');
}

const User = {
  getAll() {
    return db.prepare(
      'SELECT id, email, role, name, organization, region, isApproved, createdAt, updatedAt FROM users ORDER BY createdAt DESC'
    ).all();
  },

  getById(id) {
    return db.prepare(
      'SELECT id, email, role, name, organization, region, isApproved, createdAt, updatedAt FROM users WHERE id = ?'
    ).get(id);
  },

  getByEmail(email) {
    return db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  },

  create({ email, password, role = 'user', name, organization, region }) {
    const passwordHash = hashPassword(password);
    const result = db.prepare(
      'INSERT INTO users (email, passwordHash, role, name, organization, region) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(email, passwordHash, role, name, organization || null, region || null);
    return User.getById(result.lastInsertRowid);
  },

  update(id, fields) {
    const allowed = ['name', 'organization', 'region', 'isApproved', 'role'];
    const updates = [];
    const values = [];
    for (const key of allowed) {
      if (fields[key] !== undefined) {
        updates.push(`${key} = ?`);
        values.push(fields[key]);
      }
    }
    if (updates.length === 0) return User.getById(id);
    updates.push("updatedAt = datetime('now')");
    values.push(id);
    db.prepare(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`).run(...values);
    return User.getById(id);
  },

  verifyPassword(user, password) {
    return user.passwordHash === hashPassword(password);
  },

  createSession(userId) {
    const token = generateToken();
    db.prepare('INSERT INTO sessions (token, userId) VALUES (?, ?)').run(token, userId);
    return token;
  },

  deleteSession(token) {
    db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
  },

  hashPassword
};

module.exports = User;
