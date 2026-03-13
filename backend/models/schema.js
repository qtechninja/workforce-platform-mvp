const db = require('../db');

function initializeDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      passwordHash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user',
      name TEXT NOT NULL,
      organization TEXT,
      region TEXT,
      isApproved INTEGER DEFAULT 1,
      createdAt TEXT DEFAULT (datetime('now')),
      updatedAt TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      token TEXT UNIQUE NOT NULL,
      userId INTEGER NOT NULL,
      createdAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS intake_submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      firstName TEXT NOT NULL,
      lastName TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      careerStage TEXT,
      interests TEXT,
      educationLevel TEXT,
      region TEXT,
      participationHistory TEXT,
      permissions TEXT,
      segmentTags TEXT,
      status TEXT DEFAULT 'new',
      createdAt TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS employers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER,
      companyName TEXT NOT NULL,
      industry TEXT,
      contactName TEXT,
      contactEmail TEXT,
      region TEXT,
      accessStatus TEXT DEFAULT 'pending',
      engagementScore INTEGER DEFAULT 0,
      createdAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      employerId INTEGER NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      location TEXT,
      region TEXT,
      careerPathway TEXT,
      requirements TEXT,
      salaryRange TEXT,
      status TEXT DEFAULT 'active',
      postedAt TEXT DEFAULT (datetime('now')),
      expiresAt TEXT,
      createdAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (employerId) REFERENCES employers(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS placements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      submissionId INTEGER,
      jobId INTEGER,
      employerId INTEGER,
      status TEXT DEFAULT 'placed',
      placedAt TEXT DEFAULT (datetime('now')),
      outcome TEXT,
      createdAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (submissionId) REFERENCES intake_submissions(id),
      FOREIGN KEY (jobId) REFERENCES jobs(id),
      FOREIGN KEY (employerId) REFERENCES employers(id)
    );

    CREATE TABLE IF NOT EXISTS content_blocks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      section TEXT NOT NULL,
      pathway TEXT,
      title TEXT NOT NULL,
      body TEXT,
      mediaUrl TEXT,
      sortOrder INTEGER DEFAULT 0,
      isPublished INTEGER DEFAULT 1,
      updatedBy INTEGER,
      createdAt TEXT DEFAULT (datetime('now')),
      updatedAt TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS engagement_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER,
      submissionId INTEGER,
      eventType TEXT NOT NULL,
      source TEXT,
      region TEXT,
      metadata TEXT,
      createdAt TEXT DEFAULT (datetime('now'))
    );
  `);
}

module.exports = { initializeDatabase };
