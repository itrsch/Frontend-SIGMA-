# Rincian commit update frontend SIGMA

Mengikuti README: gunakan awalan feat, fix, style, refactor, dan docs.
Tambahkan scope fitur seperti contoh riwayat proyek: type(scope): keterangan perubahan.
Commit dibuat pada branch Dimas. Alur integrasi: Dimas ke Development, lalu main melalui PR.

Pembagian ini berdasarkan kelompok perubahan pada working tree, bukan tanggal pengerjaan.
Pesan di bawah menjadi subject dan body commit; backend tidak ikut di-commit.

Validasi working tree gabungan: npm run lint, npm run build, dan 12 pengujian
authSession/sessionLifecycle/serverExport lulus. Pengujian integrasi browser untuk
lifecycle menunggu backend menerapkan kontrak baru. Setiap commit tidak diuji ulang
secara terpisah. Restore dan Finger Access masih berupa placeholder.

## 1

```text
refactor(build): konfigurasi alias @, pemisahan vendor bundle, dan environment API

- Tambahkan alias @ untuk source, konfigurasi resolusi IDE, dan pemisahan vendor bundle.
- Hapus console dan debugger pada build production serta sesuaikan konfigurasi ESLint.
- Sediakan contoh VITE_API_BASE_URL untuk reverse proxy dan pengembangan lokal; perbarui daftar ignore.
```

Berkas:

- `.gitignore`
- `eslint.config.js`
- `vite.config.js`
- `jsconfig.json`
- `.env.example`

## 2

```text
style(ui): seragamkan custom select, datepicker, warna role, dan animasi interaksi

- Perbarui custom select, date picker, dan pemilihan rentang tanggal untuk penggunaan lintas halaman.
- Seragamkan aksen biru, helper warna role, ikon sensor, dan resolusi URL gambar tanda tangan.
- Perhalus animasi halaman, dropdown, dan interaksi tombol; hapus komponen Alert lama.
```

Berkas:

- `src/components/ui/AnimatedLoginButton.jsx`
- `src/components/ui/Button.jsx`
- `src/components/ui/CustomDatePicker.jsx`
- `src/components/ui/CustomDateRangePicker.jsx`
- `src/components/ui/CustomSelect.jsx`
- `src/components/ui/Input.jsx`
- `src/components/ui/PasswordInput.jsx`
- `src/components/ui/SensorCard.jsx`
- `src/components/ui/ThemeToggle.jsx`
- `src/components/ui/Alert.jsx`
- `src/utils/roleColor.js`
- `src/utils/imageUrl.js`
- `src/utils/sensorIcon.jsx`
- `src/index.css`

## 3

```text
fix(export): validasi format Excel/PDF dan pertahankan nama berkas backend

- Gunakan helper pembacaan respons ekspor yang mempertahankan byte dan nama berkas backend.
- Tolak respons JSON, HTML, dan signature berkas yang tidak sesuai agar tidak tersimpan sebagai dokumen palsu.
- Tambahkan pengujian untuk PDF, XLSX, filename UTF-8, dan respons berkas tidak valid.
```

Berkas:

- `src/utils/serverExport.js`
- `src/utils/serverExport.test.js`

## 4

```text
fix(auth): terapkan heartbeat 30 detik, notifikasi penutupan tab, dan sinkronisasi JWT

- Perbaiki decoding JWT UTF-8, normalisasi NIK, dan toleransi nbf dengan kedaluwarsa tetap diperiksa.
- Daftarkan tab per dokumen dan kirim heartbeat setiap 30 detik serta saat pageshow, visible, dan online.
- Kirim pemberitahuan pagehide dengan fetch keepalive dan Bearer tanpa memanggil logout manual.
- Pertahankan sesi saat jaringan terganggu; abaikan respons sesi lama dan bersihkan sesi lokal saat 401.
- Bersihkan autentikasi segera saat logout manual dan sinkronkan perubahan storage lintas tab.
- Tambahkan formatter Asia/Jakarta, refresh saat halaman aktif dengan throttle lima detik, dan pengujian lifecycle.
- Penutupan otomatis membutuhkan kontrak backend baru; frontend tidak menetapkan logout_at sendiri.
```

