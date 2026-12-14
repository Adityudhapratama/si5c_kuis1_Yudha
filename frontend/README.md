# Podcast Studio frontend

Frontend React + Vite untuk API podcast.

## Menjalankan lokal

1. Pastikan MongoDB berjalan dan `MONGODB_URI` serta `API_KEY` sudah diatur pada `.env` di root project.
2. Jalankan backend dari root: `npm run dev`.
3. Salin `.env.example` menjadi `.env` di folder `frontend` jika alamat API berbeda dari default.
4. Jalankan frontend: `npm run dev --prefix frontend`, lalu buka URL yang ditampilkan Vite.

Frontend menggunakan `/api` sebagai base URL. Vite meneruskan request ke backend dan menambahkan API key dari `.env` root hanya pada operasi tulis podcast; key tidak dikirim ke bundle browser.

## Routes

- `/` — daftar podcast dengan filter, sorting, dan pagination.
- `/podcasts/new` — form podcast dengan validasi dan nested `hostDetail`.
- `/register` — form pendaftaran dengan validasi sisi klien dan server.

Pendaftaran mengirim `profile.nama`, `email`, dan `password` ke `POST /auth/register`. Password disimpan sebagai hash.
