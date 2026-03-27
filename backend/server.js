const express = require('express');
const multer = require('multer');
const cors = require('cors');
const axios = require('axios');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const PYTHON_SERVICE_URL = 'http://localhost:5001';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// Configure multer untuk upload foto
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'fingerprint-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Endpoint untuk proses enrollment sidik jari
app.post('/api/enroll', upload.single('fingerprintImage'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image uploaded' });
    }

    const imagePath = req.file.path;
    
    // Kirim ke Python service untuk processing
    const formData = new FormData();
    formData.append('image', fs.createReadStream(imagePath));
    formData.append('enrollment_id', req.body.enrollmentId || 'default');

    // Call Python biometric service
    const pythonResponse = await axios.post(
      `${PYTHON_SERVICE_URL}/process`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );

    res.json({
      success: true,
      message: 'Enrollment berhasil',
      data: pythonResponse.data,
      imagePath: `/uploads/${req.file.filename}`
    });

  } catch (error) {
    console.error('Error processing fingerprint:', error.message);
    res.status(500).json({ 
      error: 'Processing failed', 
      message: error.message 
    });
  }
});

// Endpoint health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'fingerprint-enrollment' });
});

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
  console.log(`Menunggu Python service di ${PYTHON_SERVICE_URL}`);
});
