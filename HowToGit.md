# 📌 Git Workflow Note

### 1. Setup Awal (sekali aja per PC)

```bash
git config --global user.name "Nama Kamu"
git config --global user.email "email@kamu.com"
```

---

### 2. Clone Repo (ambil project dari GitHub)

```bash
git clone https://github.com/username/nama-repo.git
```

---

### 3. Update Project (biar sama dengan remote)

```bash
git pull origin main
```

---

### 4. Tambah Perubahan

```bash
git add .
```

*(pakai `.` untuk semua file, atau sebutkan nama file kalau mau spesifik)*

---

### 5. Commit Perubahan

```bash
git commit -m "Deskripsi perubahan"
```

contoh:

```bash
git commit -m "Tambah fitur login dan perbaiki bug auth"
```

---

### 6. Kirim ke GitHub

```bash
git push origin main
```

---

### 7. Buat Branch Baru (opsional, untuk fitur terpisah)

```bash
git checkout -b nama-fitur
```

Kirim ke GitHub:

```bash
git push origin nama-fitur
```

---

### 8. Ganti Branch

```bash
git checkout main        # pindah ke branch main
git checkout nama-fitur  # pindah ke branch lain
```

---

### 9. Lihat Status & Log

```bash
git status   # lihat file yang berubah
git log --oneline --graph --decorate --all   # lihat history singkat
```

---

## 🔄 Undo / Reset Perubahan

### Batalkan perubahan di file tertentu (sebelum `git add`)

```bash
git checkout -- nama-file
```

### Batalkan semua perubahan (sebelum `git add`)

```bash
git checkout -- .
```

### Hapus file dari staging (setelah `git add`)

```bash
git reset nama-file
```

### Batalkan commit terakhir (tanpa hapus perubahan)

```bash
git reset --soft HEAD~1
```

### Batalkan commit terakhir (hapus juga perubahan)

```bash
git reset --hard HEAD~1
```

### Tarik ulang dari GitHub (buang semua perubahan lokal 🚨 hati-hati!)

```bash
git fetch origin
git reset --hard origin/main
```

---

⚠️ **Tips Aman**:

* Kalau ragu, pakai `--soft` dulu biar perubahan gak hilang.
* `--hard` cuma dipakai kalau yakin gak butuh file yang diubah.

---
