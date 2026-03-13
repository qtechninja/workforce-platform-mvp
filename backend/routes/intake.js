const express = require('express');
const router = express.Router();
const IntakeSubmission = require('../models/IntakeSubmission');
const EngagementEvent = require('../models/EngagementEvent');
const { authMiddleware, adminOnly } = require('../middleware/auth');

// POST /api/intake/submit
router.post('/submit', (req, res) => {
  try {
    const { firstName, lastName, email, phone, careerStage, interests, educationLevel, region, participationHistory, permissions } = req.body;

    if (!firstName || !lastName || !email) {
      return res.status(400).json({ error: 'First name, last name, and email are required' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Invalid email address' });
    }

    // Auto-generate segment tags based on inputs
    const segmentTags = [];
    if (careerStage === 'exploring') segmentTags.push('exploring');
    if (careerStage === 'early-career') segmentTags.push('early-career');
    if (careerStage === 'career-change') segmentTags.push('career-changer');
    if (careerStage === 'returning') segmentTags.push('returning-worker');
    if (interests && interests.length > 0) {
      const interestList = Array.isArray(interests) ? interests : JSON.parse(interests);
      interestList.forEach(i => segmentTags.push(`${i.toLowerCase()}-interested`));
    }

    const submission = IntakeSubmission.create({
      firstName, lastName, email, phone,
      careerStage, interests, educationLevel,
      region, participationHistory, permissions,
      segmentTags
    });

    // Record engagement event
    EngagementEvent.create({
      submissionId: submission.id,
      eventType: 'form_complete',
      source: 'website',
      region: region || null,
      metadata: { page: 'intake' }
    });

    res.status(201).json({ data: submission });
  } catch (err) {
    console.error('Intake submit error:', err);
    res.status(500).json({ error: 'Failed to submit intake form' });
  }
});

// GET /api/intake/submissions
router.get('/submissions', authMiddleware, adminOnly, (req, res) => {
  try {
    const { status, region, careerStage } = req.query;
    const submissions = IntakeSubmission.getAll({ status, region, careerStage });
    res.json({ data: submissions });
  } catch (err) {
    console.error('Get submissions error:', err);
    res.status(500).json({ error: 'Failed to fetch submissions' });
  }
});

// GET /api/intake/submissions/:id
router.get('/submissions/:id', authMiddleware, adminOnly, (req, res) => {
  try {
    const submission = IntakeSubmission.getById(req.params.id);
    if (!submission) {
      return res.status(404).json({ error: 'Submission not found' });
    }
    res.json({ data: submission });
  } catch (err) {
    console.error('Get submission error:', err);
    res.status(500).json({ error: 'Failed to fetch submission' });
  }
});

module.exports = router;
