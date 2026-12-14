const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const passwordPattern = /^(?=.*[A-Za-z])(?=.*\d).{8,128}$/

export function validateRegistration(form) {
  const errors = {}
  const name = form.profile.nama.trim()
  const email = form.account.email.trim()

  if (name.length < 2 || name.length > 80) {
    errors['profile.nama'] = 'Nama harus berisi 2 sampai 80 karakter.'
  }
  if (email.length > 254 || !emailPattern.test(email)) {
    errors['account.email'] = 'Masukkan alamat email yang valid.'
  }
  if (!passwordPattern.test(form.account.password)) {
    errors['account.password'] = 'Gunakan 8-128 karakter, minimal satu huruf dan satu angka.'
  }
  if (form.account.confirmPassword !== form.account.password) {
    errors['account.confirmPassword'] = 'Konfirmasi password belum sama.'
  }

  return errors
}

export function validatePodcast(form) {
  const errors = {}
  if (!form.judul.trim()) errors.judul = 'Judul podcast wajib diisi.'
  if (!form.host.trim()) errors.host = 'Nama host wajib diisi.'
  if (!form.kategori.trim()) errors.kategori = 'Kategori wajib diisi.'

  if (form.jumlahEpisode !== '' && (
    !Number.isInteger(Number(form.jumlahEpisode)) ||
    Number(form.jumlahEpisode) < 0
  )) {
    errors.jumlahEpisode = 'Jumlah episode harus berupa bilangan bulat minimal 0.'
  }
  if (form.hostDetail.bio.length > 500) {
    errors['hostDetail.bio'] = 'Bio maksimal 500 karakter.'
  }
  if (form.hostDetail.akunMediaSosial.length > 100) {
    errors['hostDetail.akunMediaSosial'] = 'Akun media sosial maksimal 100 karakter.'
  }

  return errors
}
