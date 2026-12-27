# Web profil Araya (araya-tech.id)

## Struktur
- `public/` berisi semua file yang ditayangkan
- `public/assets/` berisi css, js, img, fonts
- `scripts/check.py` memeriksa tautan file lokal
- `.github/workflows/deploy.yml` adalah CI/CD ke Cloudflare Pages

## Menjalankan di komputer
    python3 -m http.server 8000 -d public
Buka http://localhost:8000

## Persiapan sekali saja
1. Buat proyek Cloudflare Pages (Direct Upload) bernama `araya-web`.
2. Buat API token dengan izin Cloudflare Pages: Edit.
3. Di GitHub: Settings, Secrets and variables, Actions. Tambahkan `CLOUDFLARE_API_TOKEN` dan `CLOUDFLARE_ACCOUNT_ID`.
4. Hubungkan domain `araya-tech.id` di Cloudflare Pages. Salin dulu record email (MX, SPF, DKIM) sebelum memindah nameserver.

## Alur kerja
Buat branch, buka pull request (pemeriksaan berjalan), lalu merge ke `main` (deploy otomatis).
Rollback lewat riwayat deployment di Cloudflare Pages.

Jangan menyimpan token atau kata sandi di repositori.
