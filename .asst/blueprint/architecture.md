# Blueprint Arsitektur Sistem Enrollment Sidik Jari

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      USER BROWSER                            │
│  ┌───────────────────────────────────────────────────────┐  │
│  │              React Frontend (Port 3000)                │  │
│  │  - Camera Capture Component                            │  │
│  │  - Image Preview                                       │  │
│  │  - Quality Feedback                                    │  │
│  │  - Form Integration                                    │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                           │
                           │ HTTP/REST
                           ▼
┌─────────────────────────────────────────────────────────────┐
│              Node.js Backend (Port 3001)                     │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  Express Server                                        │  │
│  │  - API Routes (/api/enroll, /api/status)              │  │
│  │  - File Upload Handler (Multer)                        │  │
│  │  - Request Validation                                  │  │
│  │  - Response Formatting                                 │  │
│  └───────────────────────────────────────────────────────┘  │
│                           │                                   │
│                           │ Internal HTTP                     │
│                           ▼                                   │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  Python Service Client                                 │  │
│  │  - Forward to Python (port 5001)                       │  │
│  │  - Handle timeouts                                     │  │
│  │  - Error handling                                      │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                           │
                           │ HTTP/JSON
                           ▼
┌─────────────────────────────────────────────────────────────┐
│           Python Biometric Service (Port 5001)               │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  Flask Application                                     │  │
│  │  - Endpoint: POST /process                             │  │
│  │  - Endpoint: GET /health                               │  │
│  └───────────────────────────────────────────────────────┘  │
│                           │                                   │
│                           ▼                                   │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  OpenCV Processing Pipeline                            │  │
│  │  1. Image preprocessing (grayscale, enhance)           │  │
│  │  2. Hand detection & contour finding                   │  │
│  │  3. Finger segmentation (10 fingers)                   │  │
│  │  4. Quality assessment per finger                      │  │
│  │  5. Feature extraction (minutiae - basic)              │  │
│  │  6. Template generation                                │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

## Technology Stack Rationale

### React (Frontend)
**Kekuatan:**
- Component-based architecture untuk UI yang modular
- Real-time camera access via WebRTC
- State management untuk handling capture workflow
- Modern hooks untuk lifecycle management
- Easy integration dengan form dokumen existing

**Use Cases:**
- Camera capture dengan preview live
- User feedback (quality indicators)
- Form validation dan submission
- Responsive UI untuk berbagai device

### Node.js + Express (Backend API)
**Kekuatan:**
- High performance I/O untuk file uploads
- Middleware ecosystem (Multer, CORS, validation)
- Easy integration dengan frontend React
- Async handling untuk concurrent requests
- JSON-native untuk API communication

**Use Cases:**
- REST API endpoints
- File upload handling
- Request routing ke Python service
- Authentication/Authorization (jika diperlukan)
- Logging dan monitoring

### Python + Flask + OpenCV (Biometric Processing)
**Kekuatan:**
- OpenCV library mature untuk computer vision
- Extensive image processing capabilities
- Easy prototyping untuk algoritma biometrik
- Rich ecosystem untuk scientific computing
- Good performance untuk image operations

**Use Cases:**
- Image preprocessing
- Finger detection dan segmentation
- Quality assessment
- Feature extraction
- Template generation

## Data Flow

### Enrollment Process

1. **Capture Phase** (React)
   ```
   User → Click "Start Camera"
   → WebRTC activates camera
   → Live preview displayed
   → User positions hands
   → Click "Capture" or auto-capture
   → Image captured as Blob
   → Convert to base64/File
   ```

2. **Upload Phase** (React → Node.js)
   ```
   FormData with image file
   → POST /api/enroll
   → Multer middleware saves temp file
   → Validate image (size, format)
   → Prepare request for Python
   ```

3. **Processing Phase** (Node.js → Python)
   ```
   HTTP POST to localhost:5001/process
   → Python receives base64 image
   → Decode to numpy array
   → OpenCV processing pipeline
   → Extract 10 fingerprints
   → Generate templates
   → Return JSON result
   ```

4. **Response Phase** (Python → Node.js → React)
   ```
   Python returns:
   {
     success: true,
     fingers: [...],
     quality: {...},
     templates: [...]
   }
   → Node.js formats response
   → React displays results
   → Save to database/storage
   ```

## Directory Structure (.asst)

```
.asst/
├── agent/
│   └── fingerprint_agent.json      # Agent configuration
├── skill/
│   └── fingerprint_detection.js    # Detection logic
├── hooks/
│   └── lifecycle_hooks.js          # Event handlers
├── operations/
│   └── enrollment_ops.js           # CRUD operations
├── procedures/
│   └── enrollment_workflow.md      # Step-by-step guide
├── routing/
│   └── api_routes.json             # API route config
├── blueprint/
│   └── architecture.md             # This file
└── README.md                       # Overview
```

## Scalability Considerations

### Current Design (Development)
- Single instance of each service
- Local communication (localhost)
- Synchronous processing
- In-memory storage (temporary)

### Future Enhancements (Production)
- Load balancer untuk multiple Python workers
- Message queue (Redis/RabbitMQ) untuk async processing
- Database untuk persistent storage
- Caching layer untuk frequent operations
- Container orchestration (Docker/Kubernetes)

## Security Notes

### Current (Basic Implementation)
- Local network only
- No authentication
- Temporary file storage

### Recommended for Production
- HTTPS/TLS encryption
- API authentication (JWT/OAuth)
- Input sanitization
- Rate limiting
- Secure file storage
- Audit logging

## Performance Targets

| Metric | Target | Notes |
|--------|--------|-------|
| Capture to Result | < 5 seconds | End-to-end latency |
| Python Processing | < 3 seconds | Image analysis |
| Concurrent Users | 10-50 | Development setup |
| Image Size | < 2MB | Optimized upload |
| Accuracy | > 90% | Finger detection rate |

## Monitoring & Logging

### Key Metrics to Track
- Number of enrollments per day
- Average processing time
- Success/failure rates
- Quality score distribution
- Error types and frequency

### Log Points
- API requests (endpoint, timestamp, status)
- Image uploads (size, format)
- Processing steps (start, end, errors)
- Quality assessments
- Storage operations
