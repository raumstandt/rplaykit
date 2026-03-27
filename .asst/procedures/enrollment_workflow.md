# Prosedur Enrollment Sidik Jari 10 Jari

## Overview
Prosedur enrollment sidik jari untuk semua 10 jari dengan single capture (satu kali pengambilan gambar).

## Prerequisites
- Kamera webcam atau device camera tersedia
- Browser modern dengan dukungan WebRTC
- Python service berjalan di port 5001
- Node.js backend berjalan di port 3001

## Workflow Steps

### 1. Inisialisasi
```
User membuka halaman enrollment
↓
Frontend meminta akses kamera
↓
Kamera aktif menampilkan preview
```

### 2. Capture Gambar
```
User menempatkan kedua tangan di depan kamera
↓
Pastikan semua 10 jari terlihat jelas
↓
Klik tombol "Capture" atau auto-capture setelah posisi stabil
↓
Gambar ditangkap (format: JPG/PNG)
```

### 3. Preprocessing (Frontend)
```
Validasi ukuran dan resolusi gambar
↓
Optional: Resize jika terlalu besar (>2MB)
↓
Konversi ke base64 untuk pengiriman
```

### 4. Processing (Backend + Python)
```
Frontend → POST /api/enroll (Node.js)
↓
Node.js → Forward ke Python Service (port 5001)
↓
Python melakukan:
  - Deteksi kontur tangan
  - Segmentasi 10 jari
  - Quality assessment per jari
  - Ekstraksi fitur (minutiae)
  - Generate template sederhana
↓
Hasil dikembalikan ke Node.js
```

### 5. Validasi Hasil
```
Cek jumlah jari terdeteksi (harus 10)
↓
Cek quality score (minimal 0.3)
↓
Jika gagal → Ulangi capture
Jika sukses → Lanjut ke penyimpanan
```

### 6. Penyimpanan
```
Simpan metadata enrollment:
  - Timestamp
  - User ID
  - Finger templates
  - Quality scores
  - Original image reference
↓
Return success response ke frontend
```

## Quality Requirements

### Minimum Quality Score: 0.3
- **0.0 - 0.3**: Poor (perlu recapture)
- **0.3 - 0.6**: Fair (acceptable untuk dokumen)
- **0.6 - 0.8**: Good
- **0.8 - 1.0**: Excellent

### Posisi Tangan yang Disarankan
```
┌─────────────────────────┐
│  🖐️              🖐️     │
│  Kanan            Kiri   │
│                         │
│  Semua jari terbuka     │
│  Tidak tumpang tindih   │
└─────────────────────────┘
```

## Error Handling

| Error | Cause | Solution |
|-------|-------|----------|
| Less than 10 fingers | Jari tidak semua terlihat | Atur ulang posisi tangan |
| Low quality | Gambar blur/gelap | Perbaiki pencahayaan, hold steady |
| Camera error | No camera access | Check browser permissions |
| Timeout | Processing too long | Retry dengan gambar lebih kecil |

## API Endpoints

### POST /api/enroll
**Request:**
```json
{
  "image": "base64_encoded_image",
  "userId": "user123",
  "metadata": {
    "device": "webcam",
    "timestamp": "2024-01-01T10:00:00Z"
  }
}
```

**Response:**
```json
{
  "success": true,
  "enrollmentId": "enr_123456",
  "fingersDetected": 10,
  "overallQuality": 0.75,
  "fingerDetails": [
    {
      "fingerId": 0,
      "name": "Jempol Kanan",
      "quality": 0.8,
      "template": "..."
    }
    // ... 9 jari lainnya
  ]
}
```

## Catatan
- Prosedur ini dirancang untuk keperluan pelengkap dokumen
- Tidak memerlukan akurasi tinggi seperti sistem keamanan
- Fokus pada kecepatan dan kemudahan penggunaan
