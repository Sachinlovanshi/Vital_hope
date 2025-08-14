const express = require('express');
const router = express.Router();
const Hospital = require('../models/Hospital');

// GET /api/hospitals - Get all hospitals
router.get('/', async (req, res) => {
  try {
    const hospitals = await Hospital.find();
    res.json(hospitals);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/hospitals/nearby?lat=...&lng=... - Get hospitals near a location
router.get('/nearby', async (req, res) => {
  const { lat, lng } = req.query;

  if (!lat || !lng) {
    return res.status(400).json({ error: 'Latitude and longitude required' });
  }

  try {
    const hospitals = await Hospital.find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)],
          },
          $maxDistance: 50000, // 5km radius
        },
      },
    });

    res.json(hospitals);
  } catch (err) {
    res.status(500).json({ error: 'Error fetching nearby hospitals' });
  }
});

// GET /api/hospitals/:id
router.get('/:id', async (req, res) => {
  try {
    const hospital = await Hospital.findById(req.params.id);
    if (!hospital) return res.status(404).json({ msg: 'Hospital not found' });
    res.json(hospital);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

module.exports = router;

// PUT /api/hospitals/:id/beds - Update bed availability
router.put('/:id/beds', async (req, res) => {
  const { available } = req.body;

  try {
    const hospital = await Hospital.findById(req.params.id);
    if (!hospital) {
      return res.status(404).json({ error: 'Hospital not found' });
    }

    hospital.beds.available = available;
    await hospital.save();

    // Optional: Emit to Socket.IO for real-time updates
    const io = req.app.get('io');
    if (io) io.emit('bedsUpdated', hospital);

    res.json(hospital);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error updating bed data' });
  }
});

module.exports = router;