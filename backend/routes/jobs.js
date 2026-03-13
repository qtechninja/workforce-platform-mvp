const express = require('express');
const router = express.Router();
const Job = require('../models/Job');
const Employer = require('../models/Employer');
const { authMiddleware, employerOrAdmin } = require('../middleware/auth');

// GET /api/jobs
router.get('/', (req, res) => {
  try {
    const { status, region, careerPathway, employerId } = req.query;
    const jobs = Job.getAll({ status, region, careerPathway, employerId });
    res.json({ data: jobs });
  } catch (err) {
    console.error('Get jobs error:', err);
    res.status(500).json({ error: 'Failed to fetch jobs' });
  }
});

// GET /api/jobs/:id
router.get('/:id', (req, res) => {
  try {
    const job = Job.getById(req.params.id);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }
    res.json({ data: job });
  } catch (err) {
    console.error('Get job error:', err);
    res.status(500).json({ error: 'Failed to fetch job' });
  }
});

// POST /api/jobs
router.post('/', authMiddleware, employerOrAdmin, (req, res) => {
  try {
    const { title, description, location, region, careerPathway, requirements, salaryRange, expiresAt } = req.body;

    if (!title) {
      return res.status(400).json({ error: 'Job title is required' });
    }

    // Find employer for this user
    let employerId = req.body.employerId;
    if (!employerId && req.user.role === 'employer') {
      const employer = Employer.getByUserId(req.user.id);
      if (!employer) {
        return res.status(400).json({ error: 'No employer profile found for this user' });
      }
      employerId = employer.id;
    }

    if (!employerId) {
      return res.status(400).json({ error: 'Employer ID is required' });
    }

    const job = Job.create({
      employerId, title, description, location, region,
      careerPathway, requirements, salaryRange, expiresAt
    });

    res.status(201).json({ data: job });
  } catch (err) {
    console.error('Create job error:', err);
    res.status(500).json({ error: 'Failed to create job' });
  }
});

// PUT /api/jobs/:id
router.put('/:id', authMiddleware, employerOrAdmin, (req, res) => {
  try {
    const existing = Job.getById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Job not found' });
    }

    const job = Job.update(req.params.id, req.body);
    res.json({ data: job });
  } catch (err) {
    console.error('Update job error:', err);
    res.status(500).json({ error: 'Failed to update job' });
  }
});

// GET /api/jobs/:id/applicants
router.get('/:id/applicants', authMiddleware, employerOrAdmin, (req, res) => {
  try {
    const job = Job.getById(req.params.id);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }
    const applicants = Job.getApplicants(req.params.id);
    res.json({ data: applicants });
  } catch (err) {
    console.error('Get applicants error:', err);
    res.status(500).json({ error: 'Failed to fetch applicants' });
  }
});

module.exports = router;
