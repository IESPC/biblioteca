const mongoose = require('mongoose');
const { buildPersonSearchQuery } = require('../utils/searchHelpers');
const Person = require('../models/person');

async function run() {
  await mongoose.connect('mongodb://localhost:27017/biblioteca');
  const searches = ['garcia sierv', 'miriam aleisha', 'garcia', 'sierv'];

  for (const s of searches) {
    const baseFilters = { isActive: true, estado: { $ne: 'Vetado' } };
    const filters = buildPersonSearchQuery(s, baseFilters);
    console.log('\nSEARCH:', s);
    console.log('FILTER:', JSON.stringify(filters));
    const results = await Person.find(filters).limit(50).sort({ apellido1:1, nombre1:1 });
  console.log('RESULT COUNT:', results.length);
  results.slice(0,5).forEach(p => console.log(p.getNombreCompleto(), p.doc, 'isActive:', p.isActive, 'tieneCuenta:', p.tieneCuenta, 'deletedAt:', p.deletedAt));
  }

  process.exit(0);
}

run().catch(err => { console.error(err); process.exit(1); });
