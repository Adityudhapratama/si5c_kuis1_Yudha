const crypto = require('node:crypto');
const { promisify } = require('node:util');
const User = require('../models/userModel');
const { errorHttp } = require('../middlewares/errorHandler');

const scrypt = promisify(crypto.scrypt);
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const passwordPattern = /^(?=.*[A-Za-z])(?=.*\d).{8,128}$/;

async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = await scrypt(password, salt, 64);
  return `scrypt$${salt}$${derivedKey.toString('hex')}`;
}

exports.register = async (req, res, next) => {
  const body = req.body || {};
  const nama = body.profile && body.profile.nama;
  const email = body.email;
  const password = body.password;

  if (typeof nama !== 'string' || nama.trim().length < 2 || nama.trim().length > 80) {
    return next(errorHttp(400, 'Nama harus berisi 2 sampai 80 karakter'));
  }
  if (
    typeof email !== 'string' ||
    email.trim().length > 254 ||
    !emailPattern.test(email.trim())
  ) {
    return next(errorHttp(400, 'Format email tidak valid'));
  }
  if (typeof password !== 'string' || !passwordPattern.test(password)) {
    return next(errorHttp(400, 'Password harus 8-128 karakter, berisi huruf dan angka'));
  }

  try {
    const user = await User.create({
      profile: { nama: nama.trim() },
      email: email.trim().toLowerCase(),
      passwordHash: await hashPassword(password),
    });

    res.status(201).json({
      status: 'success',
      message: 'Akun berhasil didaftarkan',
      data: {
        id: user.id,
        nama: user.profile.nama,
        email: user.email,
      },
    });
  } catch (error) {
    if (error.code === 11000 && error.keyPattern && error.keyPattern.email) {
      return next(errorHttp(409, 'Email sudah terdaftar'));
    }
    return next(error);
  }
};
