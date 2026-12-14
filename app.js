require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const logger = require('./middlewares/logger');
const { notFoundHandler, errorHandler } = require('./middlewares/errorHandler');

const podcastRoutes = require('./routes/podcastRoutes');
const authRoutes = require('./routes/authRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// ---------- Middleware global ----------
app.use(logger);
app.use(cors({
  origin: process.env.CORS_ORIGIN,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
}));
app.use(express.json());

// ---------- Route dasar ----------
app.get('/', (req, res) => {
  res.json({
    nama: 'Adit Yudha Pratama',
    npm: '2428240163',
    topik: 37,
    resource: '/podcasts',
    endpoints: {
      getAll: 'GET /podcasts',
      getById: 'GET /podcasts/:id',
      create: 'POST /podcasts',
      update: 'PUT /podcasts/:id',
      delete: 'DELETE /podcasts/:id',
      register: 'POST /auth/register',
      filter: 'GET /podcasts?kategori=pendidikan&judul=belajar&host=sinta&bahasa=indonesia',
      query: 'GET /podcasts?page=1&limit=10&sort=judul&order=asc&fields=judul,host,kategori',
    },
    relasi: {
      embedded: 'hostDetail.bio dan hostDetail.akunMediaSosial tersimpan di dokumen podcast',
      referenced: 'kategori menyimpan ObjectId yang merujuk ke collection categories',
    },
  });
});

// ---------- Route per modul ----------
app.use('/podcasts', podcastRoutes);
app.use('/auth', authRoutes);

// ---------- Handler 404 dan error handler (paling bawah) ----------
app.use(notFoundHandler);
app.use(errorHandler);

async function startServer() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI wajib diatur sebelum server dijalankan');
  }

  await mongoose.connect(process.env.MONGODB_URI);
  app.listen(PORT, () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
  });
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error('Gagal menghubungkan ke MongoDB:', error);
    process.exitCode = 1;
  });
}

module.exports = app;
