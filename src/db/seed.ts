import { getDb } from "@/lib/db";
import { doctors } from "@/db/schema";

const SEED_DOCTORS = [
  {
    id: "nilufar-karimova",
    name: "Nilufar Karimova",
    specialtyKey: "therapy",
    bioUz:
      "Oilaviy shifokor. 12 yillik tajriba. Ichki kasalliklar, davolash nazorati va profilaktik tekshiruvlar.",
    bioRu:
      "Семейный врач. 12 лет практики. Внутренние заболевания, контроль лечения и профилактические осмотры.",
    photo: "/images/doctors/nilufar-karimova.png",
    room: "201-xona",
    workDays: [0, 1, 2, 3, 4, 5],
    slotMinutes: 30,
    sortOrder: 1,
  },
  {
    id: "jasur-ergashev",
    name: "Jasur Ergashev",
    specialtyKey: "stomatology",
    bioUz:
      "Tish shifokori. Og'riqli stomatologiya va estetik tiklash. Bolalar bilan ishlash tajribasi bor.",
    bioRu:
      "Стоматолог. Болевая стоматология и эстетическая реставрация. Имеет опыт работы с детьми.",
    photo: "/images/doctors/jasur-ergashev.png",
    room: "105-xona",
    workDays: [1, 2, 3, 4, 5, 6],
    slotMinutes: 30,
    sortOrder: 2,
  },
  {
    id: "kamola-yusupova",
    name: "Kamola Yusupova",
    specialtyKey: "pediatrics",
    bioUz:
      "Bolalar shifokori. Immun tizim, ortiqcha vazn va tez-tez bo'laydigan kasalliklar bo'yicha maslahat beradi.",
    bioRu:
      "Педиатр. Консультации по иммунитету, лишнему весу и часто повторяющимся заболеваниям.",
    photo: "/images/doctors/kamola-yusupova.png",
    room: "302-xona",
    workDays: [0, 1, 2, 3, 4],
    slotMinutes: 30,
    sortOrder: 3,
  },
  {
    id: "bobur-saidov",
    name: "Bobur Saidov",
    specialtyKey: "dermatology",
    bioUz:
      "Dermatolog. Teri kasalliklari,allergiya va soch muammolarini davolash. Kosmetologik maslahat ham beradi.",
    bioRu:
      "Дерматолог. Лечение кожных заболеваний, аллергии и проблем с волосами. Также даёт косметологические консультации.",
    photo: "/images/doctors/bobur-saidov.png",
    room: "210-xona",
    workDays: [0, 1, 2, 4, 5],
    slotMinutes: 30,
    sortOrder: 4,
  },
];

export async function seed() {
  const db = await getDb();
  for (const doctor of SEED_DOCTORS) {
    await db
      .insert(doctors)
      .values(doctor)
      .onConflictDoUpdate({
        target: doctors.id,
        set: {
          name: doctor.name,
          specialtyKey: doctor.specialtyKey,
          bioUz: doctor.bioUz,
          bioRu: doctor.bioRu,
          photo: doctor.photo,
          room: doctor.room,
          workDays: doctor.workDays,
          slotMinutes: doctor.slotMinutes,
          sortOrder: doctor.sortOrder,
        },
      });
  }
  return SEED_DOCTORS.length;
}

const isDirectRun = process.argv[1]?.includes("seed");
if (isDirectRun) {
  seed()
    .then((count) => {
      console.log(`Seeded ${count} doctors.`);
      process.exit(0);
    })
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}
