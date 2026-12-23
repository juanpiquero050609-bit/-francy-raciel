const fs = require('fs');
const path = require('path');

const pkgPath = path.join(process.cwd(), 'package.json');
let rawData;

try {
  rawData = fs.readFileSync(pkgPath, 'utf8');
} catch (e) {
  console.error('Error reading package.json:', e.message);
  process.exit(1);
}

let pkg;
try {
  pkg = JSON.parse(rawData);
  console.log('✓ package.json es JSON válido');
} catch (e) {
  console.error('✗ Error parsing JSON:', e.message);
  process.exit(1);
}

// Check for duplicate scripts
const scripts = pkg.scripts || {};
const scriptKeys = Object.keys(scripts);
const duplicates = scriptKeys.filter((key, index, arr) => arr.indexOf(key) !== index);

if (duplicates.length > 0) {
  console.log('✗ Scripts duplicados:', duplicates);
} else {
  console.log('✓ No hay scripts duplicados');
}

// Check specific common issues
console.log('\n--- Verificación de scripts ---');
scriptKeys.forEach(key => {
  const value = scripts[key];
  console.log(`  ${key}: "${value}"`);
});

// Check build script has 'next dev' before 'next build'
if (scripts.build) {
  const buildCmd = scripts.build;
  if (buildCmd.includes('next dev') && buildCmd.includes('next build')) {
    console.log('\n⚠ Advertencia: El script "build" tiene tanto "next dev" como "next build"');
    console.log('   Esto podría causar problemas. Normalmente el build debería ser solo "next build".');
  }
}

// Check db:seed appears only once
const dbSeedCount = scriptKeys.filter(k => k === 'db:seed').length;
if (dbSeedCount > 1) {
  console.log(`\n✗ "db:seed" aparece ${dbSeedCount} veces (debe aparecer una vez)`);
} else if (dbSeedCount === 1) {
  console.log('\n✓ "db:seed" aparece una sola vez');
} else {
  console.log('\n⚠ "db:seed" no encontrado en scripts');
}

console.log('\n--- Paquetes clave ---');
console.log('@prisma/client:', pkg.dependencies['@prisma/client']);
console.log('next:', pkg.dependencies.next);
console.log('typescript:', pkg.devDependencies.typescript);

process.exit(0);