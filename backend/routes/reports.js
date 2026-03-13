const express = require('express');
const router = express.Router();
const Placement = require('../models/Placement');
const IntakeSubmission = require('../models/IntakeSubmission');
const EngagementEvent = require('../models/EngagementEvent');
const db = require('../db');
const { authMiddleware, adminOnly } = require('../middleware/auth');

// GET /api/reports/placements
router.get('/placements', authMiddleware, adminOnly, (req, res) => {
  try {
    const { status } = req.query;
    const placements = Placement.getAll({ status });
    res.json({ data: placements });
  } catch (err) {
    console.error('Report placements error:', err);
    res.status(500).json({ error: 'Failed to fetch placement report' });
  }
});

// GET /api/reports/trends
router.get('/trends', authMiddleware, adminOnly, (req, res) => {
  try {
    const submissionTrends = IntakeSubmission.getMonthlyTrends();
    const placementTrends = Placement.getMonthlyTrends();
    const eventTrends = EngagementEvent.getMonthlyTrends();

    // Merge into unified monthly data
    const months = new Set();
    submissionTrends.forEach(t => months.add(t.month));
    placementTrends.forEach(t => months.add(t.month));

    const trends = Array.from(months).sort().map(month => ({
      month,
      submissions: submissionTrends.find(t => t.month === month)?.count || 0,
      placements: placementTrends.find(t => t.month === month)?.count || 0
    }));

    res.json({ data: { trends, eventTrends } });
  } catch (err) {
    console.error('Report trends error:', err);
    res.status(500).json({ error: 'Failed to fetch trends' });
  }
});

// GET /api/reports/export?format=csv
router.get('/export', authMiddleware, adminOnly, (req, res) => {
  try {
    const format = req.query.format || 'csv';
    const type = req.query.type || 'placements';

    if (format !== 'csv') {
      return res.status(400).json({ error: 'Only CSV format is supported' });
    }

    let rows, headers;

    if (type === 'placements') {
      rows = Placement.getAll({});
      headers = ['ID', 'Candidate', 'Email', 'Job Title', 'Employer', 'Status', 'Placed At', 'Outcome'];
      const csvRows = rows.map(r => [
        r.id,
        `${r.firstName} ${r.lastName}`,
        r.candidateEmail,
        r.jobTitle,
        r.employerName,
        r.status,
        r.placedAt,
        r.outcome || ''
      ]);
      const csv = [headers.join(','), ...csvRows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))].join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="placements-report.csv"');
      return res.send(csv);
    }

    if (type === 'submissions') {
      rows = IntakeSubmission.getAll({});
      headers = ['ID', 'First Name', 'Last Name', 'Email', 'Phone', 'Career Stage', 'Education', 'Region', 'Status', 'Created At'];
      const csvRows = rows.map(r => [
        r.id, r.firstName, r.lastName, r.email, r.phone || '',
        r.careerStage || '', r.educationLevel || '', r.region || '',
        r.status, r.createdAt
      ]);
      const csv = [headers.join(','), ...csvRows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))].join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="submissions-report.csv"');
      return res.send(csv);
    }

    if (type === 'engagement') {
      const events = EngagementEvent.getAll({});
      headers = ['ID', 'Event Type', 'Source', 'Region', 'Created At'];
      const csvRows = events.map(r => [
        r.id, r.eventType, r.source || '', r.region || '', r.createdAt
      ]);
      const csv = [headers.join(','), ...csvRows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))].join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="engagement-report.csv"');
      return res.send(csv);
    }

    res.status(400).json({ error: 'Invalid report type. Use: placements, submissions, or engagement' });
  } catch (err) {
    console.error('Report export error:', err);
    res.status(500).json({ error: 'Failed to export report' });
  }
});

module.exports = router;
