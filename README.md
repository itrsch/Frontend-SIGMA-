# 🖥️ Frontend SIGMA — Sistem Monitoring Ruang Server
> **RS Citra Husada Server Room Monitoring System**  
> Tech Stack: React (Vite) + JavaScript + Tailwind CSS v4 + Sonner

---

## 📌 1. Panduan Strategi & Cabang Git (Git Branching Strategy)

Proyek ini menggunakan 3 cabang (*branch*) utama untuk menjaga stabilitas kode antara lingkungan pengembangan (*development*) dan lingkungan produksi (*production*):

```
       [Dimas]  ── (Fitur Harian & Refactoring)
          │
          ▼  (Pull Request / Merge)
    [Development] ── (Integrasi & Staging Testing)
          │
          ▼  (Pull Request Release)
       [main]   ── (Production Ready Code)
```

### 🌳 Deskripsi & Peruntukan Branch

| Nama Branch | Peruntukan & Tanggung Jawab | Aturan Akses |
|---|---|---|
| 🟢 **`main`** | **Production Branch**. Berisi kode stabil yang siap di-deploy ke server live RS Citra Husada. | Dilarang *commit* langsung. Hanya menerima gabungan (*merge*) dari `Development` melalui Pull Request (PR). |
| 🟡 **`Development`** | **Integration / Staging Branch**. Tempat penggabungan seluruh fitur yang telah selesai diuji sebelum naik ke `main`. | Digunakan untuk pengujian integrasi REST API backend. |
| 🔵 **`Dimas`** | **Feature & Developer Branch**. Cabang pengerjaan harian khusus oleh pengembang (Dimas). | Tempat membuat fitur baru, perbaikan bug, dan penyesuaian UI. |

---

## 🔄 2. Alur Kerja Kolaborasi Harian (Daily Workflow)

### Langkah 1: Memulai Pekerjaan Harian
Sebelum mulai menulis kode baru, pastikan branch `Dimas` selalu diperbarui dengan kode terbaru dari `Development`:

```bash
# 1. Pindah ke branch Development dan ambil update terbaru dari server GitHub
git checkout Development
git pull origin Development

# 2. Pindah ke branch Dimas dan gabungkan update dari Development
git checkout Dimas
git merge Development
```

---

### Langkah 2: Menyimpan Hasil Pekerjaan (Commit Convention)
Gunakan format pesan *commit* yang terstruktur agar riwayat perubahan mudah dilacak:

```bash
# Cek status file yang diubah
git status

# Tambahkan file ke staging area
git add .

# Simpan perubahan dengan pesan commit yang jelas
git commit -m "feat: tambahkan fitur rate limit countdown pada halaman login"
```

#### 🏷️ Standar Awalan Pesan Commit:
* `feat:` — Menambahkan fitur baru (contoh: `feat: integrasi sonner toast`).
* `fix:` — Memperbaiki bug (contoh: `fix: perbaiki payload nik pada login service`).
* `style:` — Penyesuaian tampilan/Tailwind (contoh: `style: refactor login card ke tailwind css`).
* `refactor:` — Restrukturisasi kode tanpa mengubah fungsionalitas.
* `docs:` — Perubahan dokumentasi (contoh: `docs: update readme panduan branch`).

---

### Langkah 3: Mengirim Kode ke GitHub (Push)
Kirim hasil pekerjaan pada branch `Dimas` ke remote repository GitHub:

```bash
git push origin Dimas
```

---

### Langkah 4: Penggabungan Kode ke Branch `Development` (Pull Request)
1. Buka repository proyek di GitHub.
2. Buat **Pull Request (PR)** dari branch **`Dimas`** ➔ **`Development`**.
3. Tuliskan deskripsi singkat perubahan yang telah dilakukan.
4. Lakukan *Review* & klik **Merge Pull Request**.

---

### Langkah 5: Rilis ke Production (`Development` ➔ `main`)
Ketika semua fitur pada `Development` telah diuji dan siap di-deploy ke server RS Citra Husada:
1. Buat **Pull Request (PR)** dari branch **`Development`** ➔ **`main`**.
2. Pastikan `npm run build` dan `npm run lint` lulus 100% tanpa error.
3. Klik **Merge Pull Request**.

---

## 🛠️ 3. Panduan Penanganan Konflik (Handling Merge Conflicts)

Jika terjadi bentrokan kode (*conflict*) saat melakukan merge dari `Development` ke `Dimas`:

```bash
# 1. Jalankan merge dari Development
git merge Development

# 2. Jika muncul peringatan CONFLICT, buka VS Code dan pilih:
#    - "Accept Current Change" (mengambil versi Dimas)
#    - "Accept Incoming Change" (mengambil versi Development)
#    - "Accept Both Changes" (menggabungkan keduanya)

# 3. Setelah konflik selesai diselesaikan, simpan dan push:
git add .
git commit -m "fix: selesaikan merge conflict dari Development"
git push origin Dimas
```

---

## 🚀 4. Cara Menjalankan Proyek (Setup & Execution)

### Prasyarat:
* Node.js versi 18+ atau yang lebih baru
* npm v9+

### Langkah Instalasi:

```bash
# 1. Clone repository
git clone https://github.com/username/Frontend-SIGMA.git
cd Frontend-SIGMA

# 2. Install dependencies
npm install

# 3. Konfigurasi Environment Variables
# Buat file .env.development untuk lokal dan .env.production untuk rilis server
```

### Konfigurasi `.env.development`:
```env
VITE_API_BASE_URL=http://localhost:8080
```

### Perintah Pengerjaan (Scripts):

| Command | Fungsi |
|---|---|
| `npm run dev` | Menjalankan server lokal pengembangan (Vite Dev Server). |
| `npm run build` | Melakukan kompilasi & bundle kode untuk production (`dist/`). |
| `npm run lint` | Memeriksa kebersihan kode dan sintaks menggunakan ESLint. |
| `npm run preview` | Menjalankan preview hasil build production secara lokal. |

---

## 🛡️ 5. Pemeriksaan Kualitas Sebelum PR (Pre-PR Quality Checklist)

Sebelum melakukan Pull Request ke `Development` atau `main`, pastikan:
- [ ] Menjalankan `npm run lint` dan hasil 0 error.
- [ ] Menjalankan `npm run build` dan berhasil kompilasi.
- [ ] Tidak memasukkan kata sandi, token, atau secret ke dalam source code.
- [ ] Seluruh fitur baru sudah mendukung Mode Terang & Mode Gelap (Light/Dark mode).
