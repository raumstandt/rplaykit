/**
 * Skill: Fingerprint Detection
 * Mendeteksi dan mengekstrak sidik jari dari gambar tangan
 */

module.exports = {
  name: 'fingerprint_detection',
  version: '1.0.0',
  
  capabilities: {
    detectFingers: true,
    assessQuality: true,
    extractMinutiae: true,
    generateTemplate: true
  },

  config: {
    minFingerArea: 1000,
    maxFingerArea: 50000,
    qualityThreshold: 0.3,
    expectedFingers: 10
  },

  /**
   * Deteksi semua jari dari gambar tangan
   * @param {Buffer} imageData - Buffer gambar input
   * @returns {Promise<Object>} Hasil deteksi
   */
  async detectAllFingers(imageData) {
    // Delegasi ke Python service untuk processing OpenCV
    const response = await fetch('http://localhost:5001/process', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'detect_fingers',
        image: imageData.toString('base64'),
        options: this.config
      })
    });
    
    return await response.json();
  },

  /**
   * Assess kualitas gambar untuk enrollment
   * @param {Object} detectionResult - Hasil deteksi jari
   * @returns {Object} Skor kualitas per jari
   */
  assessQuality(detectionResult) {
    const qualityScores = {};
    
    if (detectionResult.fingers && detectionResult.fingers.length > 0) {
      detectionResult.fingers.forEach((finger, index) => {
        qualityScores[`finger_${index}`] = {
          score: finger.quality || 0,
          area: finger.area || 0,
          clarity: finger.clarity || 0,
          position: finger.position
        };
      });
    }
    
    return {
      overall: detectionResult.overall_quality || 0,
      fingers: qualityScores,
      passed: (detectionResult.overall_quality || 0) >= this.config.qualityThreshold
    };
  },

  /**
   * Generate template sederhana untuk setiap jari
   * @param {Object} detectionResult - Hasil deteksi
   * @returns {Array} Template fingerprints
   */
  generateTemplates(detectionResult) {
    const templates = [];
    
    if (detectionResult.fingers) {
      detectionResult.fingers.forEach((finger, idx) => {
        templates.push({
          finger_id: idx,
          finger_name: this.getFingerName(idx),
          template: finger.template || null,
          minutiae_count: finger.minutiae?.length || 0,
          quality: finger.quality || 0
        });
      });
    }
    
    return templates;
  },

  getFingerName(index) {
    const names = [
      'Jempol Kanan', 'Telunjuk Kanan', 'Tengah Kanan', 'Manis Kanan', 'Kelingking Kanan',
      'Jempol Kiri', 'Telunjuk Kiri', 'Tengah Kiri', 'Manis Kiri', 'Kelingking Kiri'
    ];
    return names[index] || `Jari ${index + 1}`;
  }
};
