# Panduan backend: lifecycle sesi dan terakhir masuk

Frontend telah mengirim heartbeat 30 detik dan pemberitahuan penutupan halaman.
Backend saat ini belum menyediakan kontrak lengkap di bawah. Terapkan backend dan
migrasi terlebih dahulu sebelum merilis frontend ini. File backend tidak diubah
oleh implementasi frontend ini.

## Kontrak request dan respons

Semua endpoint memakai `Authorization: Bearer <JWT>`. Body JSON tidak mengandung
JWT, user ID, jti, atau waktu klien. Identitas pengguna dan sesi berasal dari JWT
yang diverifikasi server; waktu berasal dari server.

| Endpoint | Body | Perilaku |
| --- | --- | --- |
| POST /api/secure/ping | `{"tab_id":"UUID"}` | Upsert tab dan aktivitas sesi; balas 200 dengan envelope sukses yang sudah ada. |
| POST /api/secure/session/leave | `{"tab_id":"UUID"}` | Tandai tab keluar; 200, jangan langsung menutup audit log. |
| POST /api/secure/logout | Tanpa body | Tutup sesi JWT dan seluruh tabnya segera; pengulangan tetap 200 tanpa mengubah logout_at pertama. |

Validasi tab_id UUID, body tidak valid menghasilkan 400. Pertahankan GET/POST ping
tanpa tab_id untuk klien lama sebagai satu kehadiran legacy per sesi. Ping/leave
pada sesi tertutup mengembalikan 401 dengan kode `ERR_SESSION_CLOSED`, memakai
envelope error aplikasi yang sudah ada. Jangan membuka kembali sesi tertutup.
Endpoint logout perlu pengecualian dari pemeriksaan sesi tertutup agar idempoten,
tetapi tetap wajib memverifikasi JWT. Pertahankan CORS Authorization/Content-Type
dan OPTIONS; uji juga deployment frontend/backend yang berbeda origin.

## File dan struktur yang perlu disesuaikan

- `pkg/jwt/jwt.go`: JWT sudah memiliki jti; tidak perlu membuat ID sesi baru.
- `internal/middleware/auth.go`: teruskan jti ke context; validasi kepemilikan dan
  status sesi untuk JWT baru. Token tanpa hubungan sesi historis mengikuti jalur
  kompatibilitas sampai kedaluwarsa, tidak boleh dipetakan ke sesi baru pengguna.
- Model/migrasi audit log: tambahkan session_jti nullable, indeks unik non-null.
  Jangan backfill menggunakan sesi terbaru pengguna.
- Tabel kehadiran: session_jti, tab_id UUID, last_seen_at, closed_at nullable;
  pasangan session_jti/tab_id unik dan indeks last_seen_at. Hubungkan ke audit log.
- `internal/handler/auth_handler.go`: kaitkan jti token hasil login dengan audit
  log yang dibuat, secara konsisten. Jangan sukses menerbitkan sesi baru tanpa
  pencatatan sesi yang diperlukan untuk validasi berikutnya.
- `internal/service/auth_service.go`: tangani error penyimpanan last_login, yang
  sekarang diabaikan; tetap simpan hanya ketika autentikasi berhasil. API users
  tetap mengirim last_login RFC3339 dengan offset atau null, bukan waktu browser.
- Router/service/repository: ubah RecordActivity/RecordLogout untuk sesi baru
  dari pencarian user terbaru menjadi user_id+jti; tambahkan handler leave.
- RecordLogin saat ini memanggil ClosePreviousActiveSessions berdasarkan user_id.
  Batasi penutupan otomatis ini ke data legacy tanpa jti; login perangkat lain
  tidak boleh menutup sesi baru yang memiliki jti berbeda.
- `cmd/server/main.go`: tambahkan pemeriksa sesi setiap 15 detik. Rekonsiliasi
  historis harus dibatasi ke audit log tanpa session_jti agar tidak menutup sesi
  baru berdasarkan heuristik beda hari atau login pengguna lain.

## Algoritme kehadiran

