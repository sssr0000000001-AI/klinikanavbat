# KlinikaNavbat

Kichik klinika uchun onlayn navbat. Bemor shifokorni tanlaydi, bo'sh vaqtni tanlaydi,
ism-familiya va telefon raqamini qoldiradi, darhol navbat kodini oladi. Klinikaning
administratori esa barcha navbatlarni bitta ro'yxatda ko'rib, holatini o'zgartiradi.

## Ishga tushirilgan holat

| Nima | Manzil |
| --- | --- |
| Ilova | https://klinikanavbat.vercel.app |
| Admin paneli | https://klinikanavbat.vercel.app/admin |
| Repo | https://github.com/sssr0000000001-AI/klinikanavbat |

Ma'lumotlar bazasi Vercel orqali o'rnatilgan Neon (free tier). Migratsiyalar va
shifokorlar seed'i bajarilgan, shuning uchun ilova darhol ishlaydi.

## Nimani qiladi

- Shifokorni tanlash: 4 ta shifokor, mutaxassisligi, xonasi va ish kunlari bilan
- Vaqt tanlash: 09:00 dan 17:00 gacha, 30 daqiqalik slotlar, keyingi 14 kun
- Telefon validatsiyasi: +998 formatida, operator kodi tekshiriladi
- Navbat kodi: tasdiqlagach chiqadi, masalan NV-4821
- Kod orqali tekshirish: bemor kodini kiritib navbat holatini ko'radi
- Admin paneli: sana, shifokor va holat bo'yicha filtr, umumiy statistika
- Holatni o'zgartirish: kutilmoqda, keldi, bekor qilindi, kelmadi
- UZ va RU tillari, bitta tugma bilan almashadi
- Telegram bot: Web App tugmasi orqali navbat olish, /code buyrug'i bilan tekshirish

## Texnologiyalar

| Qism | Nima ishlatilgan |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Stil | Tailwind CSS v4, Literata (sarlavha) + Inter (matn) |
| Ma'lumotlar bazasi | PostgreSQL, Drizzle ORM |
| Lokal baza | PGlite (WASM PostgreSQL), alohida o'rnatish kerak emas |
| Tekshiruv | Vitest |
| Deploy | Vercel |

## Tezkor ishga tushirish

Node.js 20 yoki yangiroq kerak.

    npm install
    npm run dev

Brauzerda http://localhost:3000 ni oching.

`DATABASE_URL` belgilanmagan bo'lsa, ilova o'z ichidagi PGlite bazasini `.data/pg`
papkasida yaratadi va migratsiyalarni avtomatik qo'llaydi. Shifokorlarni qo'shish uchun:

    npm run db:seed

### .env fayli

    ADMIN_USERNAME=admin
    ADMIN_PASSWORD=tanlangan-parol
    ADMIN_SESSION_SECRET=uzun-tasodifiy-matn
    DATABASE_URL=postgres://...        # faqat production uchun
    TELEGRAM_BOT_TOKEN=                # ixtiyoriy
    TELEGRAM_WEBHOOK_SECRET=            # ixtiyoriy, lekin tavsiya qilinadi
    NEXT_PUBLIC_SITE_URL=https://...   # ixtiyoriy

## Admin paneli

Manzil: /admin

| Login | Parol |
| --- | --- |
| admin | Klinika2026! |

Bu demo hisob. Repo ommaviy bo'lgani uchun parolni darhol almashtiring: Vercel
muhitida `ADMIN_PASSWORD` va `ADMIN_SESSION_SECRET` ni o'z qiymatingizga o'zgartiring.
Sessiya 12 soat davomida saqlanadi, cookie `httpOnly` va `sameSite=lax` belgisi bilan.

## Neon bilan ishlash

Eng tez yo'l: Vercel marketplace orqali Neon o'rnatish. Bazani Vercel hodisalarida
bo'ladi va `DATABASE_URL` avtomatik qo'yiladi.

    npm i -g vercel
    vercel login
    vercel install neon --name klinikanavbat-db
    npm run db:migrate
    npm run db:seed

Qo'lda ishga tushirish yo'li: neon.tech da bepul hisob yarating, connection string'ni
oling (odatda `postgresql://...`) va `.env` faylga `DATABASE_URL` sifatida yozing.
Supabase'dan foydalanilsa, connection string'ning oxiriga `?sslmode=require` qo'yiladi.

