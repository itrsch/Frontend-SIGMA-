/**
 * @file UserFormModal.jsx
 * @description Modal Form Pembuatan & Pembaruan Pengguna (Create / Edit User)
 * Sistem Monitoring Ruang Server RS Citra Husada Jember.
 */

import { useState, useEffect } from 'react';
import { FormField } from '../ui/FormField';
import { Input } from '../ui/Input';
import { PasswordInput } from '../ui/PasswordInput';
import { Button } from '../ui/Button';
import { userService } from '../../services/userService';
import { showSuccessToast, showErrorToast } from '../../utils/toast';

const AVAILABLE_ROLES = [
  'Super Admin',
  'IT Support',
  'Engineering',
  'Security',
  'Manajemen',
  'Guest',
];

export const UserFormModal = ({
  isOpen,
  onClose,
  onSuccess,
  user = null, // Jika null: Mode Tambah; Jika ada data: Mode Ubah
}) => {
  const isEdit = Boolean(user && (user.id || user.nik));

  const [formData, setFormData] = useState({
    nama_lengkap: '',
    nik: '',
    username: '',
    email: '',
    nomor_telepon: '',
    id_telegram: '',
    role: 'IT Support',
    status: 'Aktif',
    jabatan: '',
    unit: '',
    tipe_pegawai: 'internal',
    password: '',
    konfirmasi_password: '',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Inisialisasi nilai form saat modal dibuka atau data user berganti
  useEffect(() => {
    if (user && isEdit) {
      setFormData({
        nama_lengkap: user.nama_lengkap || user.nama || '',
        nik: user.nik || '',
        username: user.username || '',
        email: user.email || '',
        nomor_telepon: user.nomor_telepon || user.no_hp || '',
        id_telegram: user.id_telegram || '',
        role: user.role || 'IT Support',
        status: user.is_active === false || user.status === 'Nonaktif' ? 'Nonaktif' : 'Aktif',
        jabatan: user.jabatan || '',
        unit: user.unit || '',
        tipe_pegawai: user.tipe_pegawai || 'internal',
        password: '',
        konfirmasi_password: '',
      });
    } else {
      setFormData({
        nama_lengkap: '',
        nik: '',
        username: '',
        email: '',
        nomor_telepon: '',
        id_telegram: '',
        role: 'IT Support',
        status: 'Aktif',
        jabatan: '',
        unit: '',
        tipe_pegawai: 'internal',
        password: '',
        konfirmasi_password: '',
      });
    }
    setErrors({});
  }, [user, isEdit, isOpen]);

  // Handle tombol ESC untuk keluar modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.nama_lengkap.trim()) {
      newErrors.nama_lengkap = 'Nama lengkap wajib diisi.';
    } else if (formData.nama_lengkap.trim().length < 3) {
      newErrors.nama_lengkap = 'Nama lengkap minimal 3 karakter.';
    }

    if (!isEdit) {
      if (!formData.nik.trim()) {
        newErrors.nik = 'NIK wajib diisi.';
      } else if (formData.nik.trim().length < 4) {
        newErrors.nik = 'Format NIK tidak valid (minimal 4 karakter).';
      }
    }

    if (!formData.username.trim()) {
      newErrors.username = 'Username wajib diisi.';
    } else if (formData.username.trim().length < 3) {
      newErrors.username = 'Username minimal 3 karakter.';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email institusi wajib diisi.';
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email.trim())) {
        newErrors.email = 'Format alamat email tidak valid.';
      }
    }

    if (!formData.nomor_telepon.trim()) {
      newErrors.nomor_telepon = 'Nomor telepon/WA wajib diisi.';
    }

    if (!isEdit) {
      if (!formData.password) {
        newErrors.password = 'Password wajib diisi untuk pengguna baru.';
      } else if (formData.password.length < 6) {
        newErrors.password = 'Password minimal terdiri dari 6 karakter.';
      }

      if (formData.password !== formData.konfirmasi_password) {
        newErrors.konfirmasi_password = 'Konfirmasi password tidak cocok.';
      }
    } else {
      // Jika mode edit, password bersifat opsional
      if (formData.password) {
        if (formData.password.length < 6) {
          newErrors.password = 'Password baru minimal terdiri dari 6 karakter.';
        }
        if (formData.password !== formData.konfirmasi_password) {
          newErrors.konfirmasi_password = 'Konfirmasi password baru tidak cocok.';
        }
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      if (isEdit) {
        const payload = {
          nama_lengkap: formData.nama_lengkap.trim(),
          username: formData.username.trim(),
          email: formData.email.trim(),
          nomor_telepon: formData.nomor_telepon.trim(),
          id_telegram: formData.id_telegram.trim(),
          role: formData.role,
          status: formData.status,
          jabatan: formData.jabatan.trim(),
          unit: formData.unit.trim(),
          tipe_pegawai: formData.tipe_pegawai,
        };

        if (formData.password) {
          payload.password_baru = formData.password;
          payload.konfirmasi_password = formData.konfirmasi_password;
        }

        await userService.updateUser(user.id || user.nik, payload);
        showSuccessToast(
          `Data pengguna ${formData.nama_lengkap} berhasil diperbarui.`,
          'Pembaruan Berhasil'
        );
      } else {
        const payload = {
          nama_lengkap: formData.nama_lengkap.trim(),
          nik: formData.nik.trim(),
          username: formData.username.trim(),
          email: formData.email.trim(),
          nomor_telepon: formData.nomor_telepon.trim(),
          id_telegram: formData.id_telegram.trim(),
          role: formData.role,
          status: formData.status,
          jabatan: formData.jabatan.trim(),
          unit: formData.unit.trim(),
          tipe_pegawai: formData.tipe_pegawai,
          password: formData.password,
          konfirmasi_password: formData.konfirmasi_password,
        };

        await userService.createUser(payload);
        showSuccessToast(
          `Pengguna baru ${formData.nama_lengkap} (${formData.nik}) berhasil didaftarkan.`,
          'Registrasi Berhasil'
        );
      }

      onClose();
      if (onSuccess) onSuccess();
    } catch (err) {
      console.error('Gagal menyimpan data pengguna:', err);
      showErrorToast(
        err.message || 'Gagal menyimpan data pengguna ke server.',
        'Operasi Gagal'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in"
      onClick={!isSubmitting ? onClose : undefined}
      aria-modal="true"
      role="dialog"
    >
      <div
        className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden text-slate-900 dark:text-slate-100 max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {isEdit ? 'Ubah Data Pengguna' : 'Tambah Pengguna Baru'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isEdit
                ? `Memperbarui hak akses dan data profil akun NIK ${user?.nik}`
                : 'Daftarkan akun karyawan baru ke dalam sistem pemantauan ruang server.'}
            </p>
          </div>

          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
            title="Batal (Esc)"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="p-6 space-y-5 overflow-y-auto flex-1">
            {/* Bagian 1: Data Identitas Akun */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                1. Identitas Akun & Autentikasi
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Nama Lengkap" htmlFor="nama_lengkap" required error={errors.nama_lengkap}>
                  <Input
                    id="nama_lengkap"
                    name="nama_lengkap"
                    placeholder="Contoh: Agung Sunaryo, S.Kom"
                    value={formData.nama_lengkap}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    error={Boolean(errors.nama_lengkap)}
                  />
                </FormField>

                <FormField label="NIK (Nomor Induk Karyawan)" htmlFor="nik" required error={errors.nik}>
                  <Input
                    id="nik"
                    name="nik"
                    placeholder="Contoh: 0715.02124"
                    value={formData.nik}
                    onChange={handleChange}
                    disabled={isEdit || isSubmitting}
                    error={Boolean(errors.nik)}
                    className={isEdit ? 'bg-slate-100 dark:bg-slate-800/60 cursor-not-allowed font-mono' : 'font-mono'}
                  />
                </FormField>

                <FormField label="Username Sistem" htmlFor="username" required error={errors.username}>
                  <Input
                    id="username"
                    name="username"
                    placeholder="Contoh: agungsun"
                    value={formData.username}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    error={Boolean(errors.username)}
                    className="font-mono text-xs"
                  />
                </FormField>

                <FormField label="Email Institusi" htmlFor="email" required error={errors.email}>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="Contoh: agungsun@rscitrahusada.id"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    error={Boolean(errors.email)}
                  />
                </FormField>
              </div>
            </div>

            {/* Bagian 2: Hak Akses & Penugasan */}
            <div className="space-y-4 pt-2 border-t border-slate-100 dark:border-slate-800">
              <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                2. Hak Akses (RBAC) & Departemen
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Hak Akses (Role)" htmlFor="role" required error={errors.role}>
                  <select
                    id="role"
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    className="w-full px-4 py-3 text-sm rounded-xl font-medium transition-all outline-none bg-slate-50 dark:bg-slate-900/80 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700/80 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20"
                  >
                    {AVAILABLE_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </FormField>

                <FormField label="Status Akun" htmlFor="status" required error={errors.status}>
                  <select
                    id="status"
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    className="w-full px-4 py-3 text-sm rounded-xl font-medium transition-all outline-none bg-slate-50 dark:bg-slate-900/80 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700/80 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20"
                  >
                    <option value="Aktif">Aktif (Dapat Login)</option>
                    <option value="Nonaktif">Nonaktif (Akses Diblokir)</option>
                  </select>
                </FormField>

                <FormField label="Jabatan" htmlFor="jabatan" error={errors.jabatan}>
                  <Input
                    id="jabatan"
                    name="jabatan"
                    placeholder="Contoh: Ka. Unit IT / Dokter"
                    value={formData.jabatan}
                    onChange={handleChange}
                    disabled={isSubmitting}
                  />
                </FormField>

                <FormField label="Unit / Bagian" htmlFor="unit" error={errors.unit}>
                  <Input
                    id="unit"
                    name="unit"
                    placeholder="Contoh: IT / IPSRS / Direksi"
                    value={formData.unit}
                    onChange={handleChange}
                    disabled={isSubmitting}
                  />
                </FormField>

                <FormField label="Tipe Pegawai" htmlFor="tipe_pegawai" error={errors.tipe_pegawai}>
                  <select
                    id="tipe_pegawai"
                    name="tipe_pegawai"
                    value={formData.tipe_pegawai}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    className="w-full px-4 py-3 text-sm rounded-xl font-medium transition-all outline-none bg-slate-50 dark:bg-slate-900/80 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700/80 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20"
                  >
                    <option value="internal">Pegawai Internal</option>
                    <option value="external">Pegawai Eksternal (Outsource)</option>
                  </select>
                </FormField>

                <FormField label="Nomor Telepon / WhatsApp" htmlFor="nomor_telepon" required error={errors.nomor_telepon}>
                  <Input
                    id="nomor_telepon"
                    name="nomor_telepon"
                    placeholder="Contoh: 081234567890"
                    value={formData.nomor_telepon}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    error={Boolean(errors.nomor_telepon)}
                    className="font-mono text-xs"
                  />
                </FormField>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <FormField label="ID / Username Telegram (Opsional Notifikasi Bot)" htmlFor="id_telegram" error={errors.id_telegram}>
                  <Input
                    id="id_telegram"
                    name="id_telegram"
                    placeholder="Contoh: @username atau 5398922591"
                    value={formData.id_telegram}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    className="font-mono text-xs"
                  />
                </FormField>
              </div>
            </div>

            {/* Bagian 3: Kata Sandi */}
            <div className="space-y-4 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  3. Pengaturan Kata Sandi
                </h3>
                {isEdit && (
                  <span className="text-[11px] text-slate-400 italic">
                    Kosongkan jika tidak ingin mengubah password
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  label={isEdit ? 'Password Baru (Opsional)' : 'Password'}
                  htmlFor="password"
                  required={!isEdit}
                  error={errors.password}
                >
                  <PasswordInput
                    id="password"
                    name="password"
                    placeholder={isEdit ? 'Masukkan password baru...' : 'Minimal 6 karakter'}
                    value={formData.password}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    error={Boolean(errors.password)}
                  />
                </FormField>

                <FormField
                  label={isEdit ? 'Konfirmasi Password Baru' : 'Konfirmasi Password'}
                  htmlFor="konfirmasi_password"
                  required={!isEdit || Boolean(formData.password)}
                  error={errors.konfirmasi_password}
                >
                  <PasswordInput
                    id="konfirmasi_password"
                    name="konfirmasi_password"
                    placeholder="Ketik ulang password..."
                    value={formData.konfirmasi_password}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    error={Boolean(errors.konfirmasi_password)}
                  />
                </FormField>
              </div>
            </div>
          </div>

          {/* Modal Footer */}
          <div className="flex items-center justify-end gap-2.5 px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50">
            <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
              Batal
            </Button>

            <Button
              type="submit"
              variant="primary"
              isLoading={isSubmitting}
              className="inline-flex items-center gap-2 min-w-[130px]"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
              <span>{isEdit ? 'Simpan Perubahan' : 'Daftarkan Pengguna'}</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
