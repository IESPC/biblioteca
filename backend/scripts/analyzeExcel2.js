const XLSX = require('xlsx');

try {
  const workbook = XLSX.readFile('uploads/Inventario biblioteca editado 2.xlsx');
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json(worksheet, { defval: '' });
  
  console.log('📊 ANÁLISIS COMPLETO DEL EXCEL');
  console.log('='.repeat(50));
  console.log('Total filas en Excel:', data.length);
  console.log();
  
  console.log('🔍 PRIMERAS 5 FILAS COMPLETAS:');
  for (let i = 0; i < Math.min(5, data.length); i++) {
    const row = data[i];
    console.log('\n--- FILA', i+2, '---');
    console.log('  Cantidad:', row['Cantidad']);
    console.log('  Título:', row['Título']);
    console.log('  Autor:', row['Autor']);
    console.log('  ISBN:', row['ISBN']);
    console.log('  Grado:', row['Grado']);
  }
  
  // Calcular total de libros que DEBERÍAN crearse
  let totalLibrosEsperados = 0;
  data.forEach(row => {
    const cant = parseInt(row['Cantidad'] || 1);
    if (!isNaN(cant)) {
      totalLibrosEsperados += cant;
    }
  });
  
  console.log('\n📈 RESUMEN:');
  console.log('  Filas en Excel:', data.length);
  console.log('  Total libros que DEBEN crearse:', totalLibrosEsperados);
  
} catch (error) {
  console.error('❌ Error:', error.message);
}
