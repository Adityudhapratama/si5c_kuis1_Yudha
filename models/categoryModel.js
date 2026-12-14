const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
  {
    nama: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
  },
  { timestamps: true }
);

const Category = mongoose.model('Category', categorySchema);

async function getOrCreate(nama) {
  return Category.findOneAndUpdate(
    { nama: nama.trim().toLowerCase() },
    { $setOnInsert: { nama: nama.trim().toLowerCase() } },
    { new: true, upsert: true, runValidators: true }
  );
}

async function findByName(nama) {
  return Category.findOne({ nama: nama.trim().toLowerCase() }).select('_id').lean();
}

module.exports = { getOrCreate, findByName };