## Vercel ga deploy qilish

    npm i -g vercel
    vercel login
    vercel --prod

Deploy qilishdan oldin Vercel muhitida quyidagi o'zgaruvchilarni qo'ying:

    vercel env add ADMIN_USERNAME --value "admin" --environment production,preview,development
    vercel env add ADMIN_PASSWORD --value "parol" --environment production,preview,development
    vercel env add ADMIN_SESSION_SECRET --value "uzun-tasodifiy-matn" --environment production,preview,development
    vercel env add NEXT_PUBLIC_SITE_URL --value "https://klinikanavbat.vercel.app" --environment production,preview,development

`DATABASE_URL` Neon integratsiyasi orqali o'zi qo'yiladi.

Migratsiyalarni bir marta production bazada ishga tushiring:

    DATABASE_URL=postgres://... npm run db:migrate
    DATABASE_URL=postgres://... npm run db:seed

## Telegram bot

1. @BotFather'da bot yarating va token oling.
2. `.env` ga `TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET` va `NEXT_PUBLIC_SITE_URL` yozing.
3. Deploy qilingandan keyin webhook'ni ro'yxatdan o'tkazing:

       npm run telegram:setup

Bot /book buyrug'ida Web App tugmasini ko'rsatadi, u esa ilovaning /book sahifasini
ochadi. /code NV-4821 buyrug'i bilan navbat holatini Telegram'da tekshirish mumkin.

## Testlar

    npm test

Testlar PGlite ustida ishlaydi, tashqi bazaga ulanish talab qilmaydi. Ularda slot
to'ri, telefon qoidalari, o'tgan vaqtga yozilish, ish kuni bo'lmagan sana va eng muhimi
bir slotga parallel so'rov yuborilganda faqat bitta yozuv qolishi tekshiriladi.

## Loyiha tuzilmasi

    src/app/          sahifalar va API marshrutlari
    src/db/           schema, ulanish, seed
    src/lib/          qoidalar: vaqt, telefon, booking, sessiya, i18n
    src/components/   UI komponentlari
    tests/            Vitest testlari
    scripts/          migratsiya va Telegram setup
    docs/             dizayn hujjati

## Qarorlar va ularning sababi

Bir shifokorning bir vaqtga ikki bemor yozilmasligi ilova kodida emas, ma'lumotlar
bazorasida qisman unique index orqali ta'minlanadi, chunki ikki odam bir vaqtda tugma
bossa ilova ichidagi "avval bo'shmi, keyin yoz" tekshiruvi o'zgarish orasida uzilib
qolishi mumkin, baza esa bitta atomik qaror qabul qiladi. Prisma o'rniga Drizzle
tanlandi, chunki bu yerda ikki jadval va bitta qisman index kerak edi va Drizzle shu
SQL'ni PGlite ustida ham, Neon ustida ham ishlatishga imkon beradi, ya'ni lokal
ishlab chiqarish bilan production bitta kod bilan yuradi. O'zbekistonda yozilish
yili kechirilmaganligi uchun klinikadagi vaqt doimiy UTC+5 va shuning uchun timezone
kutubxonasini umuman ishlatilmadi. Admin autentifikatsiyasi alohida foydalanuvchi
jadvali emas, balki .env dagi `ADMIN_USERNAME` va `ADMIN_PASSWORD` dan olinadi, chunki
kichik klinikaning bitta administratori bor va parolni o'zgartirish muhit
o'zgaruvchisini almashtirish bilan bir xil qadam. Tilni alohida ilova qilish o'rniga
bitta lug'at ishlatildi, chunki har bir matn ikkala tilda ham yozilgan va shifokor
mutaxassisligi ham shu lug'at kaliti orqali tarjima qilinadi. Telegram bot uchun alohida
booking oqimi yozilmadi, zero bot Web App tugmasi orqali ilovaning o'z /book sahifasini
ochadi va shu bilan bitta qoidalar bazasi saqlanadi.

Batafsil texnik qarorlar:
[docs/superpowers/specs/2026-12-06-klinikanavbat-design.md](docs/superpowers/specs/2026-12-06-klinikanavbat-design.md)
