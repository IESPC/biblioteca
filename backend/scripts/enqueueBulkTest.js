require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

const connectDB = require('../config/db');
const BulkJob = require('../models/bulkJob');
const { initAgenda } = require('../jobs/agenda');

async function run(samplePath) {
  try {
    await connectDB();

    const uploadsDir = path.join(__dirname, '..', 'uploads');
    if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

    // if no sample provided, use default test-data/sample.csv
    let sample = samplePath || path.join(__dirname, '..', 'test-data', 'sample.csv');

    if (!fs.existsSync(sample)) {
      // create test-data/sample.csv
      const testDataDir = path.join(__dirname, '..', 'test-data');
      if (!fs.existsSync(testDataDir)) fs.mkdirSync(testDataDir, { recursive: true });
      const sampleContent = `doc,tipoDoc,apellido1,apellido2,nombre1,nombre2,genero,fechaNacimiento,direccion,celular,email,grado,grupo\n12345,CC,Ruiz,,Juan,,Masculino,2005-01-01,Av Siempreviva,3001112222,juan@example.com,10,A\n67890,CC,Perez,,Ana,,Femenino,2006-05-05,Cl 5,3003334444,ana@example.com,9,B\n`;
      fs.writeFileSync(sample, sampleContent);
      console.log('Se creó muestra CSV en', sample);
    }

    // copy to uploads with unique name
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1e9) + path.extname(sample);
    const dest = path.join(uploadsDir, uniqueName);
    fs.copyFileSync(sample, dest);
    console.log('Archivo copiado a uploads:', dest);

    // create BulkJob
    const bulk = await BulkJob.create({
      filename: uniqueName,
      originalName: path.basename(sample),
      tipoPersona: 'Estudiante',
      status: 'queued'
    });

    console.log('BulkJob creado:', bulk._id.toString());

    // init agenda and enqueue
    const agenda = await initAgenda();
    await agenda.now('process-bulk-file', { filename: uniqueName, originalName: path.basename(sample), tipoPersona: 'Estudiante', bulkJobId: bulk._id });

    console.log('Job encolado. jobId:', bulk._id.toString());
    process.exit(0);

  } catch (err) {
    console.error('Error en enqueueBulkTest:', err);
    process.exit(1);
  }
}

const arg = process.argv[2];
run(arg);
