const crypto = require("node:crypto");
const { promisify } = require("node:util");
const User = require("../models/userModel");
const { errorHttp } = require("../middlewares/errorHandler");

const scrypt = promisify(crypto.scrypt);
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const passwordPattern = /^(?=.*[A-Za-z])(?=.*\d).{8,128}$/;

async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derivedKey = await scrypt(password, salt, 64);
  return `scrypt$${salt}$${derivedKey.toString("hex")}`;
}

async function verifyPassword(password, storedHash) {
  const [algorithm, salt, hash] = storedHash.split("$");
  if (algorithm !== "scrypt" || !salt || !hash) return false;
  const expected = Buffer.from(hash, "hex");
  const actual = await scrypt(password, salt, expected.length);
  return (
    expected.length === actual.length &&
    crypto.timingSafeEqual(expected, actual)
  );
}

function signInToken(user) {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw errorHttp(500, "JWT_SECRET wajib diatur minimal 32 karakter");
  }
  const jwt = require("jsonwebtoken");
  return jwt.sign(
    { email: user.email, role: user.role },
    process.env.JWT_SECRET,
    {
      subject: user.id,
      expiresIn: process.env.JWT_EXPIRES_IN || "1h",
      algorithm: "HS256",
    },
  );
}

exports.register = async (req, res, next) => {
  const body = req.body || {};
  const nama = body.profile && body.profile.nama;
  const email = body.email;
  const password = body.password;

  if (
    typeof nama !== "string" ||
    nama.trim().length < 2 ||
    nama.trim().length > 80
  ) {
    return next(errorHttp(400, "Nama harus berisi 2 sampai 80 karakter"));
  }
  if (
    typeof email !== "string" ||
    email.trim().length > 254 ||
    !emailPattern.test(email.trim())
  ) {
    return next(errorHttp(400, "Format email tidak valid"));
  }
  if (typeof password !== "string" || !passwordPattern.test(password)) {
    return next(
      errorHttp(400, "Password harus 8-128 karakter, berisi huruf dan angka"),
    );
  }

  try {
    const user = await User.create({
      profile: { nama: nama.trim() },
      email: email.trim().toLowerCase(),
      passwordHash: await hashPassword(password),
    });

    res.status(201).json({
      status: "success",
      message: "Akun berhasil didaftarkan",
      data: {
        id: user.id,
        nama: user.profile.nama,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    if (error.code === 11000 && error.keyPattern && error.keyPattern.email) {
      return next(errorHttp(409, "Email sudah terdaftar"));
    }
    return next(error);
  }
};

exports.login = async (req, res, next) => {
  const email =
    typeof req.body?.email === "string"
      ? req.body.email.trim().toLowerCase()
      : "";
  const password = req.body?.password;
  if (
    !emailPattern.test(email) ||
    typeof password !== "string" ||
    password.length > 128
  ) {
    return next(errorHttp(401, "Email atau password salah"));
  }

  const user = await User.findOne({ email }).select("+passwordHash");
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return next(errorHttp(401, "Email atau password salah"));
  }

  res.status(200).json({
    status: "success",
    message: "Login berhasil",
    data: {
      token: signInToken(user),
      user: {
        id: user.id,
        nama: user.profile.nama,
        email: user.email,
        role: user.role,
      },
    },
  });
};
