# Prosedur Enrollment Sidik Jari

## 1. Persiapan
- Pastikan kamera web terhubung dan dapat diakses
- Siapkan permukaan datar dengan latar belakang kontras (disarankan putih atau terang)
- Pastikan pencahayaan cukup untuk capture yang jelas

## 2. Langkah-langkah Enrollment

### 2.1 Aktivasi Kamera
1. User klik tombol "Aktifkan Kamera"
2. Browser akan meminta izin akses kamera
3. User memberikan izin akses
4. Video preview muncul di layar

### 2.2 Positioning Tangan
1. User meletakkan kedua tangan di atas permukaan datar
2. Pastikan semua 10 jari terlihat dalam frame kamera
3. Jari-jari terbuka dan tidak saling tumpang tindih
4. Posisi kamera dari atas (top-down view)

### 2.3 Capture Image
1. User klik tombol "Ambil Foto"
2. Sistem menangkap frame video sebagai image
3. Preview hasil capture ditampilkan
4. User dapat melihat hasil sebelum submit

### 2.4 Processing
1. User klik tombol "Submit Enrollment"
2. Image dikirim ke backend Node.js
3. Node.js meneruskan ke Python service
4. Python melakukan:
   - Deteksi region sidik jari
   - Ekstraksi kualitas per jari
   - Validasi jumlah jari (harus 10)

### 2.5 Hasil
1. Sistem menampilkan hasil analisis
2. Setiap jari ditampilkan dengan:
   - Nomor jari (1-10)
   - Ukuran region
   - Skor kualitas (0-100%)
   - Indikator visual kualitas
3. Status keseluruhan: Success atau Warning

## 3. Troubleshooting

### Jika kurang dari 10 jari terdeteksi:
- Periksa pencahayaan, tambahkan jika kurang
- Pastikan semua jari terlihat jelas
- Gunakan latar belakang yang lebih kontras
- Hindari bayangan pada area jari

### Jika kualitas rendah:
- Bersihkan lensa kamera
- Dekatkan kamera ke objek
- Pastikan fokus kamera baik
- Hindari gerakan saat capture

## 4. Validasi
- Minimal 10 jari harus terdeteksi untuk enrollment lengkap
- Skor kualitas minimal 40% untuk setiap jari
- Jika tidak memenuhi, user diminta mengulang capture
