/**
 * Datos semilla de Aguante — espejo exacto de la base de producción.
 *
 * Ejecutar con: `npm run db:seed` (requiere DATABASE_URL).
 */

import { getSql, insertRow, isDatabaseConfigured } from "./index";

type SeedCreator = {
  id: number;
  username: string;
  displayName: string;
  email: string;
  bio: string;
  avatarUrl: string;
  bannerUrl: string;
  category: string;
  impulsePrice: number;
  availableBalance: number;
  totalGrossEarned: number;
  totalFeesPaid: number;
  cbuCvu: string;
  alias: string;
  bankName: string;
  cuitCuil: string;
  accountHolder: string;
  instagram: string;
  twitter: string;
  youtube: string;
  twitch: string;
  website: string;
  isVerified: boolean;
};

const creators: SeedCreator[] = [
  {
    id: 1,
    username: "mateo_musica",
    displayName: "Mateo Silveira",
    email: "mateo@silveiramusica.com.ar",
    bio: "Músico independiente & productor en Villa Crespo, Buenos Aires. Grabo canciones acústicas y folklore experimental. ¡Cada impulso financia las horas de grabación y mezcla del nuevo disco!",
    avatarUrl:
      "https://images.pexels.com/photos/29615996/pexels-photo-29615996.png?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    bannerUrl:
      "https://images.pexels.com/photos/4122135/pexels-photo-4122135.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
    category: "Música & Audio",
    impulsePrice: 1500,
    availableBalance: 64775,
    totalGrossEarned: 144000,
    totalFeesPaid: 7200,
    cbuCvu: "0000003100094821039841",
    alias: "mateo.musica.mp",
    bankName: "Mercado Pago",
    cuitCuil: "20-38491029-4",
    accountHolder: "Mateo Silveira",
    instagram: "mateo.silveira",
    twitter: "mateosilveira_ar",
    youtube: "mateosilveiramusica",
    twitch: "",
    website: "https://mateosilveira.com.ar",
    isVerified: true,
  },
  {
    id: 2,
    username: "sofi_ilustra",
    displayName: "Sofía Ilustra",
    email: "sofi@ilustraciones.ar",
    bio: "Ilustradora botánica y dibujante de historietas en Córdoba, Argentina. Comparto fanzines, láminas descargables y tutoriales de acuarela para la comunidad.",
    avatarUrl:
      "https://images.pexels.com/photos/9534277/pexels-photo-9534277.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    bannerUrl:
      "https://images.pexels.com/photos/34387792/pexels-photo-34387792.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    category: "Arte & Diseño",
    impulsePrice: 1000,
    availableBalance: 46000,
    totalGrossEarned: 80000,
    totalFeesPaid: 4000,
    cbuCvu: "4530000800010928374612",
    alias: "sofi.arte.uala",
    bankName: "Ualá",
    cuitCuil: "27-40192834-8",
    accountHolder: "Sofía Valenzuela",
    instagram: "sofi.ilustra.ar",
    twitter: "sofi_ilustra",
    youtube: "",
    twitch: "sofi_dibuja",
    website: "https://sofi-ilustra.art",
    isVerified: true,
  },
  {
    id: 3,
    username: "lucas_tech",
    displayName: "Lucas Tech & Código",
    email: "lucas@techar.dev",
    bio: "Desarrollador de software de Rosario. Creo tutoriales abiertos sobre React, Next.js, IA y bases de datos. Armo recursos gratis para developers juniors que arrancan en Argentina.",
    avatarUrl:
      "https://images.pexels.com/photos/16160801/pexels-photo-16160801.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    bannerUrl:
      "https://images.pexels.com/photos/9422904/pexels-photo-9422904.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
    category: "Educación & Tech",
    impulsePrice: 2000,
    availableBalance: 45600,
    totalGrossEarned: 48000,
    totalFeesPaid: 2400,
    cbuCvu: "1430001713000987654321",
    alias: "lucas.code.bru",
    bankName: "Brubank",
    cuitCuil: "20-35894123-2",
    accountHolder: "Lucas Gabriel Romero",
    instagram: "lucas.techar",
    twitter: "lucastech_ar",
    youtube: "lucastechargentina",
    twitch: "",
    website: "https://lucascode.dev",
    isVerified: false,
  },
  {
    id: 4,
    username: "mate_y_misterio",
    displayName: "Mate & Misterio Podcast",
    email: "contacto@mateymisterio.com.ar",
    bio: "El podcast semanal conducido por Camila y Fran desde Mendoza. Investigamos leyendas urbanas argentinas, crímenes históricos y mitos populares acompañados de unos buenos amargos.",
    avatarUrl:
      "https://images.pexels.com/photos/11579595/pexels-photo-11579595.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    bannerUrl:
      "https://images.pexels.com/photos/4097571/pexels-photo-4097571.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
    category: "Podcast & Medios",
    impulsePrice: 1200,
    availableBalance: 107160,
    totalGrossEarned: 112800,
    totalFeesPaid: 5640,
    cbuCvu: "0070004530000123987456",
    alias: "mate.misterio.galicia",
    bankName: "Banco Galicia",
    cuitCuil: "23-37654981-9",
    accountHolder: "Camila Belén Rossi",
    instagram: "mateymisterio.pod",
    twitter: "mateymisterio",
    youtube: "mateymisteriopodcast",
    twitch: "",
    website: "https://mateymisterio.com.ar",
    isVerified: true,
  },
];

