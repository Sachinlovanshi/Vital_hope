// server/scripts/seed.js
const mongoose = require('mongoose');
const Hospital = require('../models/Hospital');
require('dotenv').config();

const hospitals = [
    {
      name: 'Bombay Hospital',
      address: 'Ring Road, Indore, MP',
      phone: '0731-2701234',
      location: { type: 'Point', coordinates: [75.8648, 22.7568] },
      beds: { total: 120, available: 38 },
    },
    {
      name: 'Choithram Hospital',
      address: 'Manik Bagh Road, Indore, MP',
      phone: '0731-2362491',
      location: { type: 'Point', coordinates: [75.8412, 22.7075] },
      beds: { total: 150, available: 22 },
    },
    {
      name: 'Apple Hospital',
      address: 'Vijay Nagar, Indore, MP',
      phone: '0731-4231212',
      location: { type: 'Point', coordinates: [75.8844, 22.7526] },
      beds: { total: 100, available: 65 },
    },

];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  await Hospital.deleteMany({});
  await Hospital.insertMany(hospitals);
  console.log('✅ Hospital data seeded');
  mongoose.disconnect();
}

seed();
