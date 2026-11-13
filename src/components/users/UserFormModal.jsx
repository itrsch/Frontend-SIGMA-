/**
 * @file UserFormModal.jsx
 * @description Modal Form Tambah / Ubah Pengguna Sesuai Desain Figma (Gambar 2)
 * Sistem Monitoring Ruang Server RS Citra Husada Jember.
 */

import { useState, useEffect, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { userService } from '../../services/userService';
import { showSuccessToast, showErrorToast } from '../../utils/toast';
import { getSignatureUrl } from '../../utils/imageUrl';

const DEFAULT_ROLES = [
  'Super Admin',
  'IT Support',
  'Engineering',
  'Security',
  'Manajemen',
  'Guest',
];

const DEFAULT_UNITS = [
  'IT',
  'Security',
  'IPSRS',
  'Umum RT',
  'Direksi',
  'Pelayanan Medik',
  'Penunjang Medik',
];

const DEFAULT_POSITIONS = [
  'Penanggung Jawab Informasi dan Teknologi',
  'IT Support',
  'Koordinator-Security',
  'Security',
  'Ka. Unit-Umum RT',
  'Umum RT',
  'Umum RT-IPSRS',
  'Direktur',
  'Ka. Umum dan Keuangan',
  'Ka. Bidang Yanmed',
  'Ka. Bidang Jangmed',
];

const getInitialFormData = (user, isEdit) => {
  if (user && isEdit) {
    return {
      nama_lengkap: user.nama_lengkap || user.nama || '',
      nik: user.nik || '',
      jabatan: user.jabatan || '',
      unit: user.unit || '',
      nomor_telepon: user.nomor_telepon || user.no_hp || '',
      id_telegram: user.id_telegram || '',
      tipe_pegawai: user.tipe_pegawai || 'Internal',
      role: user.role || 'IT Support',
      status: user.is_active !== false && user.status !== 'Nonaktif',
      telegram_enabled: user.is_telegram_enabled !== false && user.telegram_connected !== false,
      password: '',
      konfirmasi_password: '',
    };
  }
  return {
    nama_lengkap: '',
    nik: '',
    jabatan: '',
    unit: '',
    nomor_telepon: '',
    id_telegram: '',
    tipe_pegawai: '',
    role: '',
    status: true,
    telegram_enabled: true,
    password: '',
    konfirmasi_password: '',
  };
};

// Helper Banner Section Sesuai Gambar 2 (Background Biru Muda Lembut)
const SectionBanner = ({ title }) => (
  <div className="w-full bg-[#f0f6ff] dark:bg-slate-800/80 px-4 py-2.5 rounded-xl mb-4">
    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 tracking-wide">
      {title}
    </span>
  </div>
);

// Helper Form Label (Mendukung tanda bintang merah *)
const FormLabel = ({ label, required = false }) => (
  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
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

// Helper Input Sesuai Gambar 2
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
      className={`w-full h-10.5 text-xs rounded-xl transition-all outline-none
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

// Helper CustomSelect dengan Dropdown Menu Melengkung (Rounded-2xl) & Stacking Dinamis
const CleanSelect = ({ id, name, value, onChange, disabled, icon, error, placeholder, options = [], className = '' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const selectedOpt = options.find((opt) => (typeof opt === 'object' ? opt.value === value : opt === value));
  const displayLabel = selectedOpt ? (typeof selectedOpt === 'object' ? selectedOpt.label : selectedOpt) : placeholder;

  return (
    <div className={`relative w-full ${isOpen ? 'z-50' : 'z-auto'} ${className}`} ref={containerRef}>
      <button
        type="button"
        id={id}
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full h-10.5 text-xs rounded-xl transition-all outline-none flex items-center justify-between text-left cursor-pointer
          bg-white dark:bg-slate-900 select-none
          ${!value ? 'text-slate-400 dark:text-slate-500' : 'text-slate-900 dark:text-slate-100 font-medium'}
          border ${
            error
              ? 'border-red-500 focus:ring-4 focus:ring-red-500/10'
              : isOpen
              ? 'border-blue-500 ring-4 ring-blue-500/10'
              : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
          }
          ${icon ? 'pl-10' : 'pl-3.5'} pr-3.5
          ${disabled ? 'opacity-60 cursor-not-allowed bg-slate-50 dark:bg-slate-800/40' : ''}
        `}
      >
        {icon && (
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
            {icon}
          </div>
        )}
        <span className="truncate">{displayLabel}</span>
        <svg
          className={`w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-blue-600 dark:text-blue-400' : ''
          }`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Menu Opsi Melengkung (Rounded-2xl) */}
      {isOpen && (
        <div className="absolute left-0 right-0 z-50 mt-1.5 w-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-1.5 shadow-xl shadow-slate-900/10 dark:shadow-black/40 animate-in fade-in zoom-in-95 duration-150 max-h-56 overflow-y-auto custom-scrollbar">
          <div className="space-y-0.5">
            {options.map((opt, i) => {
              const optVal = typeof opt === 'object' ? opt.value : opt;
              const optLabel = typeof opt === 'object' ? opt.label : opt;
              const isSelected = optVal === value;

              return (
                <button
                  key={`${optVal}-${i}`}
                  type="button"
                  onClick={() => {
                    onChange({ target: { name, value: optVal } });
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 text-xs rounded-xl transition-colors text-left cursor-pointer font-medium ${
                    isSelected
                      ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 font-bold'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span className="truncate">{optLabel}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

// Helper Password Input Sesuai Gambar 2 (dengan icon kunci & eye)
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
        className={`w-full h-10.5 text-xs rounded-xl transition-all outline-none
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

// Internal Form Dialog yang di-reset otomatis via key saat user berubah
const UserFormDialogContent = ({
  onClose,
  onSuccess,
  user = null,
}) => {
  const isEdit = Boolean(user && (user.id || user.nik));

  const [formData, setFormData] = useState(() => getInitialFormData(user, isEdit));
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingSignature, setIsUploadingSignature] = useState(false);

  // State tanda tangan digital
  const fileInputRef = useRef(null);
  const [selectedSignatureFile, setSelectedSignatureFile] = useState(null);
  const [localPreviewUrl, setLocalPreviewUrl] = useState(null);
  const [signatureError, setSignatureError] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  // Bersihkan object URL lokal saat unmount atau saat diganti
  useEffect(() => {
    return () => {
      if (localPreviewUrl) {
        URL.revokeObjectURL(localPreviewUrl);
      }
    };
  }, [localPreviewUrl]);

  // Validasi berkas tanda tangan (ekstensi, tipe MIME, dan ukuran maks 2MB)
  const validateSignatureFile = (file) => {
    if (!file) return 'Berkas tanda tangan tidak ditemukan.';

    const fileName = file.name || '';
    const lastDot = fileName.lastIndexOf('.');
    const ext = lastDot !== -1 ? fileName.slice(lastDot + 1).toLowerCase() : '';
    const allowedExtensions = ['png', 'jpg', 'jpeg'];
    const allowedMimeTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/pjpeg'];

    // 1. Validasi ekstensi berkas
    if (!allowedExtensions.includes(ext)) {
      return `Format berkas .${ext || 'unknown'} tidak didukung. Harap pilih berkas gambar berekstensi .png, .jpg, atau .jpeg.`;
    }

    // 2. Validasi tipe MIME jika disediakan oleh browser
    if (file.type && !allowedMimeTypes.includes(file.type.toLowerCase())) {
      return `Tipe berkas (${file.type}) tidak valid. Hanya gambar PNG atau JPG/JPEG yang diperbolehkan.`;
    }

    // 3. Validasi ukuran berkas (maksimal 2MB = 2.097.152 bytes)
    const maxSizeBytes = 2 * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
      return `Ukuran berkas (${sizeInMB} MB) melebihi batas maksimum 2 MB.`;
    }

    return null;
  };

  const handleSignatureFile = (file) => {
    // Selalu reset input value agar dapat memilih kembali file dengan nama sama jika diperlukan
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }

    if (!file) return;

    const errorMsg = validateSignatureFile(file);
    if (errorMsg) {
      // Hapus pilihan lokal jika sebelumnya ada
      if (localPreviewUrl) {
        URL.revokeObjectURL(localPreviewUrl);
        setLocalPreviewUrl(null);
      }
      setSelectedSignatureFile(null);
      setSignatureError(errorMsg);
      showErrorToast(errorMsg, 'Format Tanda Tangan Tidak Sesuai');
      return;
    }

    // Berkas valid
    setSignatureError('');
    setSelectedSignatureFile(file);
    if (localPreviewUrl) {
      URL.revokeObjectURL(localPreviewUrl);
    }
    const objectUrl = URL.createObjectURL(file);
    setLocalPreviewUrl(objectUrl);
  };

  const handleRemoveSignature = () => {
    if (localPreviewUrl) {
      URL.revokeObjectURL(localPreviewUrl);
    }
    setSelectedSignatureFile(null);
    setLocalPreviewUrl(null);
    setSignatureError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // State opsi metadata terintegrasi backend dengan fallback default
  const [optionsData, setOptionsData] = useState({
    roles: DEFAULT_ROLES,
    units: DEFAULT_UNITS,
    positions: DEFAULT_POSITIONS,
    employee_types: ['Internal', 'Eksternal'],
  });

  // Ambil opsi resmi dari backend saat modal dibuka
  useEffect(() => {
    let isMounted = true;
    userService
      .getUserOptions()
      .then((res) => {
        if (!isMounted) return;
        const data = res?.data || res;
        if (data && typeof data === 'object') {
          setOptionsData((prev) => ({
            roles: Array.isArray(data.roles) && data.roles.length > 0 ? data.roles : prev.roles,
            units: Array.isArray(data.units) && data.units.length > 0 ? data.units : prev.units,
            positions: Array.isArray(data.positions) && data.positions.length > 0 ? data.positions : prev.positions,
            employee_types:
              Array.isArray(data.employee_types) && data.employee_types.length > 0
                ? data.employee_types
                : prev.employee_types,
          }));
        }
      })
      .catch((err) => {
        console.warn('Gagal memuat opsi form pengguna dari server, menggunakan opsi standar:', err?.message || err);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Siapkan daftar opsi jabatan (sertakan nilai user jika eksisting)
  const positionOptions = useMemo(() => {
    const list = [...optionsData.positions];
    if (formData.jabatan && !list.includes(formData.jabatan) && formData.jabatan !== '-') {
      list.push(formData.jabatan);
    }
    return list.map((p) => ({ value: p, label: p }));
  }, [optionsData.positions, formData.jabatan]);

  // Siapkan daftar opsi unit kerja (sertakan nilai user jika eksisting)
  const unitOptions = useMemo(() => {
    const list = [...optionsData.units];
    if (formData.unit && !list.includes(formData.unit) && formData.unit !== '-') {
      list.push(formData.unit);
    }
    return list.map((u) => ({ value: u, label: u }));
  }, [optionsData.units, formData.unit]);

  // Siapkan daftar opsi role
  const roleOptions = useMemo(() => {
    const list = [...optionsData.roles];
    if (formData.role && !list.includes(formData.role)) {
      list.push(formData.role);
    }
    return list.map((r) => ({ value: r, label: r }));
  }, [optionsData.roles, formData.role]);

  // Siapkan daftar opsi tipe pegawai
  const employeeTypeOptions = useMemo(() => {
    const list = optionsData.employee_types?.length ? optionsData.employee_types : ['Internal', 'Eksternal'];
    return list.map((t) => ({ value: t, label: t }));
  }, [optionsData.employee_types]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isSubmitting) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, isSubmitting]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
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

    if (!formData.jabatan.trim()) {
      newErrors.jabatan = 'Jabatan wajib dipilih.';
    }

    if (!formData.unit) {
      newErrors.unit = 'Unit kerja wajib dipilih.';
    }

    if (!formData.nomor_telepon.trim()) {
      newErrors.nomor_telepon = 'Nomor HP wajib diisi.';
    }

    if (!formData.id_telegram.trim()) {
      newErrors.id_telegram = 'ID Telegram wajib diisi.';
    }

    if (!formData.tipe_pegawai) {
      newErrors.tipe_pegawai = 'Tipe pegawai wajib dipilih.';
    }

    if (!formData.role) {
      newErrors.role = 'Role wajib dipilih.';
    }

    if (!isEdit) {
      if (!formData.password) {
        newErrors.password = 'Password wajib diisi.';
      } else if (formData.password.length < 6) {
        newErrors.password = 'Password minimal 6 karakter.';
      }

      if (!formData.konfirmasi_password) {
        newErrors.konfirmasi_password = 'Konfirmasi password wajib diisi.';
      } else if (formData.password !== formData.konfirmasi_password) {
        newErrors.konfirmasi_password = 'Konfirmasi password tidak cocok.';
      }
    } else {
      if (formData.password) {
        if (formData.password.length < 6) {
          newErrors.password = 'Password minimal 6 karakter.';
        }
        if (formData.password !== formData.konfirmasi_password) {
          newErrors.konfirmasi_password = 'Konfirmasi password tidak cocok.';
        }
      }
    }

    if (signatureError) {
      newErrors.signature = signatureError;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const isTelegramActive = Boolean(
        formData.telegram_enabled &&
          formData.id_telegram.trim() &&
          formData.id_telegram.trim() !== '-'
      );

      const payload = {
        // Mendukung kedua konvensi penamaan field (Go backend standard & form alias)
        nama: formData.nama_lengkap.trim(),
        nama_lengkap: formData.nama_lengkap.trim(),
        nik: formData.nik.trim(),
        jabatan: formData.jabatan.trim(),
        unit: formData.unit.trim(),
        tipe_pegawai: formData.tipe_pegawai,
        no_hp: formData.nomor_telepon.trim(),
        nomor_telepon: formData.nomor_telepon.trim(),
        id_telegram: formData.id_telegram.trim(),
        is_telegram_enabled: isTelegramActive,
        role: formData.role,
        is_active: Boolean(formData.status),
        status: formData.status ? 'Aktif' : 'Nonaktif',
      };

      let savedUser;
      if (isEdit) {
        if (formData.password) {
          payload.password = formData.password;
          payload.password_baru = formData.password;
          payload.konfirmasi_password = formData.konfirmasi_password;
        }
        savedUser = await userService.updateUser(user.id || user.nik, payload);

        // Jika ada perubahan berkas tanda tangan
        if (selectedSignatureFile) {
          setIsUploadingSignature(true);
          try {
            await userService.uploadSignature(user.id || user.nik, selectedSignatureFile);
          } catch (sigErr) {
            console.error('Gagal mengunggah berkas tanda tangan:', sigErr);
            showErrorToast('Data profil diperbarui, namun gagal mengunggah tanda tangan: ' + (sigErr.message || ''), 'Peringatan Tanda Tangan');
          }
        }

        showSuccessToast(`Data pengguna ${formData.nama_lengkap} berhasil diperbarui.`, 'Pembaruan Berhasil');
      } else {
        payload.password = formData.password;
        payload.password_baru = formData.password;
        payload.konfirmasi_password = formData.konfirmasi_password;
        savedUser = await userService.createUser(payload);

        // Jika ada berkas tanda tangan kustom yang dipilih saat tambah pengguna
        if (selectedSignatureFile) {
          setIsUploadingSignature(true);
          try {
            const targetId = savedUser?.id || savedUser?.nik || payload.nik;
            await userService.uploadSignature(targetId, selectedSignatureFile);
          } catch (sigErr) {
            console.error('Gagal mengunggah berkas tanda tangan:', sigErr);
            showErrorToast('Pengguna berhasil dibuat, namun gagal mengunggah tanda tangan: ' + (sigErr.message || ''), 'Peringatan Tanda Tangan');
          }
        }

        showSuccessToast(`Pengguna baru ${formData.nama_lengkap} berhasil ditambahkan.`, 'Pendaftaran Berhasil');
      }

      onSuccess?.();
      onClose();
    } catch (err) {
      console.error('Gagal menyimpan pengguna:', err);
      showErrorToast(err.message || 'Gagal menyimpan data pengguna.', 'Gagal Menyimpan');
    } finally {
      setIsSubmitting(false);
    }
  };

  const modalContent = (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in"
      onClick={() => {
        if (!isSubmitting) onClose();
      }}
      aria-modal="true"
      role="dialog"
    >
      <div
        className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-2xl text-slate-900 dark:text-slate-100 max-h-[92vh] flex flex-col overflow-hidden animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal Sesuai Gambar 2 (Icon User Biru Kotak di Kiri) */}
        <div className="flex items-center justify-between p-6 pb-4 border-b border-slate-100 dark:border-slate-800/80 shrink-0">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#eff6ff] dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-tight">
                {isEdit ? 'Ubah Pengguna' : 'Tambah Pengguna'}
              </h2>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                {isEdit ? 'Perbarui data pengguna di dalam sistem.' : 'Tambahkan pengguna baru ke dalam sistem.'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1.5 -mr-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer disabled:opacity-50"
            title="Tutup (Esc)"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form Body Scrollable */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6">
          {/* SECTION 1: Informasi Dasar */}
          <div>
            <SectionBanner title="Informasi Dasar" />
            <div className="space-y-4">
              {/* Row 1: Nama Lengkap & NIK */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 relative z-10">
                <div>
                  <FormLabel label="Nama Lengkap" required />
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

                <div>
                  <FormLabel label="NIK" required={!isEdit} />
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
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                      </svg>
                    }
                  />
                  <ErrorMessage message={errors.nik} />
                </div>
              </div>

              {/* Row 2: Jabatan & Unit (Dropdown Melayang dengan Z-Index Tinggi) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 relative z-30">
                <div>
                  <FormLabel label="Jabatan" required />
                  <CleanSelect
                    id="jabatan"
                    name="jabatan"
                    value={formData.jabatan}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    error={Boolean(errors.jabatan)}
                    placeholder="Pilih jabatan pengguna"
                    options={positionOptions}
                    icon={
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                        <rect x="3" y="7" width="18" height="13" rx="2" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    }
                  />
                  <ErrorMessage message={errors.jabatan} />
                </div>

                <div>
                  <FormLabel label="Unit" required />
                  <CleanSelect
                    id="unit"
                    name="unit"
                    value={formData.unit}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    error={Boolean(errors.unit)}
                    placeholder="Pilih unit kerja"
                    options={unitOptions}
                    icon={
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                    }
                  />
                  <ErrorMessage message={errors.unit} />
                </div>
              </div>

              {/* Row 3: Nomor HP & ID Telegram */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 relative z-10">
                <div>
                  <FormLabel label="Nomor HP" required />
                  <CleanInput
                    id="nomor_telepon"
                    name="nomor_telepon"
                    placeholder="Masukkan nomor HP"
                    value={formData.nomor_telepon}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    error={Boolean(errors.nomor_telepon)}
                    icon={
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                    }
                  />
                  <ErrorMessage message={errors.nomor_telepon} />
                </div>

                <div>
                  <FormLabel label="ID Telegram" required />
                  <CleanInput
                    id="id_telegram"
                    name="id_telegram"
                    placeholder="Masukkan ID Telegram"
                    value={formData.id_telegram}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    error={Boolean(errors.id_telegram)}
                    icon={
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M22 2L11 13" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M22 2L15 22L11 13L2 9L22 2Z" />
                      </svg>
                    }
                  />
                  <ErrorMessage message={errors.id_telegram} />
                </div>
              </div>

              {/* Row 4: Tipe Pegawai (Kiri) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 relative z-20">
                <div>
                  <FormLabel label="Tipe Pegawai" required />
                  <CleanSelect
                    id="tipe_pegawai"
                    name="tipe_pegawai"
                    value={formData.tipe_pegawai}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    error={Boolean(errors.tipe_pegawai)}
                    placeholder="Pilih tipe pegawai"
                    options={employeeTypeOptions}
                    icon={
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                    }
                  />
                  <ErrorMessage message={errors.tipe_pegawai} />
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 2: Hak Akses */}
          <div className="relative z-10">
            <SectionBanner title="Hak Akses" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <FormLabel label="Role" required />
                <CleanSelect
                  id="role"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  error={Boolean(errors.role)}
                  placeholder="Pilih role pengguna"
                  options={roleOptions}
                  icon={
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  }
                />
                <ErrorMessage message={errors.role} />
              </div>
            </div>
          </div>

          {/* SECTION 3: Status & Konektivitas Sesuai Gambar 2 (Toggle Switch) */}
          <div className="relative z-0">
            <SectionBanner title="Status & Konektivitas" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Toggle Status Akun */}
              <div>
                <FormLabel label="Status Akun" required />
                <div className="flex items-center gap-3 mt-2">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={formData.status}
                    onClick={() => setFormData((p) => ({ ...p, status: !p.status }))}
                    disabled={isSubmitting}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      formData.status ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        formData.status ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    {formData.status ? 'Aktif' : 'Nonaktif'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1.5 leading-relaxed">
                  Akun aktif dapat digunakan untuk login ke sistem.
                </p>
              </div>

              {/* Toggle Status Notifikasi Telegram */}
              <div>
                <FormLabel label="Status Notifikasi Telegram" required />
                <div className="flex items-center gap-3 mt-2">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={formData.telegram_enabled}
                    onClick={() => setFormData((p) => ({ ...p, telegram_enabled: !p.telegram_enabled }))}
                    disabled={isSubmitting}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      formData.telegram_enabled ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        formData.telegram_enabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                  <span className={`text-xs font-semibold ${formData.telegram_enabled ? 'text-slate-800 dark:text-slate-200' : 'text-slate-400 dark:text-slate-500'}`}>
                    {formData.telegram_enabled ? 'Tersambung' : 'Terputus'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1.5 leading-relaxed">
                  Notifikasi Telegram akan dikirim ke akun yang terhubung.
                </p>
              </div>
            </div>
          </div>

          {/* SECTION 4: Tanda Tangan Digital */}
          <div className="relative z-0">
            <SectionBanner title="Tanda Tangan Digital" />
            <div className="space-y-3">
              <input
                ref={fileInputRef}
                type="file"
                accept=".png,.jpg,.jpeg,image/png,image/jpeg"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleSignatureFile(file);
                }}
              />

              {/* Banner Peringatan Kesalahan Format Berkas */}
              {signatureError && (
                <div className="p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 flex items-start gap-2.5 animate-fadeIn">
                  <div className="w-5 h-5 rounded-full bg-red-100 dark:bg-red-900/60 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0 mt-0.5">
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-bold text-red-700 dark:text-red-300">Berkas Tidak Sesuai Kriteria</p>
                    <p className="text-[11px] text-red-600 dark:text-red-400 mt-0.5 leading-relaxed">{signatureError}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSignatureError('')}
                    className="p-1 -mr-1 text-red-400 hover:text-red-600 dark:hover:text-red-300 transition-colors cursor-pointer"
                    title="Tutup pesan peringatan"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              )}

              {/* Tampilkan Pratinjau jika ada berkas baru dipilih ATAU jika mode edit memiliki signature_url */}
              {(localPreviewUrl || (isEdit && user?.signature_url)) ? (
                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex flex-col sm:flex-row items-center gap-4">
                  {/* Frame Pratinjau Tanda Tangan (Background Putih Bersih agar Tinta Jelas) */}
                  <div className="w-full sm:w-48 h-24 bg-white rounded-xl border border-slate-200 dark:border-slate-700 p-2 flex items-center justify-center shrink-0 shadow-xs relative overflow-hidden">
                    <img
                      src={localPreviewUrl || getSignatureUrl(user.signature_url, true)}
                      alt="Pratinjau Tanda Tangan"
                      className="max-h-full max-w-full object-contain filter drop-shadow-xs"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        if (e.target.nextSibling) {
                          e.target.nextSibling.classList.remove('hidden');
                        }
                      }}
                    />
                    <div className="hidden text-[10px] text-slate-400 text-center font-medium">
                      Gambar tidak dapat dimuat
                    </div>
                  </div>

                  <div className="flex-1 space-y-1.5 text-center sm:text-left w-full">
                    <div className="flex items-center justify-center sm:justify-start gap-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                        selectedSignatureFile
                          ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800'
                          : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
                      }`}>
                        {selectedSignatureFile ? 'Berkas Baru Dipilih' : 'Tanda Tangan Saat Ini'}
                      </span>
                      {selectedSignatureFile && (
                        <span className="text-[11px] text-slate-500 font-mono">
                          {(selectedSignatureFile.size / 1024).toFixed(1)} KB
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 truncate max-w-xs">
                      {selectedSignatureFile ? selectedSignatureFile.name : (user?.signature_url ? `ttd_${user.nik || 'user'}.png` : 'Format gambar resmi')}
                    </p>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500">
                      Format didukung: PNG, JPG, JPEG (Maks. 2MB). Disarankan berlatar belakang transparan atau putih.
                    </p>

                    <div className="flex items-center justify-center sm:justify-start gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isSubmitting}
                        className="px-3 py-1.5 text-[11px] font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/60 transition-colors flex items-center gap-1 cursor-pointer disabled:opacity-50"
                      >
                        <svg className="w-3.5 h-3.5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                        </svg>
                        <span>Ganti Berkas</span>
                      </button>

                      {selectedSignatureFile && (
                        <button
                          type="button"
                          onClick={handleRemoveSignature}
                          disabled={isSubmitting}
                          className="px-3 py-1.5 text-[11px] font-semibold rounded-lg border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 hover:bg-red-100 transition-colors flex items-center gap-1 cursor-pointer disabled:opacity-50"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                          <span>Batalkan</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                /* Dropzone Unggah Berkas */
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    const file = e.dataTransfer.files?.[0];
                    if (file) handleSignatureFile(file);
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  className={`group relative w-full border-2 border-dashed rounded-2xl p-5 text-center cursor-pointer transition-all ${
                    signatureError
                      ? 'border-red-300 dark:border-red-800 bg-red-50/20 dark:bg-red-950/10 hover:border-red-400'
                      : isDragging
                      ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/30 ring-4 ring-blue-500/10'
                      : 'border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 bg-slate-50/40 dark:bg-slate-900/40 hover:bg-white dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105 ${
                      signatureError
                        ? 'bg-red-50 dark:bg-red-950/60 text-red-500'
                        : 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400'
                    }`}>
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        Klik untuk memilih berkas tanda tangan <span className="text-slate-400 font-normal">atau tarik ke sini</span>
                      </p>
                      <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                        Format berkas: PNG, JPG, JPEG (Maksimal 2MB). Disarankan transparan/putih.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* SECTION 5: Keamanan */}
          <div className="relative z-0">
            <SectionBanner title="Keamanan" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FormLabel label="Password" required={!isEdit} />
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

              <div>
                <FormLabel label="Konfirmasi Password" required={!isEdit || Boolean(formData.password)} />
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

          {/* Modal Footer Sesuai Gambar 2 */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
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
              className="px-6 py-2.5 text-xs font-semibold rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white shadow-sm hover:shadow transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
              </svg>
              <span>{isSubmitting ? (isUploadingSignature ? 'Mengunggah Tanda Tangan...' : 'Menyimpan...') : 'Simpan Pengguna'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(modalContent, document.body)
    : modalContent;
};

export const UserFormModal = (props) => {
  if (!props.isOpen) return null;
  const userKey = props.user?.id || props.user?.nik || 'new';
  return <UserFormDialogContent key={userKey} {...props} />;
};

export default UserFormModal;
