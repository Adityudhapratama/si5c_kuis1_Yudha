const mongoose = require('mongoose');
const categoryModel = require('./categoryModel');

const hostDetailSchema = new mongoose.Schema(
  {
    bio: { type: String, trim: true, maxlength: 500 },
    akunMediaSosial: { type: String, trim: true, maxlength: 100 },
  },
  { _id: false }
);

const podcastSchema = new mongoose.Schema(
  {
    judul: { type: String, required: true, trim: true },
    host: { type: String, required: true, trim: true },
    hostDetail: { type: hostDetailSchema, default: undefined },
    kategori: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
    },
    jumlahEpisode: { type: Number, min: 0, default: 0 },
    bahasa: { type: String, trim: true, default: 'Indonesia' },
  },
  { timestamps: true }
);

podcastSchema.index({ kategori: 1, createdAt: -1 });

const Podcast = mongoose.model('Podcast', podcastSchema);

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function getAll({
  kategori,
  judul,
  host,
  bahasa,
  sort,
  projection,
  skip,
  limit,
}) {
  const filter = {};

  if (kategori) {
    const category = await categoryModel.findByName(kategori);
    if (!category) return { data: [], total: 0 };
    filter.kategori = category._id;
  }
  if (judul) filter.judul = { $regex: escapeRegex(judul), $options: 'i' };
  if (host) filter.host = { $regex: escapeRegex(host), $options: 'i' };
  if (bahasa) filter.bahasa = { $regex: escapeRegex(bahasa), $options: 'i' };

  const query = Podcast.find(filter).sort(sort).skip(skip).limit(limit);
  if (projection) query.select(projection);

  if (!projection || projection.split(/\s+/).includes('kategori')) {
    query.populate('kategori', 'nama');
  }

  const [data, total] = await Promise.all([
    query.lean(),
    Podcast.countDocuments(filter),
  ]);

  return { data, total };
}

function getById(id) {
  return Podcast.findById(id).populate('kategori', 'nama').lean();
}

async function create(data) {
  const category = await categoryModel.getOrCreate(data.kategori);
  const podcast = await Podcast.create({
    ...data,
    kategori: category._id,
  });
  return podcast.populate('kategori', 'nama');
}

async function update(id, data) {
  const category = await categoryModel.getOrCreate(data.kategori);
  const updateData = {
    $set: { ...data, kategori: category._id },
    $unset: {},
  };
  for (const field of ['jumlahEpisode', 'bahasa', 'hostDetail']) {
    if (data[field] === undefined) updateData.$unset[field] = 1;
  }
  if (Object.keys(updateData.$unset).length === 0) delete updateData.$unset;

  return Podcast.findByIdAndUpdate(
    id,
    updateData,
    { new: true, runValidators: true }
  ).populate('kategori', 'nama');
}

function remove(id) {
  return Podcast.findByIdAndDelete(id).populate('kategori', 'nama');
}

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove,
  isValidId: mongoose.isValidObjectId,
};