1. Pada login buat audit log dengan jti dan aktivitas awal waktu server. Berikan
   waktu 120 detik untuk registrasi tab pertama, bukan langsung menutup sesi kosong.
2. Ping meng-upsert tab, menyetel last_seen_at sekarang, dan mengosongkan closed_at
   untuk tab itu, selama sesi belum ditutup. Ini mendukung pemulihan bfcache.
3. Leave hanya menandai tab tersebut. Request leave duplikat tidak boleh menggeser
   closed_at. Request leave terlambat dari dokumen lama tidak memengaruhi tab baru:
   frontend membuat UUID per dokumen, tidak menyimpannya di local/sessionStorage.
4. Tab terbuka dengan heartbeat berumur kurang dari 120 detik masih aktif.
   Selama ada satu tab aktif, jangan tutup sesi walau tab lain telah keluar.
5. Jika tidak ada tab aktif, tunggu minimal 15 detik sejak pemberitahuan keluar
   terakhir. Tab yang tidak melapor keluar harus melewati ambang 120 detik.
6. Pemeriksa menutup sesi dan mengisi logout_at dengan maksimum aktivitas yang
   diketahui (last_seen_at atau closed_at), dibatasi antara login_at dan waktu
   server saat ini. Jangan memakai waktu pemeriksa sebagai aktivitas pengguna.
7. Kedaluwarsa JWT tetap membatasi sesi maksimal 24 jam. Penutupan manual langsung
   memakai waktu server, hanya untuk jti bersangkutan; jangan menutup sesi lain.

Kunci baris audit sesi dalam transaksi yang sama untuk ping, leave, logout, dan
pemeriksa. Setelah kunci didapat, periksa kembali status dan kondisi penutupan.
Heartbeat/request lama tidak boleh menghidupkan sesi tertutup atau mengubah sesi
login baru. Jika deployment beberapa instance, gunakan database bersama untuk
state dan penguncian; jangan mengandalkan map atau timer dalam satu proses saja.

## Perilaku frontend yang sudah diterapkan

- Registrasi awal, heartbeat 30 detik, ping saat pageshow/visible/online.
- pagehide mengirim fetch keepalive ke leave dengan header Bearer. Cleanup React
  dan navigasi SPA tidak dianggap keluar. Pindah tab/minimize hanya menyembunyikan.
- Respons 401 pada heartbeat mengakhiri autentikasi lokal. Error jaringan tidak
  menghapus sesi yang belum kedaluwarsa. Logout manual membersihkan storage segera
  dan mengirim request backend dengan token sebelumnya.
- Manajemen User membaca last_login saja. User dan Audit Log diformat Asia/Jakarta
  dan mengambil ulang daftar ketika aktif dengan throttle lima detik.

## Pengujian wajib backend dan integrasi

- Refresh: tab lama leave, tab baru ping dalam grace period, audit tetap terbuka.
- Dua tab: tutup satu; tutup terakhir; heartbeat tab lain menggagalkan penutupan.
- Logout manual berulang, JWT sesi lama setelah login baru, dan respons terlambat.
- Race ping/leave/pemeriksa, restart server, serta beberapa instance server.
- Crash/offline: tanpa leave tutup setelah timeout; kembali setelah ditutup harus
  mendapat 401 dan login ulang. Kembali sebelum timeout mempertahankan sesi.
- Browser back/forward cache: leave lalu pageshow melakukan ping ulang.
- Tab dibekukan browser lebih dari 120 detik dapat dianggap selesai; ini batas
  perilaku yang disepakati, bukan jaminan pengukuran waktu klik X secara persis.
- Last login null, timestamp UTC, pergantian hari WIB, kegagalan update database.
- Validasi JWT, tab_id invalid, pengguna lain, CORS, endpoint lama, dan data historis.

Periksa di Chrome/Edge dan Firefox dengan backend terhubung. Pengiriman keepalive
tetap best effort; crash, perangkat mati, dan jaringan putus ditangani timeout.
Sampai backend baru tersedia, endpoint leave lama akan 404 dan ping lama belum
memisahkan tab/sesi: jangan menganggap logout otomatis sudah bekerja end-to-end.
