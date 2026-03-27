# .asst - Agent System Structure & Tools

Direktori ini berisi konfigurasi dan komponen untuk sistem enrollment sidik jari berbasis web.

## Struktur Direktori

- **agent/**: Konfigurasi agent AI untuk pemrosesan biometrik
- **skill/**: Modul kemampuan khusus (fingerprint detection, quality check)
- **hooks/**: Event hooks untuk lifecycle aplikasi
- **operations/**: Operasi dasar sistem
- **procedures/**: Prosedur bisnis (enrollment workflow)
- **routing/**: Konfigurasi routing API dan frontend
- **blueprint/**: Blueprint arsitektur sistem

## Arsitektur Sistem

### Tech Stack
- **Frontend**: React + Node.js (Express)
  - Camera capture untuk 10 jari sekaligus
  - Image preprocessing di browser
  - Real-time preview
  
- **Backend API**: Node.js (Express)
  - REST API endpoints
  - File upload handling
  - Request routing ke Python service
  
- **Biometric Processing**: Python
  - OpenCV untuk image processing
  - Deteksi dan ekstraksi sidik jari
  - Quality assessment
  - Template generation (basic)

### Workflow Enrollment
1. User membuka aplikasi web
2. Kamera diaktifkan untuk capture semua jari sekaligus
3. Foto diambil (single capture)
4. Image dikirim ke backend Node.js
5. Node.js meneruskan ke Python service untuk processing
6. Python melakukan deteksi dan ekstraksi fitur
7. Hasil dikembalikan ke frontend
8. Data disimpan sebagai pelengkap dokumen

### Komunikasi Antar Service
```
Frontend (React) 
    ↓ HTTP POST /api/enroll
Backend (Node.js Express)
    ↓ HTTP POST /process (internal)
Python Biometric Service (Flask)
    ↑ JSON Response
Backend (Node.js)
    ↑ JSON Response
Frontend (React)
```

## Setup Development

1. Install dependencies:
   ```bash
   npm install
   cd backend && pip install -r requirements.txt
   ```

2. Jalankan services:
   ```bash
   # Terminal 1: Python Biometric Service
   cd backend/python_service && python app/main.py
   
   # Terminal 2: Node.js Backend
   cd backend && node server.js
   
   # Terminal 3: Frontend
   cd frontend && npm run dev
   ```

3. Akses aplikasi di `http://localhost:3000`

## Catatan Penting

- Sistem ini dirancang untuk enrollment cepat dengan single capture
- Akurasi disesuaikan untuk kebutuhan pelengkap dokumen (bukan sistem keamanan tinggi)
- Semua 10 jari dideteksi dari satu foto tangan
