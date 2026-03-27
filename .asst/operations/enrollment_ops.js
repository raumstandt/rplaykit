/**
 * Operations untuk Enrollment System
 * CRUD operations dan business logic
 */

const crypto = require('crypto');

module.exports = {
  /**
   * Generate unique enrollment ID
   * @returns {String} Unique ID
   */
  generateEnrollmentId: () => {
    const timestamp = Date.now().toString(36);
    const random = crypto.randomBytes(8).toString('hex');
    return `enr_${timestamp}_${random}`;
  },

  /**
   * Validate image before processing
   * @param {Object} imageInfo - Image metadata
   * @returns {Object} Validation result
   */
  validateImage: (imageInfo) => {
    const errors = [];
    const warnings = [];

    // Check file size (max 10MB)
    if (imageInfo.size > 10 * 1024 * 1024) {
      errors.push('Image size exceeds 10MB limit');
    }

    // Check format
    const allowedFormats = ['image/jpeg', 'image/png', 'image/jpg'];
    if (!allowedFormats.includes(imageInfo.type)) {
      errors.push(`Invalid format: ${imageInfo.type}. Allowed: JPEG, PNG`);
    }

    // Check dimensions (minimum 640x480)
    if (imageInfo.width < 640 || imageInfo.height < 480) {
      warnings.push('Image resolution is low, may affect detection quality');
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings
    };
  },

  /**
   * Calculate overall quality score from finger scores
   * @param {Array} fingerScores - Array of quality scores
   * @returns {Number} Overall score (0-1)
   */
  calculateOverallQuality: (fingerScores) => {
    if (!fingerScores || fingerScores.length === 0) return 0;
    
    const sum = fingerScores.reduce((acc, score) => acc + (score || 0), 0);
    return parseFloat((sum / fingerScores.length).toFixed(3));
  },

  /**
   * Determine if enrollment passes quality threshold
   * @param {Number} overallScore - Overall quality score
   * @param {Number} threshold - Minimum threshold (default 0.3)
   * @returns {Boolean} Pass/fail
   */
  passesQualityThreshold: (overallScore, threshold = 0.3) => {
    return overallScore >= threshold;
  },

  /**
   * Map finger index to finger name
   * @param {Number} index - Finger index (0-9)
   * @returns {String} Finger name
   */
  getFingerName: (index) => {
    const names = [
      'Jempol Kanan',
      'Telunjuk Kanan',
      'Tengah Kanan',
      'Manis Kanan',
      'Kelingking Kanan',
      'Jempol Kiri',
      'Telunjuk Kiri',
      'Tengah Kiri',
      'Manis Kiri',
      'Kelingking Kiri'
    ];
    return names[index] || `Jari ${index + 1}`;
  },

  /**
   * Format enrollment result for storage
   * @param {Object} rawData - Raw processing result
   * @param {String} userId - User identifier
   * @returns {Object} Formatted enrollment data
   */
  formatForStorage: (rawData, userId) => {
    const enrollmentId = this.generateEnrollmentId();
    const timestamp = new Date().toISOString();

    return {
      enrollmentId,
      userId,
      timestamp,
      status: rawData.success ? 'completed' : 'failed',
      fingersDetected: rawData.fingers?.length || 0,
      overallQuality: rawData.overall_quality || 0,
      fingerDetails: (rawData.fingers || []).map((finger, idx) => ({
        fingerId: idx,
        fingerName: this.getFingerName(idx),
        quality: finger.quality || 0,
        template: finger.template || null,
        minutiaeCount: finger.minutiae?.length || 0,
        boundingBox: finger.bbox || null
      })),
      metadata: {
        imageSize: rawData.image_size,
        processingTime: rawData.processing_time,
        version: '1.0.0'
      }
    };
  },

  /**
   * Create error response
   * @param {String} message - Error message
   * @param {String} code - Error code
   * @param {Object} details - Additional details
   * @returns {Object} Error response object
   */
  createErrorResponse: (message, code, details = {}) => {
    return {
      success: false,
      error: {
        message,
        code,
        details,
        timestamp: new Date().toISOString()
      }
    };
  },

  /**
   * Create success response
   * @param {Object} data - Response data
   * @param {String} message - Success message
   * @returns {Object} Success response object
   */
  createSuccessResponse: (data, message = 'Operation successful') => {
    return {
      success: true,
      message,
      data,
      timestamp: new Date().toISOString()
    };
  },

  /**
   * Retry logic for failed operations
   * @param {Function} operation - Async operation to retry
   * @param {Number} maxRetries - Maximum retry attempts
   * @param {Number} delayMs - Delay between retries
   * @returns {Promise} Result or error
   */
  retryWithBackoff: async (operation, maxRetries = 3, delayMs = 1000) => {
    let lastError;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error;
        console.log(`[OPERATION] Attempt ${attempt} failed:`, error.message);
        
        if (attempt < maxRetries) {
          await new Promise(resolve => setTimeout(resolve, delayMs * attempt));
        }
      }
    }
    
    throw lastError;
  }
};
