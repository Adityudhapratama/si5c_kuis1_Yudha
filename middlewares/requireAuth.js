const jwt = require('jsonwebtoken');
const User = require('../models/userModel');
const { errorHttp } = require('./errorHandler');

async function requireAuth(req, res, next) {
  const authorization = req.headers.authorization || '';
  const [scheme, token] = authorization.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return next(errorHttp(401, 'Silakan login untuk melanjutkan'));
  }
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    return next(errorHttp(500, 'JWT_SECRET wajib diatur minimal 32 karakter'));
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    const user = await User.findById(payload.sub).select('_id profile email role').lean();
    if (!user) return next(errorHttp(401, 'Sesi tidak valid, silakan login kembali'));
    req.user = {
      id: user._id.toString(),
      nama: user.profile.nama,
      email: user.email,
      role: user.role || 'user',
    };
    return next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return next(errorHttp(401, 'Sesi tidak valid atau sudah berakhir, silakan login kembali'));
    }
    return next(error);
  }
}

function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') {
    return next(errorHttp(403, 'Aksi ini hanya dapat dilakukan oleh admin'));
  }
  return next();
}

module.exports = { requireAuth, requireAdmin };