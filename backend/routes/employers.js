const express = require('express');
const router = express.Router();
const Employer = require('../models/Employer');
const User = require('../models/User');
const { authMiddleware, adminOnly } = require('../middleware/auth');

// GET /api/employers
router.get('/', authMiddleware, (req, res) => {
  try {
    const { accessStatus } = req.query;
    const employers = Employer.getAll({ accessStatus });
    res.json({ data: employers });
  } catch (err) {
    console.error('Get employers error:', err);
    res.status(500).json({ error: 'Failed to fetch employers' });
  }
});

// POST /api/employers/request-access
router.post('/request-access', (req, res) => {
  try {
    const { companyName, industry, contactName, contactEmail, region } = req.body;

    if (!companyName || !contactName || !contactEmail) {
      return res.status(400).json({ error: 'Company name, contact name, and contact email are required' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(contactEmail)) {
      return res.status(400).json({ error: 'Invalid email address' });
    }

    const employer = Employer.create({
      companyName,
      industry,
      contactName,
      contactEmail,
      region,
      accessStatus: 'pending'
    });

    res.status(201).json({ data: employer });
  } catch (err) {
    console.error('Request access error:', err);
    res.status(500).json({ error: 'Failed to request access' });
  }
});

// PUT /api/employers/:id/approve
router.put('/:id/approve', authMiddleware, adminOnly, (req, res) => {
  try {
    const employer = Employer.getById(req.params.id);
    if (!employer) {
      return res.status(404).json({ error: 'Employer not found' });
    }

    const updated = Employer.update(req.params.id, { accessStatus: 'approved' });

    // If the employer has a linked user, approve them too
    if (employer.userId) {
      User.update(employer.userId, { isApproved: 1 });
    }

    res.json({ data: updated });
  } catch (err) {
    console.error('Approve employer error:', err);
    res.status(500).json({ error: 'Failed to approve employer' });
  }
});

// GET /api/employers/:id
router.get('/:id', authMiddleware, (req, res) => {
  try {
    const employer = Employer.getById(req.params.id);
    if (!employer) {
      return res.status(404).json({ error: 'Employer not found' });
    }
    res.json({ data: employer });
  } catch (err) {
    console.error('Get employer error:', err);
    res.status(500).json({ error: 'Failed to fetch employer' });
  }
});

module.exports = router;
