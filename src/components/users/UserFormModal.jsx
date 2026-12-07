import { createPortal } from 'react-dom';
import { LoadingButtonContent } from '../ui/LoadingButtonContent';

import { useState, useEffect, useRef, useMemo } from 'react';
import { userService } from '../../services/userService';
import { showSuccessToast, showErrorToast } from '../../utils/toast';
import { getSignatureUrl } from '../../utils/imageUrl';
import { SaveIcon } from '../ui/SaveIcon';
import { SectionBanner, FormLabel, ErrorMessage, CleanInput, CleanSelect, CleanPasswordInput } from './UserFormFields';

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
      name: user.name || '',
      nik: user.nik || '',
      position: user.position || '',
      unit: user.unit || '',
      phone_number: user.phone_number || '',
      id_telegram: user.id_telegram || '',
      employee_type: user.employee_type || 'Internal',
      role: user.role || 'IT Support',
      is_active: user.is_active ?? true,
      is_telegram_enabled: user.is_telegram_enabled ?? true,
      password: '',
      confirm_password: '',
    };
  }
  return {
    name: '',
    nik: '',
    position: '',
    unit: '',
    phone_number: '',
    id_telegram: '',
    employee_type: '',
    role: '',
    is_active: true,
    is_telegram_enabled: true,
    password: '',
    confirm_password: '',
  };
};

