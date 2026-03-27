from flask import Flask, request, jsonify
from flask_cors import CORS
import cv2
import numpy as np
from PIL import Image
import io
import base64
from skimage.feature import local_binary_pattern
from sklearn.metrics.pairwise import cosine_similarity

app = Flask(__name__)
CORS(app)

def extract_fingerprint_features(image_bytes):
    """Extract features dari gambar sidik jari menggunakan OpenCV dan LBP"""
    # Convert bytes ke image
    image = Image.open(io.BytesIO(image_bytes))
    img_array = np.array(image)
    
    # Convert ke grayscale jika perlu
    if len(img_array.shape) == 3:
        gray = cv2.cvtColor(img_array, cv2.COLOR_RGB2GRAY)
    else:
        gray = img_array
    
    # Preprocessing
    blur = cv2.GaussianBlur(gray, (5, 5), 0)
    clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
    enhanced = clahe.apply(blur)
    
    # Extract Local Binary Pattern features
    radius = 3
    n_points = 8 * radius
    lbp = local_binary_pattern(enhanced, n_points, radius, method='uniform')
    
    # Histogram dari LBP
    hist, _ = np.histogram(lbp.ravel(), bins=np.arange(0, n_points + 3), range=(0, n_points + 2))
    hist = hist.astype("float")
    hist /= (hist.sum() + 1e-7)
    
    return hist

def segment_fingers(image_bytes):
    """Segmentasi 10 jari dari satu gambar"""
    image = Image.open(io.BytesIO(image_bytes))
    img_array = np.array(image)
    
    if len(img_array.shape) == 3:
        gray = cv2.cvtColor(img_array, cv2.COLOR_RGB2GRAY)
    else:
        gray = img_array
    
    # Thresholding untuk deteksi area jari
    _, thresh = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU)
    
    # Morphological operations
    kernel = np.ones((5, 5), np.uint8)
    dilated_thresh = cv2.dilate(thresh, kernel, iterations=2)
    eroded_thresh = cv2.erode(dilated_thresh, kernel, iterations=1)
    
    # Find contours
    contours, _ = cv2.findContours(eroded_thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    
    # Sort contours dari kiri ke kanan
    finger_contours = []
    for contour in contours:
        area = cv2.contourArea(contour)
        if area > 1000:  # Filter noise
            x, y, w, h = cv2.boundingRect(contour)
            finger_contours.append((x, y, w, h, contour))
    
    # Sort berdasarkan posisi x
    finger_contours.sort(key=lambda k: k[0])
    
    return finger_contours[:10]  # Ambil maksimal 10 jari

@app.route('/api/enroll', methods=['POST'])
def enroll():
    """Endpoint untuk enrollment sidik jari"""
    try:
        if 'image' not in request.files:
            return jsonify({'error': 'No image provided'}), 400
        
        file = request.files['image']
        image_bytes = file.read()
        
        # Segmentasi jari
        finger_contours = segment_fingers(image_bytes)
        
        if len(finger_contours) < 10:
            return jsonify({
                'error': f'Only {len(finger_contours)} fingers detected. Please ensure all 10 fingers are visible.',
                'detected_count': len(finger_contours)
            }), 400
        
        # Extract features untuk setiap jari
        fingerprints = []
        image = Image.open(io.BytesIO(image_bytes))
        img_array = np.array(image)
        
        for i, (x, y, w, h, contour) in enumerate(finger_contours):
            # Crop finger region
            finger_roi = img_array[y:y+h, x:x+w]
            
            # Convert ke bytes
            finger_image = Image.fromarray(finger_roi if len(finger_roi.shape) == 2 
                                          else cv2.cvtColor(finger_roi, cv2.COLOR_RGB2BGR))
            buffer = io.BytesIO()
            finger_image.save(buffer, format='PNG')
            finger_bytes = buffer.getvalue()
            
            # Extract features
            features = extract_fingerprint_features(finger_bytes)
            
            fingerprints.append({
                'finger_id': i + 1,
                'features': features.tolist(),
                'bounding_box': {'x': x, 'y': y, 'w': w, 'h': h}
            })
        
        return jsonify({
            'success': True,
            'message': f'Successfully enrolled {len(fingerprints)} fingerprints',
            'fingerprints': fingerprints
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/verify', methods=['POST'])
def verify():
    """Endpoint untuk verifikasi sidik jari"""
    try:
        data = request.json
        if 'image' not in data or 'stored_features' not in data:
            return jsonify({'error': 'Missing image or stored_features'}), 400
        
        # Decode base64 image
        image_data = data['image'].split(',')[1] if ',' in data['image'] else data['image']
        image_bytes = base64.b64decode(image_data)
        
        # Extract features dari image yang di-capture
        captured_features = extract_fingerprint_features(image_bytes)
        
        # Compare dengan stored features
        stored_features = np.array(data['stored_features'])
        similarity = cosine_similarity([captured_features], [stored_features])[0][0]
        
        threshold = 0.7  # Threshold untuk matching
        is_match = similarity > threshold
        
        return jsonify({
            'success': True,
            'is_match': is_match,
            'similarity_score': float(similarity),
            'threshold': threshold
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({'status': 'healthy', 'service': 'fingerprint-enrollment'})

if __name__ == '__main__':
    app.run(debug=False, port=5000, host='0.0.0.0', threaded=True)