const goals = [
  {
    id: 1,
    creatorId: 1,
    title: "Grabar y masterizar el single 'Viento Pampero' en estudio",
    description:
      "Si llegamos a los $150.000 ARS para cubrir la jornada de grabación y mastering analógico, libero la versión acústica anticipada en alta fidelidad y un streaming exclusivo comentando cómo se compuso.",
    targetAmount: 150000,
    currentAmount: 94500,
    status: "active",
  },
  {
    id: 2,
    creatorId: 2,
    title: "Comprar acuarelas profesionales Schmincke y papel 100% algodón",
    description:
      "¡Meta completada! Muchísimas gracias a todos. Con estos materiales estoy produciendo la serie de postales de la Patagonia.",
    targetAmount: 70000,
    currentAmount: 80000,
    status: "completed",
  },
  {
    id: 3,
    creatorId: 3,
    title: "Servidor VPS de alta capacidad para hostear proyectos de la comunidad",
    description:
      "Si llegamos a $60.000 ARS, mantendremos durante todo el año el servidor donde alumnos y devs junior pueden desplegar sus primeras apps fullstack gratis.",
    targetAmount: 60000,
    currentAmount: 48000,
    status: "active",
  },
  {
    id: 4,
    creatorId: 4,
    title: "Comprar dos micrófonos dinámicos Shure MV7 para entrevistas presenciales",
    description:
      "Queremos salir a la ruta por el interior del país a entrevistar a testigos de misterios sin resolver. Necesitamos sonido profesional para el mate-móvil.",
    targetAmount: 180000,
    currentAmount: 112800,
    status: "active",
  },
];