Berkas:

- `src/context/AuthContext.jsx`
- `src/services/apiClient.js`
- `src/services/authService.js`
- `src/utils/authSession.js`
- `src/utils/authSession.test.mjs`
- `src/utils/sessionLifecycle.js`
- `src/utils/sessionLifecycle.test.js`
- `src/utils/dateTimeWIB.js`
- `src/utils/pageResume.js`
- `src/hooks/usePageResume.js`
- `src/pages/Login.jsx`

## 5

```text
feat(users): integrasikan opsi akun, unggah tanda tangan, dan waktu terakhir masuk WIB

- Perbarui tabel, modal detail, form pengguna, dan dialog penghapusan dengan proteksi akun sendiri.
- Integrasikan opsi pengguna dari backend serta endpoint unggah tanda tangan.
- Gunakan last_login backend sebagai sumber Terakhir Masuk dan format eksplisit dalam WIB.
- Muat ulang daftar saat halaman aktif tanpa mengubah filter atau halaman.
```

Berkas:

- `src/pages/UsersPage.jsx`
- `src/components/users/UserDetailModal.jsx`
- `src/components/users/UserFormModal.jsx`
- `src/components/users/UserDeleteModal.jsx`
- `src/services/userService.js`

## 6

```text
feat(helpdesk): integrasikan daftar tiket, filter, modal detail, dan tindak lanjut

- Tambahkan layanan API helpdesk dan daftar tiket dengan filter serta pagination.
- Tambahkan modal detail tiket dan alur tindak lanjut sesuai hak akses pengguna.
- Gunakan komponen pilihan bersama dan tampilkan umpan balik hasil request.
```

Berkas:

- `src/pages/HelpdeskPage.jsx`
- `src/components/helpdesk/TicketDetailModal.jsx`
- `src/services/helpdeskService.js`

## 7

```text
feat(sensor): perbarui threshold, modal detail, dan sinkronisasi impor ekspor backend

- Perbarui halaman sensor, modal detail, dan pengaturan threshold sesuai kategori sensor.
- Sesuaikan payload threshold dan normalisasi respons layanan sensor dengan backend.
- Gunakan hasil ekspor backend tanpa fallback generator lokal dengan layout berbeda.
- Kirim pilihan multi-sensor melalui sensor_code dipisahkan koma agar seluruh pilihan diproses.
- Perbaiki state pilihan format serta batasi impor ke XLSX dan PDF dengan petunjuk struktur berkas.
```

Berkas:

- `src/pages/SensorsPage.jsx`
- `src/components/sensors/SensorDetailModal.jsx`
- `src/components/sensors/SensorEditModal.jsx`
- `src/components/sensors/SensorHistoryModal.jsx`
- `src/services/sensorService.js`
- `src/utils/sensorExportName.js`

## 8

```text
feat(audit-log): integrasikan riwayat sesi, filter, impor ekspor, dan tampilan waktu WIB

- Tambahkan daftar audit sesi dengan pencarian, filter role, rentang tanggal, dan pagination.
- Integrasikan modal ekspor dan impor serta pembacaan berkas ekspor backend yang tervalidasi.
- Format waktu login dan logout dalam Asia/Jakarta dan muat ulang daftar saat halaman aktif.
- Perjelas petunjuk impor serta reset berkas lama ketika pengguna memilih berkas tidak valid.
```

Berkas:

- `src/pages/AuditLogPage.jsx`
- `src/services/auditLogService.js`
- `src/components/audit/ExportAuditLogModal.jsx`
- `src/components/audit/ImportAuditLogModal.jsx`

## 9

```text
feat(reports): tambahkan laporan sensor, ringkasan tiket, filter, dan ekspor laporan

- Bangun halaman Report dengan data sensor dan tiket helpdesk dari layanan backend.
- Tambahkan filter, ringkasan, tabel laporan, dan akses ekspor melalui modal riwayat sensor bersama.
```

Berkas:

- `src/pages/ReportsPage.jsx`

## 10

