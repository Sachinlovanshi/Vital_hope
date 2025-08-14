const express = require('express');
const router = express.Router();
const Hospital = require('../models/Hospital');

// Middleware to mock authentication (replace with real auth later)
const mockAuth = async (req, res, next) => {
  // Simulate logged-in hospital
  const hospital = await Hospital.findOne(); // In real use, use JWT or session
  if (!hospital) return res.status(401).json({ message: 'Not authenticated' });

  req.user = { id: hospital._id }; // Mock user ID
  next();
};

// GET /admin/dashboard - Get hospital details
router.get('/dashboard', mockAuth, async (req, res) => {
  try {
    const hospital = await Hospital.findById(req.user.id);
    if (!hospital) return res.status(404).json({ message: 'Hospital not found' });

    res.json(hospital);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /admin/dashboard - Update bed availability
router.put('/dashboard', mockAuth, async (req, res) => {
  const { totalBeds, availableBeds } = req.body;

  try {
    const hospital = await Hospital.findById(req.user.id);
    if (!hospital) return res.status(404).json({ message: 'Hospital not found' });

    hospital.totalBeds = totalBeds ?? hospital.totalBeds;
    hospital.availableBeds = availableBeds ?? hospital.availableBeds;

    await hospital.save();
    res.json({ message: 'Bed availability updated', hospital });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
