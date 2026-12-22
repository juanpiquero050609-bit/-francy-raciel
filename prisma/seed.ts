import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash("admin123", 12);
  const customerPassword = await bcrypt.hash("cliente123", 12);

  // Admin user
  const admin = await prisma.user.upsert({
    where: { email: "admin@francyraciel.com" },
    update: { role: "ADMIN", isActive: true },
    create: {
      name: "Administrador",
      lastName: "General",
      email: "admin@francyraciel.com",
      passwordHash: adminPassword,
      phone: "+52 55 5123 4567",
      role: "ADMIN",
      address: "Av. Insurgentes 123, Col. Centro",
      city: "Ciudad de México",
      postalCode: "06000",
    },
  });

  // Demo customer
  await prisma.user.upsert({
    where: { email: "cliente@francyraciel.com" },
    update: { role: "CUSTOMER", isActive: true },
    create: {
      name: "Cliente",
      lastName: "Demo",
      email: "cliente@francyraciel.com",
      passwordHash: customerPassword,
      phone: "+52 55 5987 6543",
      role: "CUSTOMER",
      address: "Calle Reforma 456",
      city: "Ciudad de México",
      postalCode: "06500",
    },
  });

  // Categories (idempotent)
  async function ensureCategory(data: { name: string; slug: string; description?: string; sortOrder: number }) {
    return prisma.category.upsert({
      where: { slug: data.slug },
      update: { name: data.name, description: data.description, sortOrder: data.sortOrder, isActive: true },
      create: data,
    });
  }

  const catMujer = await ensureCategory({
    name: "Mujer",
    slug: "mujer",
    description: "Prendas y accesorios para mujer",
    sortOrder: 1,
  });
  const catHombre = await ensureCategory({
    name: "Hombre",
    slug: "hombre",
    description: "Prendas y accesorios para hombre",
    sortOrder: 2,
  });
  const catAccesorios = await ensureCategory({
    name: "Accesorios",
    slug: "accesorios",
    description: "Accesorios de moda",
    sortOrder: 3,
  });
  const catOfertas = await ensureCategory({
    name: "Ofertas",
    slug: "ofertas",
    description: "Productos en promoción",
    sortOrder: 4,
  });

  async function ensureProduct(data: {
    name: string;
    slug: string;
    description: string;
    shortDescription?: string;
    price: number;
    compareAtPrice?: number | null;
    sku?: string;
    stock: number;
    lowStockThreshold?: number;
    isPublished: boolean;
    isFeatured: boolean;
    isNew: boolean;
    categoryId: string;
    brand?: string;
    tags?: string;
    images: { url: string; alt?: string; isPrimary?: boolean; sortOrder?: number }[];
    variants?: { name: string; value: string; sku?: string; priceAdj?: number; stock: number }[];
  }) {
    // Delete existing images/variants for idempotency
    const existing = await prisma.product.findUnique({ where: { slug: data.slug }, include: { images: true, variants: true } });
    if (existing) {
      await prisma.productImage.deleteMany({ where: { productId: existing.id } });
      await prisma.productVariant.deleteMany({ where: { productId: existing.id } });
      return prisma.product.update({
        where: { id: existing.id },
        data: {
          name: data.name,
          description: data.description,
          shortDescription: data.shortDescription,
          price: data.price,
          compareAtPrice: data.compareAtPrice,
          sku: data.sku,
          stock: data.stock,
          lowStockThreshold: data.lowStockThreshold ?? 5,
          isPublished: data.isPublished,
          isFeatured: data.isFeatured,
          isNew: data.isNew,
          categoryId: data.categoryId,
          brand: data.brand,
          tags: data.tags,
          images: {
            create: data.images.map((img) => ({
              url: img.url,
              alt: img.alt,
              isPrimary: img.isPrimary ?? false,
              sortOrder: img.sortOrder ?? 0,
            })),
          },
          variants: data.variants
            ? {
                create: data.variants.map((v) => ({
                  name: v.name,
                  value: v.value,
                  sku: v.sku,
                  priceAdj: v.priceAdj,
                  stock: v.stock,
                })),
              }
            : undefined,
        },
        include: { images: true, variants: true },
      });
    }
    return prisma.product.create({
      data: {
        name: data.name,
        slug: data.slug,
        description: data.description,
        shortDescription: data.shortDescription,
        price: data.price,
        compareAtPrice: data.compareAtPrice,
        sku: data.sku,
        stock: data.stock,
        lowStockThreshold: data.lowStockThreshold ?? 5,
        isPublished: data.isPublished,
        isFeatured: data.isFeatured,
        isNew: data.isNew,
        categoryId: data.categoryId,
        brand: data.brand,
        tags: data.tags,
        images: {
          create: data.images.map((img) => ({
            url: img.url,
            alt: img.alt,
            isPrimary: img.isPrimary ?? false,
            sortOrder: img.sortOrder ?? 0,
          })),
        },
        variants: data.variants
          ? {
              create: data.variants.map((v) => ({
                name: v.name,
                value: v.value,
                sku: v.sku,
                priceAdj: v.priceAdj,
                stock: v.stock,
              })),
            }
          : undefined,
      },
      include: { images: true, variants: true },
    });
  }

  // Productos Mujer
  await ensureProduct({
    name: "Vestido Elegante Seda",
    slug: "vestido-elegante-seda",
    description: "Vestido de seda premium con corte ajustado, ideal para eventos especiales y cenas formales.",
    shortDescription: "Vestido de seda para eventos especiales.",
    price: 89900,
    compareAtPrice: 120000,
    sku: "VE-SED-001",
    stock: 12,
    isPublished: true,
    isFeatured: true,
    isNew: true,
    categoryId: catMujer.id,
    brand: "FRANCY & RACIEL",
    tags: "vestido,seda,elegancia,mujer",
    images: [{ url: "/images/products/vestido-elegante-seda.svg", alt: "Vestido Elegante Seda", isPrimary: true, sortOrder: 0 }],
    variants: [
      { name: "Talla", value: "S", sku: "VE-SED-001-S", stock: 4 },
      { name: "Talla", value: "M", sku: "VE-SED-001-M", stock: 5 },
      { name: "Talla", value: "L", sku: "VE-SED-001-L", stock: 3 },
      { name: "Color", value: "Negro", sku: "VE-SED-001-NEG", stock: 6 },
      { name: "Color", value: "Rojo", sku: "VE-SED-001-ROJ", stock: 6 },
    ],
  });

  await ensureProduct({
    name: "Blusa Seda Estampada",
    slug: "blusa-seda-estampada",
    description: "Blusa ligera de seda con estampado floral y cuello en V. Suave al tacto y de caída fluida.",
    shortDescription: "Blusa de seda estampada floral.",
    price: 45900,
    compareAtPrice: null,
    sku: "BL-SED-002",
    stock: 25,
    isPublished: true,
    isFeatured: false,
    isNew: true,
    categoryId: catMujer.id,
    brand: "FRANCY & RACIEL",
    tags: "blusa,seda,estampado,mujer",
    images: [{ url: "/images/products/blusa-seda-estampada.svg", alt: "Blusa Seda Estampada", isPrimary: true, sortOrder: 0 }],
    variants: [
      { name: "Talla", value: "S", sku: "BL-SED-002-S", stock: 8 },
      { name: "Talla", value: "M", sku: "BL-SED-002-M", stock: 9 },
      { name: "Talla", value: "L", sku: "BL-SED-002-L", stock: 8 },
    ],
  });

  await ensureProduct({
    name: "Pantalón Sastre Mujer",
    slug: "pantalon-sastre-mujer",
    description: "Pantalón de corte sastre, tiro alto y pinzas delanteras. Tela estructurada de alta calidad.",
    shortDescription: "Pantalón sastre de mujer.",
    price: 62900,
    compareAtPrice: 78000,
    sku: "PA-SAS-003",
    stock: 8,
    isPublished: true,
    isFeatured: true,
    isNew: false,
    categoryId: catMujer.id,
    brand: "FRANCY & RACIEL",
    tags: "pantalon,sastre,mujer,oficina",
    images: [{ url: "/images/products/pantalon-sastre-mujer.svg", alt: "Pantalón Sastre Mujer", isPrimary: true, sortOrder: 0 }],
    variants: [
      { name: "Talla", value: "36", sku: "PA-SAS-003-36", stock: 2 },
      { name: "Talla", value: "38", sku: "PA-SAS-003-38", stock: 3 },
      { name: "Talla", value: "40", sku: "PA-SAS-003-40", stock: 3 },
    ],
  });

  // Productos Hombre
  await ensureProduct({
    name: "Camisa Oxford Hombre",
    slug: "camisa-oxford-hombre",
    description: "Camisa clásica de algodón oxford, cuello botón y puños ajustables. Versátil y atemporal.",
    shortDescription: "Camisa oxford de algodón para hombre.",
    price: 38900,
    compareAtPrice: null,
    sku: "CA-OXF-004",
    stock: 30,
    isPublished: true,
    isFeatured: false,
    isNew: false,
    categoryId: catHombre.id,
    brand: "FRANCY & RACIEL",
    tags: "camisa,oxford,algodon,hombre",
    images: [{ url: "/images/products/camisa-oxford-hombre.svg", alt: "Camisa Oxford Hombre", isPrimary: true, sortOrder: 0 }],
    variants: [
      { name: "Talla", value: "M", sku: "CA-OXF-004-M", stock: 10 },
      { name: "Talla", value: "L", sku: "CA-OXF-004-L", stock: 10 },
      { name: "Talla", value: "XL", sku: "CA-OXF-004-XL", stock: 10 },
      { name: "Color", value: "Blanco", sku: "CA-OXF-004-BLA", stock: 10 },
      { name: "Color", value: "Azul", sku: "CA-OXF-004-AZU", stock: 10 },
      { name: "Color", value: "Celeste", sku: "CA-OXF-004-CEL", stock: 10 },
    ],
  });

  await ensureProduct({
    name: "Jeans Slim Fit Hombre",
    slug: "jeans-slim-fit-hombre",
    description: "Jeans denim de corte slim fit, tela elástica cómoda y lavado medio. Ajuste moderno.",
    shortDescription: "Jeans slim fit de denim para hombre.",
    price: 54900,
    compareAtPrice: 69000,
    sku: "JE-SLI-005",
    stock: 15,
    isPublished: true,
    isFeatured: true,
    isNew: false,
    categoryId: catHombre.id,
    brand: "FRANCY & RACIEL",
    tags: "jeans,denim,slim,hombre",
    images: [{ url: "/images/products/jeans-slim-fit-hombre.svg", alt: "Jeans Slim Fit Hombre", isPrimary: true, sortOrder: 0 }],
    variants: [
      { name: "Talla", value: "30", sku: "JE-SLI-005-30", stock: 4 },
      { name: "Talla", value: "32", sku: "JE-SLI-005-32", stock: 5 },
      { name: "Talla", value: "34", sku: "JE-SLI-005-34", stock: 6 },
    ],
  });

  // Accesorios
  await ensureProduct({
    name: "Cinturón Cuero Trenzado",
    slug: "cinturon-cuero-trenzado",
    description: "Cinturón de cuero genuino trenzado a mano, hebilla metálica bañada en oro.",
    shortDescription: "Cinturón de cuero trenzado.",
    price: 28900,
    compareAtPrice: null,
    sku: "CI-CUE-006",
    stock: 20,
    isPublished: true,
    isFeatured: false,
    isNew: true,
    categoryId: catAccesorios.id,
    brand: "FRANCY & RACIEL",
    tags: "cinturon,cuero,accesorio",
    images: [{ url: "/images/products/cinturon-cuero-trenzado.svg", alt: "Cinturón Cuero Trenzado", isPrimary: true, sortOrder: 0 }],
    variants: [
      { name: "Talla", value: "S", sku: "CI-CUE-006-S", stock: 5 },
      { name: "Talla", value: "M", sku: "CI-CUE-006-M", stock: 8 },
      { name: "Talla", value: "L", sku: "CI-CUE-006-L", stock: 7 },
    ],
  });

  await ensureProduct({
    name: "Bolso Tela Premium",
    slug: "bolso-tela-premium",
    description: "Bolso de tela resistente con interior forrado, asas reforzadas y cierre de cremallera.",
    shortDescription: "Bolso de tela premium para diario.",
    price: 41900,
    compareAtPrice: 52000,
    sku: "BO-TEL-007",
    stock: 6,
    lowStockThreshold: 3,
    isPublished: true,
    isFeatured: false,
    isNew: false,
    categoryId: catAccesorios.id,
    brand: "FRANCY & RACIEL",
    tags: "bolso,tela,accesorio,mujer",
    images: [{ url: "/images/products/bolso-tela-premium.svg", alt: "Bolso Tela Premium", isPrimary: true, sortOrder: 0 }],
    variants: [
      { name: "Color", value: "Negro", sku: "BO-TEL-007-NEG", stock: 3 },
      { name: "Color", value: "Camel", sku: "BO-TEL-007-CAM", stock: 3 },
    ],
  });

  // Ofertas
  await ensureProduct({
    name: "Zapatos Tacón Medio",
    slug: "zapatos-tacon-medio",
    description: "Zapatos de tacón medio en cuero sintético, plantilla acolchada para mayor comodidad.",
    shortDescription: "Zapatos de tacón medio en oferta.",
    price: 34900,
    compareAtPrice: 59000,
    sku: "ZA-TAC-008",
    stock: 4,
    lowStockThreshold: 2,
    isPublished: true,
    isFeatured: false,
    isNew: false,
    categoryId: catOfertas.id,
    brand: "FRANCY & RACIEL",
    tags: "zapatos,tacon,oferta,mujer",
    images: [{ url: "/images/products/zapatos-tacon-medio.svg", alt: "Zapatos Tacón Medio", isPrimary: true, sortOrder: 0 }],
    variants: [
      { name: "Talla", value: "36", sku: "ZA-TAC-008-36", stock: 1 },
      { name: "Talla", value: "37", sku: "ZA-TAC-008-37", stock: 1 },
      { name: "Talla", value: "38", sku: "ZA-TAC-008-38", stock: 2 },
    ],
  });

  await ensureProduct({
    name: "Bufanda Lana Merino",
    slug: "bufanda-lana-merino",
    description: "Bufanda de lana merino suave, cálida y ligera. Ideal para temporada de frío.",
    shortDescription: "Bufanda de lana merino.",
    price: 22900,
    compareAtPrice: 35000,
    sku: "BU-LAN-009",
    stock: 18,
    isPublished: true,
    isFeatured: false,
    isNew: false,
    categoryId: catOfertas.id,
    brand: "FRANCY & RACIEL",
    tags: "bufanda,lana,invierno,oferta",
    images: [{ url: "/images/products/bufanda-lana-merino.svg", alt: "Bufanda Lana Merino", isPrimary: true, sortOrder: 0 }],
    variants: [
      { name: "Color", value: "Gris", sku: "BU-LAN-009-GRI", stock: 6 },
      { name: "Color", value: "Beige", sku: "BU-LAN-009-BEI", stock: 6 },
      { name: "Color", value: "Azul", sku: "BU-LAN-009-AZU", stock: 6 },
    ],
  });

  // Historial de ventas simulado para ordenar "más vendidos" en la demo
  const soldCounts: Record<string, number> = {
    "vestido-elegante-seda": 42,
    "blusa-seda-estampada": 18,
    "pantalon-sastre-mujer": 27,
    "camisa-oxford-hombre": 33,
    "jeans-slim-fit-hombre": 39,
    "cinturon-cuero-trenzado": 15,
    "bolso-tela-premium": 24,
    "zapatos-tacon-medio": 31,
    "bufanda-lana-merino": 12,
  };
  for (const [slug, soldCount] of Object.entries(soldCounts)) {
    await prisma.product.update({ where: { slug }, data: { soldCount } });
  }

  // Cupones de demostración (idempotente por código)
  const coupons = [
    {
      code: "BIENVENIDA10",
      description: "10% de descuento en tu primera compra",
      type: "PERCENT",
      value: 10,
      minSubtotal: 0,
      maxUses: 100,
      isActive: true,
    },
    {
      code: "ENVIOGRATIS",
      description: "$150 de descuento en pedidos mayores a $800",
      type: "FIXED",
      value: 15000,
      minSubtotal: 80000,
      maxUses: null,
      isActive: true,
    },
  ];
  for (const c of coupons) {
    await prisma.coupon.upsert({
      where: { code: c.code },
      update: { description: c.description, type: c.type, value: c.value, minSubtotal: c.minSubtotal, maxUses: c.maxUses, isActive: c.isActive },
      create: c,
    });
  }

  // Payment methods (idempotent)
  await prisma.paymentMethod.upsert({
    where: { type: "EFECTIVO" },
    update: { name: "Efectivo", isActive: true },
    create: {
      type: "EFECTIVO",
      name: "Efectivo",
      description: "Pago en efectivo al momento de la entrega o en tienda.",
      isActive: true,
      instructions: "Paga en efectivo al recibir tu pedido.",
      sortOrder: 1,
    },
  });
  await prisma.paymentMethod.upsert({
    where: { type: "TRANSFERENCIA" },
    update: { name: "Transferencia bancaria", isActive: true },
    create: {
      type: "TRANSFERENCIA",
      name: "Transferencia bancaria",
      description: "Transferencia a la cuenta de la tienda. Envía el comprobante por WhatsApp.",
      isActive: true,
      instructions: "Realiza la transferencia y envía el comprobante al WhatsApp de la tienda.",
      sortOrder: 2,
    },
  });
  await prisma.paymentMethod.upsert({
    where: { type: "DIGITAL" },
    update: { name: "Pago digital", isActive: false },
    create: {
      type: "DIGITAL",
      name: "Pago digital",
      description: "Pago con tarjeta de crédito/débito o billetera digital (configura proveedor en admin).",
      isActive: false,
      instructions: "Integra Stripe o tu proveedor de pagos desde el panel de administración.",
      sortOrder: 3,
    },
  });
  await prisma.paymentMethod.upsert({
    where: { type: "CONTRA_ENTREGA" },
    update: { name: "Contra entrega", isActive: true },
    create: {
      type: "CONTRA_ENTREGA",
      name: "Contra entrega",
      description: "Paga al recibir el producto en la dirección de entrega.",
      isActive: true,
      instructions: "Paga al mensajero al momento de la entrega.",
      sortOrder: 4,
    },
  });

  // Store settings (idempotent)
  const settings = [
    { key: "storeName", value: "FRANCY & RACIEL" },
    { key: "storeTagline", value: "Elegancia que define tu estilo" },
    { key: "storeDescription", value: "Boutique premium de moda y accesorios con entrega rápida." },
    { key: "storePhone", value: "+52 55 5123 4567" },
    { key: "whatsappNumber", value: "5215551234567" },
    { key: "contactEmail", value: "contacto@francyraciel.com" },
    { key: "storeAddress", value: "Av. Insurgentes 123, Col. Centro, 06000 Ciudad de México, CDMX" },
    { key: "businessHours", value: "Lunes a viernes: 9:00 - 19:00 · Sábados: 10:00 - 14:00" },
    { key: "currency", value: "USD" },
    { key: "locale", value: "es-MX" },
    { key: "instagram", value: "https://instagram.com/francyraciel" },
    { key: "facebook", value: "https://facebook.com/francyraciel" },
    { key: "tiktok", value: "https://tiktok.com/@francyraciel" },
    { key: "shippingInfo", value: "Envíos a todo México. Entrega en 3-5 días hábiles." },
    { key: "shippingCost", value: "15000" },
    { key: "freeShippingThreshold", value: "80000" },
    { key: "rateUSDCUP", value: "970" },
    { key: "rateEURCUP", value: "1010" },
    { key: "taxRate", value: "0" },
  ];
  for (const s of settings) {
    await prisma.storeSetting.upsert({
      where: { key: s.key },
      update: { value: s.value },
      create: s,
    });
  }

  // FAQs (idempotent by question)
  const faqs = [
    { question: "¿Cuánto tarda el envío?", answer: "Los envíos tardan entre 3 y 5 días hábiles dentro de México.", sortOrder: 1 },
    { question: "¿Puedo devolver un producto?", answer: "Sí, cuentas con 7 días naturales para solicitar una devolución si el producto está en su empaque original.", sortOrder: 2 },
    { question: "¿Qué métodos de pago aceptan?", answer: "Efectivo, transferencia bancaria, pago digital y contra entrega.", sortOrder: 3 },
    { question: "¿Cómo rastreo mi pedido?", answer: "Desde tu cuenta en la sección 'Mis pedidos' podrás ver el estado y número de guía.", sortOrder: 4 },
  ];
  for (const f of faqs) {
    const existing = await prisma.fAQ.findFirst({ where: { question: f.question } });
    if (existing) {
      await prisma.fAQ.update({
        where: { id: existing.id },
        data: { answer: f.answer, sortOrder: f.sortOrder, isActive: true },
      });
    } else {
      await prisma.fAQ.create({ data: f });
    }
  }

  // Audit log seed
  await prisma.auditLog.create({
    data: {
      userId: admin.id,
      action: "SEED_INIT",
      entity: "System",
      details: "Base de datos poblada con datos de demostración",
    },
  });

  console.log("Seed completed:");
  console.log("  Admin: admin@francyraciel.com / admin123");
  console.log("  Cliente: cliente@francyraciel.com / cliente123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
