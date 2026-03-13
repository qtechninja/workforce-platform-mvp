const db = require('../db');

const Job = {
  getAll({ status, region, careerPathway, employerId } = {}) {
    let query = `
      SELECT j.*, e.companyName as employerName
      FROM jobs j
      LEFT JOIN employers e ON j.employerId = e.id
      WHERE 1=1
    `;
    const params = [];

    if (status) { query += ' AND j.status = ?'; params.push(status); }
    if (region) { query += ' AND j.region = ?'; params.push(region); }
    if (careerPathway) { query += ' AND j.careerPathway = ?'; params.push(careerPathway); }
    if (employerId) { query += ' AND j.employerId = ?'; params.push(employerId); }

    query += ' ORDER BY j.postedAt DESC';
    return db.prepare(query).all(...params);
  },

  getById(id) {
    return db.prepare(`
      SELECT j.*, e.companyName as employerName
      FROM jobs j
      LEFT JOIN employers e ON j.employerId = e.id
      WHERE j.id = ?
    `).get(id);
  },

  create(data) {
    const result = db.prepare(`
      INSERT INTO jobs (employerId, title, description, location, region, careerPathway, requirements, salaryRange, status, expiresAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      data.employerId, data.title, data.description || null,
      data.location || null, data.region || null, data.careerPathway || null,
      data.requirements || null, data.salaryRange || null,
      data.status || 'active', data.expiresAt || null
    );
    return Job.getById(result.lastInsertRowid);
  },

  update(id, fields) {
    const allowed = ['title', 'description', 'location', 'region', 'careerPathway', 'requirements', 'salaryRange', 'status', 'expiresAt'];
    const updates = [];
    const values = [];
    for (const key of allowed) {
      if (fields[key] !== undefined) {
        updates.push(`${key} = ?`);
        values.push(fields[key]);
      }
    }
    if (updates.length === 0) return Job.getById(id);
    values.push(id);
    db.prepare(`UPDATE jobs SET ${updates.join(', ')} WHERE id = ?`).run(...values);
    return Job.getById(id);
  },

  delete(id) {
    db.prepare('DELETE FROM jobs WHERE id = ?').run(id);
  },

  getApplicants(jobId) {
    return db.prepare(`
      SELECT p.*, i.firstName, i.lastName, i.email, i.careerStage, i.region as candidateRegion
      FROM placements p
      JOIN intake_submissions i ON p.submissionId = i.id
      WHERE p.jobId = ?
      ORDER BY p.createdAt DESC
    `).all(jobId);
  },

  countByEmployer(employerId) {
    return db.prepare('SELECT COUNT(*) as count FROM jobs WHERE employerId = ?').get(employerId).count;
  }
};

module.exports = Job;
