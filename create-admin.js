const { PrismaClient } = require('.prisma/client');
const bcrypt = require('bcryptjs');

async function main() {
  const prisma = new PrismaClient();
  const adminPassword = await bcrypt.hash('admin123', 12);
  
  const admin = await prisma.user.create({
    data: {
      name: 'Administrador',
      lastName: 'General',
      email: 'admin@francyraciel.com',
      passwordHash: adminPassword,
      role: 'ADMIN',
      isActive: true,
      phone: '+52 55 5123 4567',
      address: 'Av. Insurgentes 123, Col. Centro',
      city: 'Ciudad de México',
      postalCode: '06000',
    },
    select: { id: true, email: true, role: true, name: true }
  });
  
  console.log('Admin creado:', JSON.stringify(admin, null, 2));
  await prisma.$disconnect();
}

main().catch(e => { console.error(e); process.exit(1); });