// Kunci React mereset isi formulir ketika pengguna yang diedit berganti.
const UserFormDialogContent = ({
  isMobile,
  onClose,
  onSuccess,
  user = null,
}) => {
  const isEdit = Boolean(user && (user.id || user.nik));

  const [formData, setFormData] = useState(() => getInitialFormData(user, isEdit));
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingSignature, setIsUploadingSignature] = useState(false);

  const fileInputRef = useRef(null);
  const [selectedSignatureFile, setSelectedSignatureFile] = useState(null);
  const [localPreviewUrl, setLocalPreviewUrl] = useState(null);
  const [signatureError, setSignatureError] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  // Lepas URL pratinjau saat berkas diganti atau modal ditutup.
  useEffect(() => {
    return () => {
      if (localPreviewUrl) {
        URL.revokeObjectURL(localPreviewUrl);
      }
    };
  }, [localPreviewUrl]);

  const validateSignatureFile = (file) => {
    if (!file) return 'Berkas tanda tangan tidak ditemukan.';

    const fileName = file.name || '';
    const lastDot = fileName.lastIndexOf('.');
    const ext = lastDot !== -1 ? fileName.slice(lastDot + 1).toLowerCase() : '';
    const allowedExtensions = ['png', 'jpg', 'jpeg'];
    const allowedMimeTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/pjpeg'];

    if (!allowedExtensions.includes(ext)) {
      return `Format berkas .${ext || 'unknown'} tidak didukung. Harap pilih berkas gambar berekstensi .png, .jpg, atau .jpeg.`;
    }

    if (file.type && !allowedMimeTypes.includes(file.type.toLowerCase())) {
      return `Tipe berkas (${file.type}) tidak valid. Hanya gambar PNG atau JPG/JPEG yang diperbolehkan.`;
    }

    const maxSizeBytes = 2 * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
      return `Ukuran berkas (${sizeInMB} MB) melebihi batas maksimum 2 MB.`;
    }

    return null;
  };

  const handleSignatureFile = (file) => {
    // Kosongkan input agar berkas yang sama bisa dipilih kembali.
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }

    if (!file) return;

    const errorMsg = validateSignatureFile(file);
    if (errorMsg) {
      if (localPreviewUrl) {
        URL.revokeObjectURL(localPreviewUrl);
        setLocalPreviewUrl(null);
      }
      setSelectedSignatureFile(null);
      setSignatureError(errorMsg);
      showErrorToast(errorMsg, 'Format Tanda Tangan Tidak Sesuai');
      return;
    }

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

  const [optionsData, setOptionsData] = useState({
    roles: DEFAULT_ROLES,
    units: DEFAULT_UNITS,
    positions: DEFAULT_POSITIONS,
    employee_types: ['Internal', 'Eksternal'],
  });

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

  // Pertahankan jabatan lama agar nilai pengguna tetap terlihat walau sudah tidak ada di daftar API.
  const positionOptions = useMemo(() => {
    const list = [...optionsData.positions];
    if (formData.position && !list.includes(formData.position) && formData.position !== '-') {
      list.push(formData.position);
    }
    return list.map((p) => ({ value: p, label: p }));
  }, [optionsData.positions, formData.position]);

  // Pertahankan unit lama agar nilai pengguna tetap terlihat walau sudah tidak ada di daftar API.
  const unitOptions = useMemo(() => {
    const list = [...optionsData.units];
    if (formData.unit && !list.includes(formData.unit) && formData.unit !== '-') {
      list.push(formData.unit);
    }
    return list.map((u) => ({ value: u, label: u }));
  }, [optionsData.units, formData.unit]);

  const roleOptions = useMemo(() => {
    const list = [...optionsData.roles];
    if (formData.role && !list.includes(formData.role)) {
      list.push(formData.role);
    }
    return list.map((r) => ({ value: r, label: r }));
  }, [optionsData.roles, formData.role]);

  const employeeTypeOptions = useMemo(() => {
    const list = optionsData.employee_types?.length ? optionsData.employee_types : ['Internal', 'Eksternal'];
    return list.map((t) => ({ value: t, label: t }));
  }, [optionsData.employee_types]);

  useEffect(() => {
    if (isMobile) window.scrollTo({ top: 0, behavior: 'instant' });
  }, [isMobile]);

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

    if (!formData.name.trim()) {
      newErrors.name = 'Nama lengkap wajib diisi.';
    } else if (formData.name.trim().length < 3) {
      newErrors.name = 'Nama lengkap minimal 3 karakter.';
    }

    if (!isEdit || formData.nik.trim() !== (user.nik || '').trim()) {
      if (!formData.nik.trim()) {
        newErrors.nik = 'NIK wajib diisi.';
      } else if (formData.nik.trim().length < 4) {
        newErrors.nik = 'Format NIK tidak valid (minimal 4 karakter).';
      }
    }

    if (!formData.position.trim()) {
      newErrors.position = 'Jabatan wajib dipilih.';
    }

    if (!formData.unit) {
      newErrors.unit = 'Unit kerja wajib dipilih.';
    }

    if (!formData.phone_number.trim()) {
      newErrors.phone_number = 'Nomor HP wajib diisi.';
    }

    if (!formData.id_telegram.trim()) {
      newErrors.id_telegram = 'ID Telegram wajib diisi.';
    }

    if (!formData.employee_type) {
      newErrors.employee_type = 'Tipe pegawai wajib dipilih.';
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

      if (!formData.confirm_password) {
        newErrors.confirm_password = 'Konfirmasi password wajib diisi.';
      } else if (formData.password !== formData.confirm_password) {
        newErrors.confirm_password = 'Konfirmasi password tidak cocok.';
      }
    } else {
      if (formData.password) {
        if (formData.password.length < 6) {
          newErrors.password = 'Password minimal 6 karakter.';
        }
        if (formData.password !== formData.confirm_password) {
          newErrors.confirm_password = 'Konfirmasi password tidak cocok.';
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
        formData.is_telegram_enabled &&
          formData.id_telegram.trim() &&
          formData.id_telegram.trim() !== '-'
      );

      const payload = {
        name: formData.name.trim(),
        nik: formData.nik.trim(),
        position: formData.position.trim(),
        unit: formData.unit.trim(),
        employee_type: formData.employee_type,
        phone_number: formData.phone_number.trim(),
        id_telegram: formData.id_telegram.trim(),
        is_telegram_enabled: isTelegramActive,
        role: formData.role,
        is_active: Boolean(formData.is_active),
      };

      if (!isEdit || formData.password) {
        payload.password = formData.password;
        payload.confirm_password = formData.confirm_password;
      }

      let savedUser;
      if (isEdit) {
        savedUser = await userService.updateUser(user.id || user.nik, payload);

        if (selectedSignatureFile) {
          setIsUploadingSignature(true);
          try {
            await userService.uploadSignature(user.id || payload.nik, selectedSignatureFile);
          } catch (sigErr) {
            console.error('Gagal mengunggah berkas tanda tangan:', sigErr);
            showErrorToast('Data profil diperbarui, namun gagal mengunggah tanda tangan: ' + (sigErr.message || ''), 'Peringatan Tanda Tangan');
          }
        }

        showSuccessToast(`Data pengguna ${formData.name} berhasil diperbarui.`, 'Pembaruan Berhasil');
      } else {
        savedUser = await userService.createUser(payload);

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

        showSuccessToast(`Pengguna baru ${formData.name} berhasil ditambahkan.`, 'Pendaftaran Berhasil');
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

  const formContent = (
    <>
      {isMobile ? (
        <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-xl border border-blue-100 text-slate-700 hover:bg-blue-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              aria-label="Kembali ke daftar pengguna"
              title="Tutup (Esc)"
            >
              <svg aria-hidden="true" className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m14 6-6 6 6 6" />
              </svg>
            </button>
            <div>
              <h1 id="user-form-title" className="text-ui-subtitle font-bold text-slate-900 dark:text-white">
                {isEdit ? 'Mengubah Data Pengguna' : 'Tambah Pengguna'}
              </h1>
              <p className="mt-0.5 text-ui-meta text-slate-400 dark:text-slate-500">
                {isEdit ? 'Mengubah data pengguna ke dalam sistem.' : 'Tambahkan pengguna baru ke dalam sistem.'}
              </p>
            </div>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2 p-4 sm:p-6 sm:pb-4 border-b border-slate-100 dark:border-slate-800/80 shrink-0">
          <div className="flex items-center gap-3.5">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-[#edf4fc] text-blue-600 dark:border-blue-900/60 dark:bg-blue-950/60 dark:text-blue-400">
              <svg aria-hidden="true" className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="7" r="4" />
                <path d="M4 20a7 7 0 0 1 11-5.7" />
                {isEdit ? (
                  <path d="m13 18 5.9-5.9a1.4 1.4 0 0 1 2 2L15 20l-3 1 1-3Z" />
                ) : (
                  <path d="M16 18h6m-3-3v6" />
                )}
              </svg>
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-tight max-lg:text-ui-title">
                {isEdit ? 'Mengubah Data Pengguna' : 'Tambah Pengguna'}
              </h2>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5 max-lg:text-ui-body">
                {isEdit ? 'Mengubah data pengguna ke dalam sistem.' : 'Tambahkan pengguna baru ke dalam sistem.'}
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
      )}

        <form onSubmit={handleSubmit} className={isMobile ? "space-y-4" : "flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-6 space-y-6"}>
          <div>
            <SectionBanner title="Informasi Dasar" />
            <div className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 relative z-10">
                <div>
                  <FormLabel label="Nama Lengkap" required />
                  <CleanInput
                    id="name"
                    name="name"
                    placeholder="Masukkan nama lengkap pengguna"
                    value={formData.name}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    error={Boolean(errors.name)}
                    icon={
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    }
                  />
                  <ErrorMessage message={errors.name} />
                </div>

                <div>
                  <FormLabel label="NIK" required />
                  <CleanInput
                    id="nik"
                    name="nik"
                    placeholder="Masukkan NIK"
                    value={formData.nik}
                    onChange={handleChange}
                    disabled={isSubmitting}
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

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 relative z-30">
                <div>
                  <FormLabel label="Jabatan" required />
                  <CleanSelect
                    id="position"
                    name="position"
                    value={formData.position}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    error={Boolean(errors.position)}
                    placeholder="Pilih jabatan pengguna"
                    searchPlaceholder={isEdit ? undefined : 'Cari jabatan'}
                    options={positionOptions}
                    icon={
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                        <rect x="3" y="7" width="18" height="13" rx="2" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    }
                  />
                  <ErrorMessage message={errors.position} />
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
                    searchPlaceholder={isEdit ? undefined : 'Cari unit'}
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

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 relative z-10">
                <div>
                  <FormLabel label="Nomor HP" required />
                  <CleanInput
                    id="phone_number"
                    name="phone_number"
                    placeholder="Masukkan nomor HP"
                    value={formData.phone_number}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    error={Boolean(errors.phone_number)}
                    icon={
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                    }
                  />
                  <ErrorMessage message={errors.phone_number} />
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

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 relative z-20">
                <div>
                  <FormLabel label="Tipe Pegawai" required />
                  <CleanSelect
                    id="employee_type"
                    name="employee_type"
                    value={formData.employee_type}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    error={Boolean(errors.employee_type)}
                    placeholder="Pilih tipe pegawai"
                    options={employeeTypeOptions}
                    icon={
                      <svg aria-hidden="true" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="11" cy="7" r="3.5" />
                        <path d="M6.5 8A3 3 0 1 1 7 2.5M16 2.5a3 3 0 0 1 1 5.8M1.5 14v-2a8 8 0 0 1 5-1.5M17.5 10.5a8 8 0 0 1 5 1.5v2M6 17v-3a9 9 0 0 1 8-1.5" />
                        <path d="M12 16h11v7H12zM15 16v-2h5v2M16 19h3" />
                      </svg>
                    }
                  />
                  <ErrorMessage message={errors.employee_type} />
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10">
            <SectionBanner title="Hak Akses" />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="lg:col-span-2">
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
                    <svg aria-hidden="true" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="8" cy="6.5" r="4" />
                      <path d="M1.5 22v-3a6.5 6.5 0 0 1 13 0v3M22 8l-4 4 4 4" />
                    </svg>
                  }
                />
                <ErrorMessage message={errors.role} />
              </div>
            </div>
          </div>

          <div className="relative z-0">
            <SectionBanner title="Status & Konektivitas" />
            <div className="space-y-3 lg:grid lg:grid-cols-2 lg:gap-6 lg:space-y-0">
              <div className="flex items-center justify-between gap-3 lg:flex-col lg:items-start lg:justify-start lg:gap-0">
                <div className="min-w-0 lg:contents">
                  <FormLabel label="Status Akun" required />
                  <p className="text-ui-body text-slate-400 dark:text-slate-500 leading-relaxed lg:order-last lg:mt-1.5">
                    Akun aktif dapat digunakan untuk login ke sistem.
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2 lg:mt-2 lg:gap-3">
                  <button
                    type="button"
                    role="switch"
                    aria-label="Status Akun"
                    aria-checked={formData.is_active}
                    onClick={() => setFormData((p) => ({ ...p, is_active: !p.is_active }))}
                    disabled={isSubmitting}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      formData.is_active ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white  ring-0 transition duration-200 ease-in-out ${
                        formData.is_active ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 max-lg:text-ui-body">
                    {formData.is_active ? 'Aktif' : 'Nonaktif'}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 lg:flex-col lg:items-start lg:justify-start lg:gap-0">
                <div className="min-w-0 lg:contents">
                  <FormLabel label="Status Notifikasi Telegram" required />
                  <p className="text-ui-body text-slate-400 dark:text-slate-500 leading-relaxed lg:order-last lg:mt-1.5">
                    Notifikasi Telegram akan dikirim ke akun yang terhubung.
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2 lg:mt-2 lg:gap-3">
                  <button
                    type="button"
                    role="switch"
                    aria-label="Status Notifikasi Telegram"
                    aria-checked={formData.is_telegram_enabled}
                    onClick={() => setFormData((p) => ({ ...p, is_telegram_enabled: !p.is_telegram_enabled }))}
                    disabled={isSubmitting}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      formData.is_telegram_enabled ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white  ring-0 transition duration-200 ease-in-out ${
                        formData.is_telegram_enabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                  <span className={`text-xs font-semibold ${formData.is_telegram_enabled ? 'text-slate-800 dark:text-slate-200' : 'text-slate-400 dark:text-slate-500'}`}>
                    {formData.is_telegram_enabled ? 'Aktif' : 'Terputus'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-0">
            <SectionBanner title="Tanda Tangan" />
            <div className="space-y-3">
              <FormLabel label="Pilih File" />
              <input
                ref={fileInputRef}
                type="file"
                aria-label="Pilih file tanda tangan"
                disabled={isSubmitting}
                accept=".png,.jpg,.jpeg,image/png,image/jpeg"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleSignatureFile(file);
                }}
              />

              {signatureError && (
                <div className="p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 flex items-start gap-2.5 animate-fadeIn">
                  <div className="w-5 h-5 rounded-full bg-red-100 dark:bg-red-900/60 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0 mt-0.5">
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-bold text-red-700 dark:text-red-300 max-lg:text-ui-body">Berkas Tidak Sesuai Kriteria</p>
                    <p className="text-ui-body text-red-600 dark:text-red-400 mt-0.5 leading-relaxed">{signatureError}</p>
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

              {(localPreviewUrl || (isEdit && user?.signature_url)) ? (
                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex flex-col sm:flex-row items-center gap-4">
                  <div className="w-full sm:w-48 h-24 bg-white rounded-xl border border-slate-200 dark:border-slate-700 p-2 flex items-center justify-center shrink-0  relative overflow-hidden">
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
                    <div className="hidden text-ui-meta text-slate-400 text-center font-medium">
                      Gambar tidak dapat dimuat
                    </div>
                  </div>

                  <div className="flex-1 space-y-1.5 text-center sm:text-left w-full">
                    <div className="flex items-center justify-center sm:justify-start gap-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-ui-body font-semibold border ${
                        selectedSignatureFile
                          ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800'
                          : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
                      }`}>
                        {selectedSignatureFile ? 'Berkas Baru Dipilih' : 'Tanda Tangan Saat Ini'}
                      </span>
                      {selectedSignatureFile && (
                        <span className="text-ui-body text-slate-500 font-mono">
                          {(selectedSignatureFile.size / 1024).toFixed(1)} KB
                        </span>
                      )}
                    </div>
                    {!isEdit && (
                      <p className="text-xs text-slate-600 dark:text-slate-300 wrap-anywhere max-w-full max-lg:text-ui-body">
                        {selectedSignatureFile?.name || 'Format gambar resmi'}
                      </p>
                    )}
                    <p className="text-ui-body text-slate-400 dark:text-slate-500">
                      Format didukung: PNG, JPG, JPEG (Maks. 2MB). Disarankan berlatar belakang transparan atau putih.
                    </p>

                    <div className="modal-actions flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isSubmitting}
                        className="px-3 py-1.5 text-ui-body font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/60 transition-colors flex items-center gap-1 cursor-pointer disabled:opacity-50"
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
                          className="px-3 py-1.5 text-ui-body font-semibold rounded-lg border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 hover:bg-red-100 transition-colors flex items-center gap-1 cursor-pointer disabled:opacity-50"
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
                <button
                  type="button"
                  disabled={isSubmitting}
                  aria-label="Pilih file tanda tangan atau drag and drop"
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (isSubmitting) return;
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    if (isSubmitting) return;
                    const file = e.dataTransfer.files?.[0];
                    if (file) handleSignatureFile(file);
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  className={`group relative w-full min-h-30 border-2 border-dashed rounded-xl px-5 py-5 text-center cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 lg:min-h-[132px] lg:rounded-2xl lg:py-6 ${
                    signatureError
                      ? 'border-red-300 dark:border-red-800 bg-red-50/20 dark:bg-red-950/10 hover:border-red-400'
                      : isDragging
                      ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/30 ring-4 ring-blue-500/10'
                      : 'border-[#CCD9EC] dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-600 bg-[#F8FBFF] dark:bg-slate-900/40 hover:bg-blue-50/50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <span className="flex flex-col items-center justify-center gap-3">
                    <span className={`flex items-center justify-center ${
                      signatureError
                        ? 'text-red-500'
                        : 'text-blue-600 dark:text-blue-400'
                    }`}>
                      <svg aria-hidden="true" className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M7 18H5.5a4.5 4.5 0 0 1-.7-8.95A6.5 6.5 0 0 1 17.4 6.9 5.5 5.5 0 1 1 18.5 18H17M12 21V11m-3 3 3-3 3 3" />
                      </svg>
                    </span>
                    <span>
                      <span className="block text-xs font-semibold text-slate-900 dark:text-slate-100 max-lg:text-ui-body">
                        Klik untuk memilih file <span className="text-slate-500 dark:text-slate-400">atau drag and drop</span>
                      </span>
                      <span className="block text-ui-body text-slate-400 dark:text-slate-500 mt-1">
                        Format yang didukung: png, jpg, jpeg
                      </span>
                    </span>
                  </span>
                </button>
              )}
            </div>
          </div>

          <div className="relative z-0">
            <SectionBanner title="Keamanan" />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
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
                  id="confirm_password"
                  name="confirm_password"
                  placeholder="Ulangi password"
                  value={formData.confirm_password}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  error={Boolean(errors.confirm_password)}
                  icon={
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  }
                />
                <ErrorMessage message={errors.confirm_password} />
              </div>
            </div>
          </div>

          <div className="modal-actions grid grid-cols-[1fr_2fr] items-center gap-3 pt-2 lg:flex lg:flex-wrap lg:justify-end lg:border-t lg:border-slate-100 lg:pt-4 dark:lg:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-3 py-2.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/60 transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 sm:px-5 max-lg:text-ui-body"
            >
              <svg className="w-3.5 h-3.5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
              </svg>
              <span>Batal</span>
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="px-3 py-2.5 text-xs font-semibold rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 sm:px-6 max-lg:text-ui-body"
            >
              <LoadingButtonContent busy={isSubmitting} label={isUploadingSignature ? "Mengunggah tanda tangan" : "Menyimpan pengguna"}>
                <SaveIcon className="size-4 shrink-0" />
                <span>Simpan Pengguna</span>
              </LoadingButtonContent>
            </button>
          </div>
        </form>
    </>
  );

  if (isMobile) {
    return <section aria-labelledby="user-form-title" className="mx-auto w-full max-w-3xl space-y-4">{formContent}</section>;
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in"
      onClick={() => {
        if (!isSubmitting) onClose();
      }}
      aria-modal="true"
      role="dialog"
    >
      <div
        className="relative w-full min-w-0 max-w-2xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 text-slate-900 dark:text-slate-100 max-h-[calc(100dvh-1.5rem)] sm:max-h-[92vh] flex flex-col overflow-hidden animate-scale-up"
        onClick={(event) => event.stopPropagation()}
      >
        {formContent}
      </div>
    </div>,
    document.body,
  );
};

export const UserFormModal = (props) => {
  if (!props.isOpen) return null;
  const userKey = props.user?.id || props.user?.nik || 'new';
  return <UserFormDialogContent key={userKey} {...props} />;
};

export default UserFormModal;
