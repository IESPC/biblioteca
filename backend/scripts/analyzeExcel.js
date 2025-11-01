const XLSX = require('xlsx');

try {
  // Leer el archivo Excel
  const workbook = XLSX.readFile('uploads/Inventario biblioteca editado.xlsx');
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json(worksheet, { defval: '' });
  
  console.log('📊 ANÁLISIS DEL ARCHIVO EXCEL');
  console.log('='.repeat(50));
  console.log('Total de filas:', data.length);
  
  if (data.length > 0) {
    console.log('Columnas encontradas:', Object.keys(data[0]));
    console.log();
    
    // Buscar columnas relevantes
    const firstRow = data[0];
    const columns = Object.keys(firstRow);
    
    let tituloCol = null;
    let autorCol = null;
    let isbnCol = null;
    let gradoCol = null;
    let cantidadCol = null;
    
    columns.forEach(col => {
      const colLower = col.toLowerCase();
      if (colLower.includes('tít') || colLower.includes('tit')) tituloCol = col;
      else if (colLower.includes('aut')) autorCol = col;
      else if (colLower.includes('isbn')) isbnCol = col;
      else if (colLower.includes('grad') || colLower.includes('niv')) gradoCol = col;
      else if (colLower.includes('cant') || colLower.includes('cop')) cantidadCol = col;
    });
    
    console.log('Columnas mapeadas:');
    console.log('  Título:', tituloCol);
    console.log('  Autor:', autorCol);
    console.log('  ISBN:', isbnCol);
    console.log('  Grado:', gradoCol);
    console.log('  Cantidad:', cantidadCol);
    console.log();
    
    // Buscar el ISBN específico que mencionas
    if (isbnCol) {
      const isbnBuscar = '0301-0381-020-20';
      const filasEncontradas = data.filter(row => 
        row[isbnCol] && row[isbnCol].toString().includes(isbnBuscar)
      );
      
      console.log('🔍 BUSCANDO ISBN:', isbnBuscar);
      console.log('Filas encontradas:', filasEncontradas.length);
      console.log();
      
      if (filasEncontradas.length > 0) {
        filasEncontradas.forEach((row, index) => {
          const originalIndex = data.indexOf(row);
          console.log('Fila', originalIndex + 2, ':');
          console.log('  ' + tituloCol + ': "' + (row[tituloCol] || 'VACÍO') + '"');
          console.log('  ' + autorCol + ': "' + (row[autorCol] || 'VACÍO') + '"');
          console.log('  ' + isbnCol + ': "' + (row[isbnCol] || 'VACÍO') + '"');
          console.log('  ' + gradoCol + ': "' + (row[gradoCol] || 'VACÍO') + '"');
          console.log('  ' + cantidadCol + ': "' + (row[cantidadCol] || 'VACÍO') + '"');
          console.log();
        });
      }
      
      // Analizar duplicados en general
      console.log('🔍 ANÁLISIS DE DUPLICADOS EN TODO EL EXCEL:');
      const isbnCounts = {};
      
      data.forEach(row => {
        const isbn = row[isbnCol];
        if (isbn && isbn.toString().trim() !== '') {
          const isbnStr = isbn.toString().trim();
          isbnCounts[isbnStr] = (isbnCounts[isbnStr] || 0) + 1;
        }
      });
      
      const duplicados = Object.entries(isbnCounts).filter(([isbn, count]) => count > 1);
      
      if (duplicados.length > 0) {
        console.log('Se encontraron', duplicados.length, 'ISBNs duplicados:');
        duplicados.slice(0, 10).forEach(([isbn, count]) => {
          console.log('  ISBN', isbn, ':', count, 'veces');
          
          // Mostrar detalles de las filas duplicadas
          const filasDup = data.filter(row => 
            row[isbnCol] && row[isbnCol].toString().trim() === isbn
          );
          
          filasDup.forEach(row => {
            const originalIndex = data.indexOf(row);
            const titulo = row[tituloCol] || 'N/A';
            const grado = row[gradoCol] || 'N/A';
            const cantidad = row[cantidadCol] || 'N/A';
            console.log('    - Título:', titulo, '| Grado:', grado, '| Cantidad:', cantidad, '| Fila:', originalIndex + 2);
          });
          console.log();
        });
      } else {
        console.log('No se encontraron ISBNs duplicados en el Excel');
      }
    }
  }
  
} catch (error) {
  console.error('❌ Error al leer el archivo:', error.message);
  console.error(error.stack);
}
