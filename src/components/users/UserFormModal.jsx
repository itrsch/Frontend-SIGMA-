/**
 * @file UserFormModal.jsx
 * @description Modal Form Registrasi Pengguna Baru (Clean Modern Design)
 * Sistem Monitoring Ruang Server RS Citra Husada Jember.
 * 
 * Tahap Logbook Day 60 (26/10/2026):
 * - Integrasi validasi input sisi klien (Client-side Validation):
 *   * Indikator wajib diisi (tanda bintang merah *)
 *   * Validasi field mandatory: Nama Lengkap, NIK, Role, Status, Password, Konfirmasi Password
 *   * Pemeriksaan panjang minimal karakter (Nama >= 3 karakter, NIK >= 4 karakter, Password >= 6 karakter)
 *   * Validasi kesesuaian konfirmasi password
 *   * Border interaktif merah & pesan error di bawah input saat field kosong/tidak valid
 *   * Pembersihan error otomatis saat pengguna mulai mengetik (real-time error clear)
 */

import { useState, useEffect } from 'react';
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

// FLAG VALIDASI SISI KLIEN (Day 60 - 26/10/2026: Aktif)
export const ENABLE_CLIENT_VALIDATION = true;

// Helper Banner Section
const SectionBanner = ({ title }) => (
  <div className="w-full bg-[#f0f5ff] dark:bg-slate-800/80 px-4 py-2.5 rounded-lg mb-4">
    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 tracking-wide">
      {title}
    </span>
  </div>
);

// Helper Form Label (Mendukung tanda bintang merah *)
const FormLabel = ({ label, required = false }) => (
  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
    {label}
    {required && <span className="text-red-500 ml-0.5">*</span>}
  </label>
);

// Helper Pesan Error Interaktif di bawah input
const ErrorMessage = ({ message }) => {
  if (!message) return null;
  return (
    <p className="text-[11px] text-red-500 font-medium mt-1.5 flex items-center gap-1 animate-fadeIn">
      <svg className="w-3 h-3 flex-shrink-0 text-red-500" fill="currentColor" viewBox="0 0 20 20">
        <path
          fillRule="evenodd"
          d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
          clipRule="evenodd"
        />
      </svg>
      <span>{message}</span>
    </p>
  );
};

// Helper Clean Input (Mendukung Border Merah saat Error)
const CleanInput = ({ id, name, type = 'text', value, onChange, placeholder, disabled, icon, error, ...props }) => (
  <div className="relative w-full">
    {icon && (
      <div
        className={`absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none transition-colors ${
          error ? 'text-red-400' : 'text-slate-400 dark:text-slate-500'
        }`}
      >
        {icon}
      </div>
    )}
    <input
      id={id}
      name={name}
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      disabled={disabled}
      className={`w-full h-11 text-xs rounded-xl transition-all outline-none
        bg-white dark:bg-slate-900
        text-slate-900 dark:text-slate-100
        placeholder:text-slate-400 dark:placeholder:text-slate-500
        border ${
          error
            ? 'border-red-500 focus:border-red-500 focus:ring-4 focus:ring-red-500/10'
            : 'border-slate-200 dark:border-slate-800 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10'
        }
        ${icon ? 'pl-10' : 'pl-3.5'} pr-4
        ${disabled ? 'opacity-60 cursor-not-allowed bg-slate-50 dark:bg-slate-800/40' : ''}
      `}
      {...props}
    />
  </div>
);

// Helper Clean Select (Mendukung Border Merah saat Error)
const CleanSelect = ({ id, name, value, onChange, disabled, icon, error, children }) => (
  <div className="relative w-full">
    {icon && (
      <div
        className={`absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none transition-colors ${
          error ? 'text-red-400' : 'text-slate-400 dark:text-slate-500'
        }`}
      >
        {icon}
      </div>
    )}
    <select
      id={id}
      name={name}
      value={value}
      onChange={onChange}
      disabled={disabled}
      className={`w-full h-11 text-xs rounded-xl transition-all outline-none appearance-none cursor-pointer
        bg-white dark:bg-slate-900
        text-slate-900 dark:text-slate-100
        border ${
          error
            ? 'border-red-500 focus:border-red-500 focus:ring-4 focus:ring-red-500/10'
            : 'border-slate-200 dark:border-slate-800 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10'
        }
        ${icon ? 'pl-10' : 'pl-3.5'} pr-9
        ${disabled ? 'opacity-60 cursor-not-allowed bg-slate-50 dark:bg-slate-800/40' : ''}
      `}
    >
      {children}
    </select>
    <div
      className={`absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none ${
        error ? 'text-red-400' : 'text-slate-400 dark:text-slate-500'
      }`}
    >
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
      </svg>
    </div>
  </div>
);

