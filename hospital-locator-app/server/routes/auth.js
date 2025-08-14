const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Hospital = require('../models/Hospital');
const router = express.Router();

// Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const hospital = await Hospital.findOne({ email });
    if (!hospital) return res.status(400).json({ msg: 'Invalid email' });

    const isMatch = await bcrypt.compare(password, hospital.password);
    if (!isMatch) return res.status(400).json({ msg: 'Invalid password' });

    const token = jwt.sign({ id: hospital._id }, 'secret123', { expiresIn: '1d' });
    res.json({ token, hospital });
  } catch (err) {
    res.status(500).send('Server error');
  }
});

// Register (optional for testing)
router.post('/register', async (req, res) => {
  const { name, email, password, beds, location, address, phone } = req.body;
  const hashed = await bcrypt.hash(password, 10);
  const hospital = new Hospital({ name, email, password: hashed, beds, location, address, phone });
  await hospital.save();
  res.json(hospital);
});

module.exports = router;
