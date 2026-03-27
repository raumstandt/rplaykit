# 🖐️ Aplikasi Web Enrollment Sidik Jari 10 Jari

Aplikasi web untuk enrollment sidik jari semua 10 jari dengan **single capture** menggunakan kolaborasi Node.js (frontend server) dan Python (biometric processing).

## 🏗️ Arsitektur

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│   Browser       │────▶│   Node.js        │────▶│   Python Flask  │
│   (React/HTML)  │     │   (Express)      │     │   (OpenCV)      │
│                 │◀────│   (Proxy/API)    │◀────│   (Biometrics)  │
└─────────────────┘     └──────────────────┘     └─────────────────┘
```

### Keunggulan Kolaborasi:
- **Node.js**: Handle HTTP server, static files, session management, API proxy
- **Python**: Computer vision (OpenCV), image processing, feature extraction, biometric algorithms

## 📁 Struktur Project

```
/workspace
├── .asst/                    # Agent configuration & workflows
│   ├── agent/
│   ├── skills/
│   ├── hooks/
│   ├── operations/
│   ├── procedures/
│   ├── routing/
│   └── blueprints/
├── backend/                  # Python Flask Backend
│   ├── app/
│   │   └── main.py          # Biometric processing API
│   └── requirements.txt     # Python dependencies
├── frontend/                 # Node.js Frontend Server
│   ├── public/
│   │   └── index.html       # Web UI dengan camera capture
│   ├── src/
│   ├── server.js            # Express server & API proxy
│   └── package.json         # Node dependencies
└── README.md
```

## 🚀 Cara Menjalankan

### 1. Install Dependencies

**Backend (Python):**
```bash
cd /workspace/backend
pip install -r requirements.txt
```

**Frontend (Node.js):**
```bash
cd /workspace/frontend
npm install
```

### 2. Jalankan Aplikasi

**Terminal 1 - Python Backend:**
```bash
cd /workspace/backend
python app/main.py
```
Backend akan berjalan di `http://localhost:5000`

**Terminal 2 - Node.js Frontend:**
```bash
cd /workspace/frontend
npm start
```
Frontend akan berjalan di `http://localhost:3000`

### 3. Akses Aplikasi
Buka browser dan akses: `http://localhost:3000`

## 🎯 Fitur Utama

### ✅ Single Capture 10 Jari
- Capture semua jari sekaligus dalam satu foto
- Tidak perlu capture satu per satu
- Otomatis segmentasi dan deteksi 10 jari

### ✅ Biometric Processing (Python)
- **Image Preprocessing**: CLAHE enhancement, Gaussian blur
- **Segmentation**: Contour detection untuk isolasi setiap jari
- **Feature Extraction**: Local Binary Pattern (LBP) histogram
- **Matching**: Cosine similarity untuk verifikasi

### ✅ Modern Web Interface
- Real-time camera preview
- Auto camera access on load
- Visual feedback untuk setiap jari
- Responsive design

### ✅ API Endpoints

#### Backend (Python - Port 5000)
- `POST /api/enroll` - Enrollment sidik jari dari image
- `POST /api/verify` - Verifikasi sidik jari
- `GET /api/health` - Health check

#### Frontend (Node.js - Port 3000)
- `POST /api/enroll` - Proxy ke Python backend
- `POST /api/verify` - Proxy ke Python backend
- `GET /api/health` - Health check dengan fallback
- `GET /` - Serve web interface

## 🔧 Teknologi yang Digunakan

### Backend (Python)
- **Flask**: Web framework
- **OpenCV**: Image processing & computer vision
- **scikit-image**: Local Binary Pattern features
- **NumPy**: Array operations
- **Pillow**: Image handling
- **scikit-learn**: Cosine similarity matching

### Frontend (Node.js)
- **Express**: Web server
- **Multer**: File upload handling
- **Axios**: HTTP client untuk proxy
- **CORS**: Cross-origin resource sharing

### Frontend (Browser)
- **HTML5 Canvas**: Image capture
- **MediaDevices API**: Camera access
- **Vanilla JavaScript**: No framework overhead
- **CSS3**: Modern styling dengan gradients

## 📝 Workflow Enrollment

1. User membuka aplikasi di browser
2. Kamera otomatis aktif, menampilkan preview real-time
3. User menempatkan semua 10 jari di depan kamera
4. Klik "Capture & Enroll"
5. Image dikirim ke Node.js server
6. Node.js forward ke Python backend
7. Python melakukan:
   - Segmentasi 10 jari dari image
   - Extract fitur LBP untuk setiap jari
   - Return hasil dengan bounding box & features
8. Hasil ditampilkan di UI dengan detail setiap jari

## ⚙️ Konfigurasi

### Environment Variables (Optional)

**Frontend (.env):**
```env
PORT=3000
BACKEND_URL=http://localhost:5000
```

**Backend:**
```python
# Di app/main.py
app.run(debug=True, port=5000, host='0.0.0.0')
```

## 🎨 Customization

### Threshold Matching
Edit di `/backend/app/main.py`:
```python
threshold = 0.7  # Adjust untuk akurasi (0.5 - 0.9)
```

### Camera Resolution
Edit di `/frontend/public/index.html`:
```javascript
video: { 
    width: { ideal: 1280 },
    height: { ideal: 720 }
}
```

### Minimum Finger Area
Edit di `/backend/app/main.py`:
```python
if area > 1000:  # Adjust threshold untuk deteksi
```

## 🔮 Pengembangan Selanjutnya

Untuk meningkatkan akurasi (saat ini basic untuk pelengkap form):
- [ ] Implementasi minutiae extraction
- [ ] Deep learning CNN untuk feature extraction
- [ ] Quality assessment untuk setiap fingerprint
- [ ] Template storage dengan encryption
- [ ] 1:N identification (bukan hanya 1:1 verification)
- [ ] Liveness detection untuk anti-spoofing

## 📄 License

Project ini dibuat untuk tujuan pembelajaran dan pelengkap form document.

---

**Dibuat dengan ❤️ menggunakan kolaborasi Node.js + Python**
