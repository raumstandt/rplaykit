const express = require('express');
const cors = require('cors');
const multer = require('multer');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000';

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Multer setup untuk handle file upload
const storage = multer.memoryStorage();
const upload = multer({ 
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Proxy endpoint ke Python backend
app.post('/api/enroll', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image provided' });
    }

    // Forward ke Python backend
    const formData = new FormData();
    const blob = new Blob([req.file.buffer], { type: req.file.mimetype });
    formData.append('image', blob, req.file.originalname);

    const response = await axios.post(`${BACKEND_URL}/api/enroll`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      },
      timeout: 30000
    });

    res.json(response.data);
  } catch (error) {
    console.error('Enrollment error:', error.message);
    res.status(error.response?.status || 500).json({
      error: error.response?.data?.error || 'Failed to process enrollment'
    });
  }
});

app.post('/api/verify', async (req, res) => {
  try {
    const response = await axios.post(`${BACKEND_URL}/api/verify`, req.body, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 30000
    });

    res.json(response.data);
  } catch (error) {
    console.error('Verification error:', error.message);
    res.status(error.response?.status || 500).json({
      error: error.response?.data?.error || 'Failed to verify fingerprint'
    });
  }
});

app.get('/api/health', async (req, res) => {
  try {
    const response = await axios.get(`${BACKEND_URL}/api/health`);
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ 
      status: 'unhealthy', 
      error: 'Backend service unavailable' 
    });
  }
});

// Serve frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Node.js server running on http://localhost:${PORT}`);
  console.log(`Proxying requests to Python backend at ${BACKEND_URL}`);
});
