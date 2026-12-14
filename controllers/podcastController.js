const podcastModel = require('../models/podcastModel');
const { errorHttp } = require('../middlewares/errorHandler');

function validasiPodcast({ judul, host, kategori, jumlahEpisode, bahasa, hostDetail }) {
  if (
    ![judul, host, kategori].every(
      (value) => typeof value === 'string' && value.trim() !== ''
    )
  ) {
    return 'Field judul, host, dan kategori wajib diisi';
  }

  if (
    jumlahEpisode !== undefined &&
    (typeof jumlahEpisode !== 'number' || !Number.isFinite(jumlahEpisode) || jumlahEpisode < 0)
  ) {
    return 'jumlahEpisode harus berupa angka yang valid';
  }

  if (bahasa !== undefined && typeof bahasa !== 'string') {
    return 'bahasa harus berupa teks';
  }

  if (
    hostDetail !== undefined &&
    (hostDetail === null || typeof hostDetail !== 'object' || Array.isArray(hostDetail))
  ) {
    return 'hostDetail harus berupa object';
  }

  if (hostDetail) {
    for (const field of ['bio', 'akunMediaSosial']) {
      if (hostDetail[field] !== undefined && typeof hostDetail[field] !== 'string') {
        return `hostDetail.${field} harus berupa teks`;
      }
    }
  }

  return null;
}

function susunDataPodcast({ judul, host, kategori, jumlahEpisode, bahasa, hostDetail }) {
  const data = {
    judul: judul.trim(),
    host: host.trim(),
    kategori: kategori.trim(),
  };

  if (jumlahEpisode !== undefined) data.jumlahEpisode = jumlahEpisode;
  if (bahasa !== undefined) data.bahasa = bahasa.trim();
  if (hostDetail !== undefined) {
    data.hostDetail = {
      ...(hostDetail.bio !== undefined && { bio: hostDetail.bio.trim() }),
      ...(hostDetail.akunMediaSosial !== undefined && {
        akunMediaSosial: hostDetail.akunMediaSosial.trim(),
      }),
    };
  }

  return data;
}

function queryString(value, name) {
  if (value === undefined) return undefined;
  if (typeof value !== 'string' || value.length > 100) {
    throw errorHttp(400, `Parameter ${name} harus berupa teks maksimal 100 karakter`);
  }
  return value.trim() || undefined;
}

function positiveInteger(value, name, defaultValue, maxValue) {
  if (value === undefined) return defaultValue;
  if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value)) {
    throw errorHttp(400, `Parameter ${name} harus berupa bilangan bulat positif`);
  }

  const number = Number(value);
  if (!Number.isSafeInteger(number) || number > maxValue) {
    throw errorHttp(400, `Parameter ${name} di luar batas yang diizinkan`);
  }
  return number;
}

const sortFields = new Set(['judul', 'host', 'jumlahEpisode', 'bahasa', 'createdAt']);
const projectionFields = new Set([
  'judul',
  'host',
  'hostDetail',
  'kategori',
  'jumlahEpisode',
  'bahasa',
  'createdAt',
  'updatedAt',
]);

// GET /podcasts
exports.getAll = async (req, res) => {
  const page = positiveInteger(req.query.page, 'page', 1, Number.MAX_SAFE_INTEGER);
  const limit = positiveInteger(req.query.limit, 'limit', 10, 100);
  const skip = (page - 1) * limit;
  if (!Number.isSafeInteger(skip)) {
    throw errorHttp(400, 'Kombinasi page dan limit terlalu besar');
  }

  const sortField = queryString(req.query.sort, 'sort') || 'createdAt';
  if (!sortFields.has(sortField)) {
    throw errorHttp(400, `sort harus salah satu dari: ${[...sortFields].join(', ')}`);
  }

  const order = queryString(req.query.order, 'order') || 'desc';
  if (!['asc', 'desc'].includes(order.toLowerCase())) {
    throw errorHttp(400, 'order harus asc atau desc');
  }

  let projection;
  const fields = queryString(req.query.fields, 'fields');
  if (fields) {
    const selectedFields = [...new Set(fields.split(',').map((field) => field.trim()))];
    if (
      selectedFields.some((field) => !projectionFields.has(field)) ||
      selectedFields.length === 0
    ) {
      throw errorHttp(400, `fields hanya boleh berisi: ${[...projectionFields].join(', ')}`);
    }
    projection = selectedFields.join(' ');
  }

  const { data, total } = await podcastModel.getAll({
    kategori: queryString(req.query.kategori, 'kategori'),
    judul: queryString(req.query.judul, 'judul'),
    host: queryString(req.query.host, 'host'),
    bahasa: queryString(req.query.bahasa, 'bahasa'),
    sort: {
      [sortField]: order.toLowerCase() === 'asc' ? 1 : -1,
      _id: 1,
    },
    projection,
    skip,
    limit,
  });

  res.status(200).json({
    status: 'success',
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
};

// GET /podcasts/:id
exports.getById = async (req, res, next) => {
  if (!podcastModel.isValidId(req.params.id)) {
    return next(errorHttp(400, 'ID podcast tidak valid'));
  }

  const podcast = await podcastModel.getById(req.params.id);
  if (!podcast) return next(errorHttp(404, 'Data podcast tidak ditemukan'));

  res.status(200).json(podcast);
};

// POST /podcasts
exports.create = async (req, res, next) => {
  const body = req.body || {};
  const pesanError = validasiPodcast(body);
  if (pesanError) return next(errorHttp(400, pesanError));

  const podcastBaru = await podcastModel.create(susunDataPodcast(body));
  res.status(201).json({
    status: 'success',
    message: 'Podcast berhasil ditambahkan',
    data: podcastBaru,
  });
};

// PUT /podcasts/:id
exports.update = async (req, res, next) => {
  if (!podcastModel.isValidId(req.params.id)) {
    return next(errorHttp(400, 'ID podcast tidak valid'));
  }

  const body = req.body || {};
  const podcastLama = await podcastModel.getById(req.params.id);
  if (!podcastLama) {
    return next(errorHttp(404, 'Data podcast tidak ditemukan'));
  }

  const pesanError = validasiPodcast(body);
  if (pesanError) return next(errorHttp(400, pesanError));

  const podcastDiubah = await podcastModel.update(
    req.params.id,
    susunDataPodcast(body)
  );
  res.status(200).json({
    status: 'success',
    message: 'Podcast berhasil diperbarui',
    data: podcastDiubah,
  });
};

// DELETE /podcasts/:id
exports.remove = async (req, res, next) => {
  if (!podcastModel.isValidId(req.params.id)) {
    return next(errorHttp(400, 'ID podcast tidak valid'));
  }

  const podcastDihapus = await podcastModel.remove(req.params.id);
  if (!podcastDihapus) {
    return next(errorHttp(404, 'Data podcast tidak ditemukan'));
  }

  res.status(200).json({
    status: 'success',
    message: 'Podcast berhasil dihapus',
    data: podcastDihapus,
  });
};