const donations = [
  {
    id: 1,
    creatorId: 1,
    goalId: 1,
    donorName: "Agustín Benítez",
    donorEmail: "agustin.b@gmail.com",
    isAnonymous: false,
    impulseCount: 5,
    impulseUnitPrice: 1500,
    grossAmount: 7500,
    feeRate: 5,
    feeAmount: 375,
    netAmount: 7125,
    message:
      "¡Qué temazo Viento Pampero! No veo la hora de escucharlo en Spotify con ese sonido tremendo.",
    creatorReply:
      "¡Mil gracias Agustín! Esta semana entramos a grabar las guitarras criollas, un abrazo enorme.",
    mpPaymentId: "MP-10984721",
    createdAt: "2026-11-09T05:26:26.806Z",
  },
  {
    id: 2,
    creatorId: 1,
    goalId: 1,
    donorName: "Valeria M.",
    donorEmail: "valeriam@yahoo.com.ar",
    isAnonymous: false,
    impulseCount: 10,
    impulseUnitPrice: 1500,
    grossAmount: 15000,
    feeRate: 5,
    feeAmount: 750,
    netAmount: 14250,
    message:
      "Te sigo desde tus primeros toques en San Telmo. Te merecés todo el éxito Mateo, abrazo grande!",
    creatorReply:
      "¡Qué emoción Vale! Me acuerdo perfecto de esas fechas en San Telmo. ¡Gracias por bancar siempre!",
    mpPaymentId: "MP-10982341",
    createdAt: "2026-11-09T02:50:26.806Z",
  },
  {
    id: 3,
    creatorId: 1,
    goalId: 1,
    donorName: "Anónimo",
    donorEmail: "",
    isAnonymous: true,
    impulseCount: 3,
    impulseUnitPrice: 1500,
    grossAmount: 4500,
    feeRate: 5,
    feeAmount: 225,
    netAmount: 4275,
    message: "Un empujoncito anónimo para que salga ese disco pronto. ¡Fuerza!",
    creatorReply: "",
    mpPaymentId: "MP-10978912",
    createdAt: "2026-11-08T18:50:26.806Z",
  },
  {
    id: 4,
    creatorId: 1,
    goalId: 1,
    donorName: "Santiago Cba",
    donorEmail: "santi@cordoba.com",
    isAnonymous: false,
    impulseCount: 2,
    impulseUnitPrice: 1500,
    grossAmount: 3000,
    feeRate: 5,
    feeAmount: 150,
    netAmount: 2850,
    message: "Aguante la música independiente y la autogestión en Argentina.",
    creatorReply: "",
    mpPaymentId: "MP-10965001",
    createdAt: "2026-11-07T05:50:26.806Z",
  },
  {
    id: 5,
    creatorId: 2,
    goalId: 2,
    donorName: "Micaela Gómez",
    donorEmail: "mica.g@gmail.com",
    isAnonymous: false,
    impulseCount: 5,
    impulseUnitPrice: 1000,
    grossAmount: 5000,
    feeRate: 5,
    feeAmount: 250,
    netAmount: 4750,
    message:
      "Tus postales botánicas son una caricia al alma. ¡Te felicito por llegar a la meta!",
    creatorReply: "",
    mpPaymentId: "MP-10893321",
    createdAt: "2026-11-09T00:50:26.806Z",
  },
  {
    id: 6,
    creatorId: 2,
    goalId: 2,
    donorName: "Julieta de Rosario",
    donorEmail: "julietar@live.com.ar",
    isAnonymous: false,
    impulseCount: 3,
    impulseUnitPrice: 1000,
    grossAmount: 3000,
    feeRate: 5,
    feeAmount: 150,
    netAmount: 2850,
    message:
      "Hice el taller de acuarelas con tus videos y me cambió la cuarentena. Mil gracias!",
    creatorReply: "",
    mpPaymentId: "MP-10884920",
    createdAt: "2026-11-08T05:50:26.806Z",
  },
  {
    id: 7,
    creatorId: 3,
    goalId: 3,
    donorName: "Esteban Dev",
    donorEmail: "esteban@tech.io",
    isAnonymous: false,
    impulseCount: 4,
    impulseUnitPrice: 2000,
    grossAmount: 8000,
    feeRate: 5,
    feeAmount: 400,
    netAmount: 7600,
    message:
      "Gracias por el repo con la plantilla de Drizzle y PostgreSQL en español. Salvada épica para mi entrega.",
    creatorReply: "",
    mpPaymentId: "MP-10992318",
    createdAt: "2026-11-09T05:05:26.806Z",
  },
  {
    id: 8,
    creatorId: 3,
    goalId: 3,
    donorName: "Martín P.",
    donorEmail: "martinp@gmail.com",
    isAnonymous: false,
    impulseCount: 2,
    impulseUnitPrice: 2000,
    grossAmount: 4000,
    feeRate: 5,
    feeAmount: 200,
    netAmount: 3800,
    message:
      "Gran iniciativa lo del VPS. Ojalá más pibes puedan mostrar sus proyectos online.",
    creatorReply: "",
    mpPaymentId: "MP-10990145",
    createdAt: "2026-11-08T11:50:26.806Z",
  },
  {
    id: 9,
    creatorId: 4,
    goalId: 4,
    donorName: "Lorena & Seba",
    donorEmail: "loreseba@gmail.com",
    isAnonymous: false,
    impulseCount: 5,
    impulseUnitPrice: 1200,
    grossAmount: 6000,
    feeRate: 5,
    feeAmount: 300,
    netAmount: 5700,
    message:
      "Los escuchamos siempre en la ruta mientras viajamos por Córdoba. El capítulo del Pombero fue genial!",
    creatorReply: "",
    mpPaymentId: "MP-10967812",
    createdAt: "2026-11-08T23:50:26.806Z",
  },
];

