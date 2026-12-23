const { PrismaClient } = require('.prisma/client');
const bcrypt = require('bcryptjs');

async function main() {
  const prisma = new PrismaClient();
  const customerPassword = await bcrypt.hash('cliente123', 12);
  
  const customer = await prisma.user.create({
    data: {
      name: 'Cliente',
      lastName: 'Demo',
      email: 'cliente@francyraciel.com',
      passwordHash: customerPassword,
      role: 'CUSTOMER',
      isActive: true,
      phone: '+52 55 5987 6543',
      address: 'Calle Reforma 456',
      city: 'Ciudad de México',
      postalCode: '06500',
    },
    select: { id: true, email: true, role: true, name: true }
  });
  
  console.log('Customer creado:', JSON.stringify(customer, null, 2));
  await prisma.$disconnect();
}

main().catch(e => { console.error(e); process.exit(1); });