```text
feat(alarm): integrasikan pusat notifikasi, modal kritis, sirene, dan notifikasi desktop

- Integrasikan notification drawer, modal alarm kritis, dan akses detail tiket dari header.
- Tambahkan helper notifikasi desktop, sirene, dan perubahan judul tab untuk alarm kritis.
- Pasang notifikasi pada layout aplikasi dan normalisasi respons daftar alarm backend.
```

Berkas:

- `src/components/layout/Header.jsx`
- `src/components/layout/AppLayout.jsx`
- `src/components/layout/NotificationDrawer.jsx`
- `src/components/layout/CriticalAlarmModal.jsx`
- `src/services/alarmNotificationHelper.js`
- `src/services/alarmService.js`

## 11

```text
feat(dashboard): perbarui grafik tren 24 jam, kartu sensor, dan catatan alarm

- Perbarui grafik tren lingkungan 24 jam dan tabel catatan alarm dashboard.
- Gunakan ruang grafik penuh dan sederhanakan tampilan kartu sensor.
- Hapus kartu ringkasan tiket lama dari dashboard.
```

Berkas:

- `src/pages/Dashboard.jsx`
- `src/components/dashboard/TrendChart24h.jsx`
- `src/components/dashboard/AlarmLogTable.jsx`
- `src/components/dashboard/TicketSummaryCard.jsx`

## 12

```text
style(landing): seragamkan aksen biru, navbar, splash screen, dan animasi logo SIGMA

- Seragamkan warna, navbar, dan bagian konten landing page.
- Perbarui splash screen dan tambahkan animasi teks serta logo liquid glass.
```

Berkas:

- `src/components/landing/HeroSection.jsx`
- `src/components/landing/HowItWorks.jsx`
- `src/components/landing/LandingCTA.jsx`
- `src/components/landing/LandingFooter.jsx`
- `src/components/landing/LandingNavbar.jsx`
- `src/components/landing/MonitoringCard.jsx`
- `src/components/landing/MonitoringOverview.jsx`
- `src/components/landing/RotatingHeroText.jsx`
- `src/components/landing/SplashScreen.jsx`
- `src/components/landing/SystemBenefits.jsx`
- `src/components/ui/SplitTextReveal.jsx`
- `src/components/ui/liquid-glass-logo-reveal.jsx`

## 13

```text
refactor(routes): terapkan lazy loading, proteksi role, dan menu placeholder Restore/Finger Access

- Terapkan lazy loading halaman dengan Suspense dan indikator pemuatan.
- Sesuaikan sidebar, navigasi, dan permission untuk menu Report, Restore, serta Finger Access.
- Tambahkan halaman placeholder Restore dan Finger Access; kedua fitur belum memiliki operasi backend.
- Arahkan rute alarm lama ke dashboard, hapus halaman alarm lama, dan perbarui halaman Unauthorized.
```

Berkas:

- `src/App.jsx`
- `src/config/navigation.jsx`
- `src/constants/permissions.js`
- `src/components/layout/Sidebar.jsx`
- `src/pages/RestorePage.jsx`
- `src/pages/FingerAccessPage.jsx`
- `src/pages/Unauthorized.jsx`
- `src/pages/AlarmsPage.jsx`

## 14

```text
refactor(deps): hapus antd, lucide-react, dan framer-motion beserta dependensi terkait

- Hapus antd, @ant-design/icons, framer-motion, dan lucide-react dari dependensi langsung.
- Sinkronkan package-lock dengan paket yang masih digunakan aplikasi.
```

Berkas:

- `package.json`
- `package-lock.json`

## 15

```text
docs(session): rincikan kontrak heartbeat backend, migrasi sesi, dan daftar commit per fitur

- Jelaskan kontrak heartbeat, leave, logout idempoten, serta identitas sesi berdasarkan jti.
- Rinci kebutuhan migrasi, penguncian transaksi, grace period 15 detik, dan timeout 120 detik untuk tim backend.
- Dokumentasikan skenario pengujian, urutan penerapan backend sebelum frontend, dan batas perilaku browser.
- Simpan pesan lengkap setiap commit berdasarkan fitur dan update sesuai konvensi README frontend.
```

Berkas:

- `docs/BACKEND_SESSION_LIFECYCLE.md`
- `docs/GIT_UPDATES.md`