const withdrawals = [
  {
    id: 1,
    creatorId: 1,
    amount: 47025,
    cbuCvu: "0000003100094821039841",
    alias: "mateo.musica.mp",
    bankName: "Mercado Pago",
    accountHolder: "Mateo Silveira",
    cuitCuil: "20-38491029-4",
    status: "approved",
    adminNote: "Transferencia liquidada vía Mercado Pago Empresas",
    transferReference: "TRF-MP-849102-AR",
    createdAt: "2026-11-04T05:50:26.806Z",
    processedAt: "2026-11-05T05:50:26.806Z",
  },
  {
    id: 2,
    creatorId: 1,
    amount: 25000,
    cbuCvu: "0000003100094821039841",
    alias: "mateo.musica.mp",
    bankName: "Mercado Pago",
    accountHolder: "Mateo Silveira",
    cuitCuil: "20-38491029-4",
    status: "pending",
    adminNote: "",
    transferReference: "",
    createdAt: "2026-11-09T03:50:26.806Z",
    processedAt: null,
  },
  {
    id: 3,
    creatorId: 2,
    amount: 30000,
    cbuCvu: "4530000800010928374612",
    alias: "sofi.arte.uala",
    bankName: "Ualá",
    accountHolder: "Sofía Valenzuela",
    cuitCuil: "27-40192834-8",
    status: "pending",
    adminNote: "",
    transferReference: "",
    createdAt: "2026-11-08T21:50:26.806Z",
    processedAt: null,
  },
];

async function seed() {
  if (!isDatabaseConfigured()) {
    console.error("Falta DATABASE_URL. No se puede sembrar la base.");
    process.exit(1);
  }

  const sql = getSql();

  for (const creator of creators) {
    await insertRow("creators", { ...creator, userId: null }, {
      conflictColumns: ["username"],
      updateColumns: [
        "displayName",
        "bio",
        "avatarUrl",
        "bannerUrl",
        "category",
        "impulsePrice",
        "availableBalance",
        "totalGrossEarned",
        "totalFeesPaid",
        "cbuCvu",
        "alias",
        "bankName",
        "cuitCuil",
        "accountHolder",
        "instagram",
        "twitter",
        "youtube",
        "twitch",
        "website",
        "isVerified",
      ],
    });
  }

  for (const goal of goals) {
    await insertRow("goals", goal, {
      conflictColumns: ["id"],
      updateColumns: ["title", "description", "targetAmount", "currentAmount", "status"],
    });
  }

  for (const donation of donations) {
    await insertRow(
      "donations",
      { ...donation, paymentProvider: "Mercado Pago", paymentStatus: "completed" },
      { conflictColumns: ["id"], updateColumns: ["message", "creatorReply", "grossAmount"] },
    );
  }

  for (const withdrawal of withdrawals) {
    await insertRow("withdrawals", withdrawal, {
      conflictColumns: ["id"],
      updateColumns: ["amount", "status", "adminNote", "transferReference", "processedAt"],
    });
  }

  const counts = await sql`
    select
      (select count(*) from creators) as creators,
      (select count(*) from goals) as goals,
      (select count(*) from donations) as donations,
      (select count(*) from withdrawals) as withdrawals
  `;

  // Los ids se insertan explícitos: hay que dejar las secuencias alineadas
  // para que un creador o una donación nueva no choque con la primary key.
  for (const table of ["creators", "goals", "donations", "withdrawals"]) {
    await sql.unsafe(
      `select setval(pg_get_serial_sequence('${table}', 'id'), coalesce((select max(id) from "${table}"), 1))`,
    );
  }

  console.log("Aguante sembrado:", counts[0]);
  await sql.end();
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
