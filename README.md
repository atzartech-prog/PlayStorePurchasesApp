# Play Store Premium Purchases Dashboard

Aplikasi analisis berbasis web (HTML, CSS, JS) yang interaktif untuk memetakan riwayat pembelian konten premium (aplikasi, game, buku, koin, dll.) di Google Play Store tanpa biaya langganan berulang (*subscriptions*) dan konten gratis (`Rp 0,00`).

---

## 📁 Struktur File Proyek
* **`index.html`** - Kerangka dashboard utama. Buka file ini di browser untuk menjalankan aplikasi.
* **`styles.css`** - File style visual proyek (mendukung tema gelap slate modern & tema terang).
* **`app.js`** - File logika pemrosesan data, penyaringan, pencarian, dan visualisasi grafik (Chart.js).
* **`data.js`** - File database utama berisi daftar pembelian terformat dalam array javascript.
* **`update_data.py`** - Skrip Python otomatis untuk memperbarui database `data.js` jika file riwayat pembelian Anda diperbarui.

---

## 🌓 Fitur Mode Terang / Terang (Light Mode)
Aplikasi ini dilengkapi dengan tombol ubah tema di pojok kanan atas layar (sebelah lencana "Local Database Loaded").
* **Mode Gelap (Bawaan)**: Menggunakan nuansa slate gelap yang futuristik dengan pendaran neon berwarna ungu dan biru.
* **Mode Terang**: Menggunakan latar belakang slate yang terang, teks yang kontras, serta bayangan yang lembut untuk kemudahan membaca di kondisi cahaya terang.
* *Pilihan tema Anda akan disimpan secara otomatis di browser sehingga tema yang sama akan tetap aktif saat halaman dimuat ulang.*

---

## 🔄 Cara Memperbarui Data (Update Data)
Jika Anda memiliki data pembelian baru di Google Play Store dan telah memperbarui file mentah di `D:\MASTER  APP\aplikasi android berbayar\all paid apps.txt`, Anda dapat memperbarui data dashboard dengan langkah berikut:

### Prasyarat
Pastikan komputer Anda sudah terinstal **Python 3**. Anda dapat memverifikasinya dengan mengetik `python --version` di Command Prompt (CMD).

### Langkah Pembaruan:
1. Pastikan file sumber riwayat pembelian baru Anda sudah tersimpan di:
   `D:\MASTER  APP\aplikasi android berbayar\all paid apps.txt`
   *(Catatan: Jika Anda ingin memindahkan file sumber ke lokasi lain, buka file `update_data.py` dengan teks editor seperti Notepad, lalu ganti alamat pada baris `SOURCE_FILE = r"..."` dengan lokasi baru Anda).*
2. Buka **Command Prompt (CMD)**.
3. Masuk ke direktori folder aplikasi ini:
   ```bash
   cd C:\Users\yoga\PlayStorePurchasesApp
   ```
4. Jalankan skrip pembaru data:
   ```bash
   python update_data.py
   ```
5. Skrip akan memproses data mentah, menyaring item gratis dan langganan, serta menulis ulang database `data.js`.
6. Buka kembali atau tekan tombol **Refresh (F5)** pada halaman **`index.html`** Anda di browser. Data terbaru akan langsung muncul secara otomatis!

---

## 📊 Detail Aturan Penyaringan Data
* **Pembersihan Harga**: Semua riwayat item berbayar senilai `Rp 0,00` secara otomatis dibuang.
* **Filter Langganan**: Item langganan otomatis dieliminasi berdasarkan pola teks seperti: *bulanan, tahunan, mingguan, harian, monthly, weekly, yearly, annual, subscription, langganan, Google One (100 GB/200 GB), Canva Pro, JOOX VIP, YouTube Premium, dll*.
* **Format Tanggal**: Informasi tanggal disaring hanya untuk menyisakan bagian **Tahun** saja demi kebersihan layout riwayat.
