# KlinikaNavbat — dizayn hujjati

Tarix: 2026-12-06

## Maqsad

Kichik klinika uchun onlayn navbat: bemor shifokorni tanlaydi, bo'sh vaqtni tanlaydi,
ism-familiya va telefon raqamini qoldiradi, tasdiqlagach navbat kodi (NV-4821 shaklida)
oladi. Admin barcha navbatlarni bitta ro'yxatda ko'radi va holatini o'zgartiradi.

## Texnik qarorlar

**Next.js 16 (App Router) + TypeScript.** Bitta ilova ichida bemor va admin sahifalari,
barcha til bir xil ilovada, bir xil kod bazasida.

**Drizzle ORM + PostgreSQL.** Prisma ixtiyoriy bo'lgan holda Drizzle tanlandi: schema
kichik, migratsiyalar SQL fayl ko'rinishida (tekshirilishi oson), va PGlite bilan
bir xil SQL dialect'ni ishlatadi. Bu lokal ishlab chiqarishda alohida Postgres
o'rnatishni talab qilmaydi.

**Neon / Supabase uchun DATABASE_URL.** Lokal ishlab chiqarishda DATABASE_URL bo'lmasa
PGlite (WASM PostgreSQL) ishlatiladi, .data/pg papkasida saqlanadi. Production'da
DATABASE_URL qo'yiladi, kod o'zgarmaydi.

**Qisman unique index — "bir slotga ikki bemor" qoidasi.** Boshqaruv ilova ichida emas,
ma'lumotlar bazorasida: appointments_slot_uniq indeksi (doctor_id, slot_date,
slot_start) ustunlarida status <> 'cancelled' sharti bilan yaratilgan. Yozuv
INSERT ... ON CONFLICT DO NOTHING bilan bajariladi, shuning uchun ikki bemor bir vaqtda
bosganda ikkalasi ham xato qilmaydi: qat'iyan biri yoziladi, ikkinchisi 409 oladi.
"Bekor qilindi" holati slotni bo'shatadi.

**O'tgan vaqtga yozilmaslik.** Klinikadagi vaqt doimiy UTC+5 (O'zbekistonda DST yo'q),
shuning uchun maxsus kutubxona kerak emas. Slot boshlanishiga kamida 30 daqiqa qolishi
shart, aks holda bemor kelib ulgurmasligi mumkin.

**Admin autentifikatsiyasi.** Login va parol .env dan olinadi (ADMIN_USERNAME,
ADMIN_PASSWORD). Sessiya cookie'si HMAC-SHA256 imzolangan, httpOnly, 12 soatlik.
Parol solishtirish timingSafeEqual bilan, reja bo'yicha to'liq tekshirilmaydi.

**Til.** To'liq UZ/RU tarjima, cookie'da saqlanadi, sahifa qayta yuklanmaydi.
Shifokor mutaxassisligi ham tarjima qilinadi, shuning uchun specialtyKey ustuni
lug'at kaliti sifatida saqlanadi.

**Telegram bot (bonus).** Bot Web App tugmasi orqali veb-ilovaning o'z navbat olish
sahifasini ochadi, ya'ni ikki xil booking interfeysi birga saqlanmaydi. /code NV-4821
buyrug'i orqali navbat holatini Telegram'da tekshirish mumkin. Webhook maxsus
secret_token bilan himoyalangan.

**Kalendar server hisoblanadi.** Kunlar ro'yxati klientda emas, /book sahifasi
serverda hisoblanadi (getBookableDates): bugungi kun slotlari o'tib ketgan bo'lsa yoki
kun to'liq band bo'lsa, u sana umuman ko'rsatilmaydi. Sababi oddiy: bemor dastlab
ochganda bo'sh katak ko'rmasligi kerak, aks holda u o'ziga o'zi "vqt qolmadi" degan
xatoni ko'radi va qaytib ketadi. Klient faqat server bergan sanalarni ko'rsatadi.

## Arxitektura

    src/
      app/
        page.tsx                 — landing sahifa
        book/                    — bemorning navbat olish oqimi
        check/                   — kod orqali navbatni tekshirish
        admin/                   — login va boshqaruv paneli
        api/availability/        — bo'sh vaqtlar (GET)
        api/appointments/        — navbat yaratish (POST)
        api/appointments/code/   — kod orqali qidirish (GET)
        api/telegram/webhook/    — Telegram bot
      db/
        schema.ts                — Drizzle schema
        client.ts                — Postgres yoki PGlite ulanishi
        seed.ts                  — shifokorlar ma'lumotlari
      lib/
        clinic.ts                — vaqt, slot va sana yordamchilari
        phone.ts                 — +998 validatsiyasi va normalizatsiya
        booking.ts               — booking service (qoidalar shu yerda)
        session.ts, password.ts  — admin autentifikatsiyasi
        i18n/                    — UZ/RU lug'atlari
      components/                — UI komponentlari
    tests/                       — vitest testlari

## Dizayn yo'nalishi

Iliq klinik: ivory fon (#fbf8f2), chuqur yashil (#2c5a48), sariq-oker urg'u
(#a95c37). Sarlavhalar serif (Literata), matn sans-serif (Inter). Tillarning ikkala
yozuvi ham bitta shriftda ko'rinishi uchun Literata kirillni qo'llab-quvvatlaydi.
Kartalar yumshoq soya va nozik ramka bilan ajratilgan, gradient va glassmorphism
ishlatilmagan.

Mobil birinchi: vaqt tanlash gorizontal siljitiladigan sanalar lentasi va 3-4
ustunli slot to'ri, barcha bosiladigan elementlar kamida 44px balandlikda.

## Tekshirilgan holatlar

- Navbat yaratish, kodni ko'rsatish
- Bir slotga ikki bemor (parallel so'rovlar) — test bilan tekshirilgan
- Bekor qilingan navbat slotni bo'shatadi — test bilan tekshirilgan
- O'tgan vaqtga yozilish rad etiladi — test bilan tekshirilgan
- Noto'g'ri telefon raqami rad etiladi — test bilan tekshirilgan
- Ish kuni bo'lmagan sana rad etiladi — test bilan tekshirilgan
