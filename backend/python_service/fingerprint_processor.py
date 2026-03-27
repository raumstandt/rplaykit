from flask import Flask, request, jsonify
from flask_cors import CORS
import cv2
import numpy as np
import base64
import io
from PIL import Image

app = Flask(__name__)
CORS(app)

def detect_finger_regions(image):
    """
    Deteksi region sidik jari dari gambar yang berisi 10 jari
    Ini adalah implementasi basic untuk demo - dalam production 
    perlu algoritma yang lebih sophisticated
    """
    # Convert ke grayscale
    gray = cv2.cvtColor(image, cv2.COLOR_RGB2GRAY)
    
    # Simple thresholding untuk deteksi area gelap (sidik jari)
    _, thresh = cv2.threshold(gray, 100, 255, cv2.THRESH_BINARY_INV)
    
    # Cari contours
    contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    
    finger_regions = []
    for contour in contours:
        area = cv2.contourArea(contour)
        if area > 1000:  # Filter noise
            x, y, w, h = cv2.boundingRect(contour)
            finger_regions.append({
                'x': x,
                'y': y,
                'width': w,
                'height': h,
                'area': area
            })
    
    # Sort berdasarkan posisi (kiri ke kanan, atas ke bawah)
    finger_regions.sort(key=lambda r: (r['y'] // 50 * 50, r['x']))
    
    return finger_regions[:10]  # Ambil maksimal 10 region

def extract_fingerprint_quality(image, region):
    """
    Extract kualitas sidik jari dari region
    """
    x, y, w, h = region['x'], region['y'], region['width'], region['height']
    roi = image[y:y+h, x:x+w]
    
    # Hitung kontras sebagai proxy kualitas
    contrast = np.std(roi)
    
    return {
        'quality_score': min(100, contrast * 2),
        'contrast': contrast,
        'size': f"{w}x{h}"
    }

@app.route('/process', methods=['POST'])
def process_fingerprint():
    try:
        if 'image' not in request.files:
            return jsonify({'error': 'No image provided'}), 400
        
        image_file = request.files['image']
        enrollment_id = request.form.get('enrollment_id', 'default')
        
        # Baca image
        image = Image.open(image_file.stream)
        image_np = np.array(image)
        
        # Deteksi region sidik jari
        finger_regions = detect_finger_regions(image_np)
        
        if len(finger_regions) < 10:
            return jsonify({
                'warning': f'Hanya terdeteksi {len(finger_regions)} jari dari 10 jari yang diharapkan',
                'detected_count': len(finger_regions)
            }), 200
        
        # Extract informasi untuk setiap jari
        fingerprints = []
        for i, region in enumerate(finger_regions):
            quality_info = extract_fingerprint_quality(image_np, region)
            fingerprints.append({
                'finger_index': i + 1,
                'position': region,
                'quality': quality_info
            })
        
        result = {
            'enrollment_id': enrollment_id,
            'total_fingers_detected': len(finger_regions),
            'fingerprints': fingerprints,
            'status': 'success' if len(finger_regions) >= 10 else 'partial'
        }
        
        return jsonify(result)
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'service': 'python-biometric-processor'})

if __name__ == '__main__':
    print("Python Biometric Service berjalan di port 5001")
    app.run(host='0.0.0.0', port=5001, debug=False)
