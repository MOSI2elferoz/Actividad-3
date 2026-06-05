const express = require('express');
const router = express.Router();
const { User } = require('../models');
const auth = require('../middleware/auth');

const PUBLIC_FIELDS = ['id', 'name', 'email', 'createdAt', 'updatedAt'];

router.get('/', auth, async (req, res) => {
  try {
    const users = await User.findAll({ attributes: PUBLIC_FIELDS });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, { attributes: PUBLIC_FIELDS });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, { attributes: PUBLIC_FIELDS });
    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ error: 'User not found' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', auth, async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    const { name, email } = req.body;
    await user.update({ name, email });
    const safe = await User.findByPk(user.id, { attributes: PUBLIC_FIELDS });
    res.json(safe);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (user) {
      await user.destroy();
      res.status(204).end();
    } else {
      res.status(404).json({ error: 'User not found' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
