const express = require('express');
const router = express.Router();
const db = require('../db');
const { authMiddleware, adminOnly } = require('../middleware/auth');

// GET /api/dashboard/stats
router.get('/stats', authMiddleware, adminOnly, (req, res) => {
  try {
    const totalSubmissions = db.prepare('SELECT COUNT(*) as count FROM intake_submissions').get().count;
    const totalJobs = db.prepare('SELECT COUNT(*) as count FROM jobs').get().count;
    const activeJobs = db.prepare("SELECT COUNT(*) as count FROM jobs WHERE status = 'active'").get().count;
    const totalEmployers = db.prepare('SELECT COUNT(*) as count FROM employers').get().count;
    const approvedEmployers = db.prepare("SELECT COUNT(*) as count FROM employers WHERE accessStatus = 'approved'").get().count;
    const totalPlacements = db.prepare('SELECT COUNT(*) as count FROM placements').get().count;
    const confirmedPlacements = db.prepare("SELECT COUNT(*) as count FROM placements WHERE status = 'confirmed'").get().count;

    const thisMonth = new Date().toISOString().slice(0, 7);
    const newLeadsThisMonth = db.prepare(
      "SELECT COUNT(*) as count FROM intake_submissions WHERE strftime('%Y-%m', createdAt) = ?"
    ).get(thisMonth).count;
    const placementsThisMonth = db.prepare(
      "SELECT COUNT(*) as count FROM placements WHERE strftime('%Y-%m', placedAt) = ?"
    ).get(thisMonth).count;

    res.json({
      data: {
        totalSubmissions,
        totalJobs,
        activeJobs,
        totalEmployers,
        approvedEmployers,
        totalPlacements,
        confirmedPlacements,
        newLeadsThisMonth,
        placementsThisMonth
      }
    });
  } catch (err) {
    console.error('Dashboard stats error:', err);
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
});

// GET /api/dashboard/pipeline
router.get('/pipeline', authMiddleware, adminOnly, (req, res) => {
  try {
    const pipeline = db.prepare(`
      SELECT status, COUNT(*) as count
      FROM intake_submissions
      GROUP BY status
      ORDER BY CASE status
        WHEN 'new' THEN 1
        WHEN 'reviewed' THEN 2
        WHEN 'qualified' THEN 3
        WHEN 'matched' THEN 4
        WHEN 'placed' THEN 5
        ELSE 6
      END
    `).all();

    res.json({ data: pipeline });
  } catch (err) {
    console.error('Dashboard pipeline error:', err);
    res.status(500).json({ error: 'Failed to fetch pipeline data' });
  }
});

// GET /api/dashboard/engagement-by-region
router.get('/engagement-by-region', authMiddleware, adminOnly, (req, res) => {
  try {
    const data = db.prepare(`
      SELECT region, COUNT(*) as count
      FROM intake_submissions
      WHERE region IS NOT NULL
      GROUP BY region
      ORDER BY count DESC
    `).all();

    res.json({ data });
  } catch (err) {
    console.error('Engagement by region error:', err);
    res.status(500).json({ error: 'Failed to fetch engagement by region' });
  }
});

// GET /api/dashboard/engagement-by-stage
router.get('/engagement-by-stage', authMiddleware, adminOnly, (req, res) => {
  try {
    const data = db.prepare(`
      SELECT careerStage, COUNT(*) as count
      FROM intake_submissions
      WHERE careerStage IS NOT NULL
      GROUP BY careerStage
      ORDER BY count DESC
    `).all();

    res.json({ data });
  } catch (err) {
    console.error('Engagement by stage error:', err);
    res.status(500).json({ error: 'Failed to fetch engagement by stage' });
  }
});

module.exports = router;
