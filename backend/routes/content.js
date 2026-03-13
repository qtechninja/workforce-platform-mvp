const express = require('express');
const router = express.Router();
const ContentBlock = require('../models/ContentBlock');
const { authMiddleware, adminOnly } = require('../middleware/auth');

// GET /api/content/:section
router.get('/:section', (req, res) => {
  try {
    const blocks = ContentBlock.getBySection(req.params.section);
    res.json({ data: blocks });
  } catch (err) {
    console.error('Get content error:', err);
    res.status(500).json({ error: 'Failed to fetch content' });
  }
});

// PUT /api/content/:section
router.put('/:section', authMiddleware, adminOnly, (req, res) => {
  try {
    const { blocks } = req.body;
    if (!blocks || !Array.isArray(blocks)) {
      return res.status(400).json({ error: 'Blocks array is required' });
    }

    const results = blocks.map(block => {
      if (block.id) {
        return ContentBlock.update(block.id, {
          ...block,
          updatedBy: req.user.id
        });
      } else {
        return ContentBlock.create({
          ...block,
          section: req.params.section,
          updatedBy: req.user.id
        });
      }
    });

    res.json({ data: results });
  } catch (err) {
    console.error('Update content error:', err);
    res.status(500).json({ error: 'Failed to update content' });
  }
});

module.exports = router;