// Helper Clean Password Input (Mendukung Border Merah saat Error)
const CleanPasswordInput = ({ id, name, value, onChange, placeholder, disabled, icon, error, ...props }) => {
  const [show, setShow] = useState(false);
  return (
    <div className="relative w-full">
      {icon && (
        <div
          className={`absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none transition-colors ${
            error ? 'text-red-400' : 'text-slate-400 dark:text-slate-500'
          }`}
        >
          {icon}
        </div>
      )}
      <input
        id={id}
        name={name}
        type={show ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        className={`w-full h-11 text-xs rounded-xl transition-all outline-none
          bg-white dark:bg-slate-900
          text-slate-900 dark:text-slate-100
          placeholder:text-slate-400 dark:placeholder:text-slate-500
          border ${
            error
              ? 'border-red-500 focus:border-red-500 focus:ring-4 focus:ring-red-500/10'
              : 'border-slate-200 dark:border-slate-800 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10'
          }
          ${icon ? 'pl-10' : 'pl-3.5'} pr-10
          ${disabled ? 'opacity-60 cursor-not-allowed bg-slate-50 dark:bg-slate-800/40' : ''}
        `}
        {...props}
      />
      <button
        type="button"
        onClick={() => setShow(!show)}
        disabled={disabled}
        className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors focus:outline-none cursor-pointer"
        title={show ? 'Sembunyikan password' : 'Lihat password'}
      >
        {show ? (
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
          </svg>
        ) : (
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
        )}
      </button>
    </div>
  );
};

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
    jabatan: '',
    unit: '',
    tipe_pegawai: 'Internal',
    nomor_telepon: '',
    id_telegram: '',
    role: 'IT Support',
    status: 'Aktif',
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
        jabatan: user.jabatan || '',
        unit: user.unit || '',
        tipe_pegawai: user.tipe_pegawai || 'Internal',
        nomor_telepon: user.nomor_telepon || user.no_hp || '',
        id_telegram: user.id_telegram || '',
        role: user.role || 'IT Support',
        status: user.is_active === false || user.status === 'Nonaktif' ? 'Nonaktif' : 'Aktif',
        password: '',
        konfirmasi_password: '',
      });
    } else {
      setFormData({
        nama_lengkap: '',
        nik: '',
        jabatan: '',
        unit: '',
        tipe_pegawai: 'Internal',
        nomor_telepon: '',
        id_telegram: '',
        role: 'IT Support',
        status: 'Aktif',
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

  // Real-time handler: hapus pesan error pada field saat pengguna mulai mengetik/memilih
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

  // Validasi Input Sisi Klien (Day 60 - 26/10/2026)
  const validateForm = () => {
    if (!ENABLE_CLIENT_VALIDATION) return true;

    const newErrors = {};

    // 1. Validasi Nama Lengkap (Wajib, Minimal 3 Karakter)
    if (!formData.nama_lengkap.trim()) {
      newErrors.nama_lengkap = 'Nama lengkap wajib diisi.';
    } else if (formData.nama_lengkap.trim().length < 3) {
      newErrors.nama_lengkap = 'Nama lengkap minimal 3 karakter.';
    }

    // 2. Validasi NIK (Wajib untuk pengguna baru, Minimal 4 Karakter)
    if (!isEdit) {
      if (!formData.nik.trim()) {
        newErrors.nik = 'NIK wajib diisi.';
      } else if (formData.nik.trim().length < 4) {
        newErrors.nik = 'Format NIK tidak valid (minimal 4 karakter).';
      }
    }

    // 3. Validasi Hak Akses Role
    if (!formData.role) {
      newErrors.role = 'Hak akses (role) wajib dipilih.';
    }

    // 4. Validasi Status Akun
    if (!formData.status) {
      newErrors.status = 'Status akun wajib dipilih.';
    }

    // 5. Validasi Kata Sandi & Konfirmasi Password
    if (!isEdit) {
      // Mode Tambah Baru: Password Wajib
      if (!formData.password) {
        newErrors.password = 'Password wajib diisi untuk pengguna baru.';
      } else if (formData.password.length < 6) {
        newErrors.password = 'Password minimal terdiri dari 6 karakter.';
      }

      if (!formData.konfirmasi_password) {
        newErrors.konfirmasi_password = 'Konfirmasi password wajib diisi.';
      } else if (formData.password !== formData.konfirmasi_password) {
        newErrors.konfirmasi_password = 'Konfirmasi password tidak cocok.';
      }
    } else {
      // Mode Ubah: Password Opsional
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

    // Jalankan validasi input sisi klien
    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      if (isEdit) {
        const payload = {
          nama_lengkap: formData.nama_lengkap.trim(),
          username: formData.nama_lengkap.toLowerCase().replace(/\s+/g, ''),
          jabatan: formData.jabatan.trim(),
          unit: formData.unit.trim(),
          tipe_pegawai: formData.tipe_pegawai,
          nomor_telepon: formData.nomor_telepon.trim(),
          id_telegram: formData.id_telegram.trim(),
          role: formData.role,
          status: formData.status,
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
          username: formData.nik.trim(),
          jabatan: formData.jabatan.trim(),
          unit: formData.unit.trim(),
          tipe_pegawai: formData.tipe_pegawai,
          nomor_telepon: formData.nomor_telepon.trim(),
          id_telegram: formData.id_telegram.trim(),
          role: formData.role,
          status: formData.status,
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
        className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-2xl overflow-hidden text-slate-900 dark:text-slate-100 max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden" noValidate>
          <div className="p-7 space-y-6 overflow-y-auto flex-1">
            
            {/* SECTION 1: Informasi Dasar */}
            <div>
              <SectionBanner title="Informasi Dasar" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Nama Lengkap */}
                <div>
                  <FormLabel label="Nama Lengkap" required={ENABLE_CLIENT_VALIDATION} />
                  <CleanInput
                    id="nama_lengkap"
                    name="nama_lengkap"
                    placeholder="Masukkan nama lengkap pengguna"
                    value={formData.nama_lengkap}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    error={Boolean(errors.nama_lengkap)}
                    icon={
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    }
                  />
                  <ErrorMessage message={errors.nama_lengkap} />
                </div>

                {/* NIK */}
                <div>
                  <FormLabel label="NIK" required={ENABLE_CLIENT_VALIDATION && !isEdit} />
                  <CleanInput
                    id="nik"
                    name="nik"
                    placeholder="Masukkan NIK"
                    value={formData.nik}
                    onChange={handleChange}
                    disabled={isEdit || isSubmitting}
                    error={Boolean(errors.nik)}
                    icon={
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                      </svg>
                    }
                  />
                  <ErrorMessage message={errors.nik} />
                </div>

                {/* Jabatan */}
                <div>
                  <FormLabel label="Jabatan" />
                  <CleanInput
                    id="jabatan"
                    name="jabatan"
                    placeholder="Masukkan jabatan staf"
                    value={formData.jabatan}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    icon={
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                    }
                  />
                </div>

                {/* Unit / Bagian */}
                <div>
                  <FormLabel label="Unit / Bagian" />
                  <CleanInput
                    id="unit"
                    name="unit"
                    placeholder="Masukkan unit atau bagian"
                    value={formData.unit}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    icon={
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                    }
                  />
                </div>

                {/* Tipe Pegawai */}
                <div>
                  <FormLabel label="Tipe Pegawai" />
                  <CleanSelect
                    id="tipe_pegawai"
                    name="tipe_pegawai"
                    value={formData.tipe_pegawai}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    icon={
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                    }
                  >
                    <option value="Internal">Pegawai Internal</option>
                    <option value="Eksternal">Pegawai Eksternal</option>
                  </CleanSelect>
                </div>

                {/* Nomor Telepon */}
                <div>
                  <FormLabel label="Nomor Telepon" />
                  <CleanInput
                    id="nomor_telepon"
                    name="nomor_telepon"
                    placeholder="Masukkan nomor telepon"
                    value={formData.nomor_telepon}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    icon={
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                    }
                  />
                </div>

                {/* Id Telegram - Ikon Resmi Sesuai Tab Notifikasi Telegram Sistem */}
                <div>
                  <FormLabel label="Id Telegram" />
                  <CleanInput
                    id="id_telegram"
                    name="id_telegram"
                    placeholder="Masukkan id telegram (opsional)"
                    value={formData.id_telegram}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    icon={
                      <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 512 512" fill="currentColor">
                        <path d="M498.1 5.6c10.1 7 15.4 19.1 13.5 31.2l-64 416c-1.5 9.7-7.4 18.2-16 23s-18.9 5.4-28 1.6L284 427.7l-68.5 74.1c-8.9 9.7-22.9 12.9-35.2 8.1S160 493.2 160 480V392c0-2.6 .6-5.1 1.6-7.5l13.9-32.3L402.4 125.7c5.4-4.9 5.8-13.3 .9-18.7s-13.3-5.8-18.7-.9l-299.7 271-92.4-38.5c-10-4.1-16.7-13.6-17.4-24.4s5.1-20.8 14.8-26.2L456.9 8.2c10.2-5.7 22.8-5.2 32.5 1.4z" />
                      </svg>
                    }
                  />
                </div>
              </div>
            </div>

            {/* SECTION 2: Hak Akses */}
            <div>
              <SectionBanner title="Hak Akses" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Role */}
                <div>
                  <FormLabel label="Role" required={ENABLE_CLIENT_VALIDATION} />
                  <CleanSelect
                    id="role"
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    error={Boolean(errors.role)}
                    icon={
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                      </svg>
                    }
                  >
                    {AVAILABLE_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </CleanSelect>
                  <ErrorMessage message={errors.role} />
                </div>

                {/* Status */}
                <div>
                  <FormLabel label="Status" required={ENABLE_CLIENT_VALIDATION} />
                  <CleanSelect
                    id="status"
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    error={Boolean(errors.status)}
                    icon={
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" />
                      </svg>
                    }
                  >
                    <option value="Aktif">Aktif</option>
                    <option value="Nonaktif">Nonaktif</option>
                  </CleanSelect>
                  <ErrorMessage message={errors.status} />
                </div>
              </div>
            </div>

            {/* SECTION 3: Keamanan */}
            <div>
              <SectionBanner title="Keamanan" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Password */}
                <div>
                  <FormLabel label="Password" required={ENABLE_CLIENT_VALIDATION && !isEdit} />
                  <CleanPasswordInput
                    id="password"
                    name="password"
                    placeholder="Masukkan password"
                    value={formData.password}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    error={Boolean(errors.password)}
                    icon={
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                    }
                  />
                  <ErrorMessage message={errors.password} />
                </div>

                {/* Konfirmasi Password */}
                <div>
                  <FormLabel
                    label="Konfirmasi Password"
                    required={ENABLE_CLIENT_VALIDATION && (!isEdit || Boolean(formData.password))}
                  />
                  <CleanPasswordInput
                    id="konfirmasi_password"
                    name="konfirmasi_password"
                    placeholder="Ulangi password"
                    value={formData.konfirmasi_password}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    error={Boolean(errors.konfirmasi_password)}
                    icon={
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                    }
                  />
                  <ErrorMessage message={errors.konfirmasi_password} />
                </div>
              </div>
            </div>

          </div>

          {/* Modal Footer */}
          <div className="flex items-center justify-end gap-3 px-7 py-4.5 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-5 py-2.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/60 transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <svg className="w-3.5 h-3.5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
              </svg>
              <span>Batal</span>
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 text-xs font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-sm hover:shadow transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              <span>{isSubmitting ? 'Menyimpan...' : 'Simpan Pengguna'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
