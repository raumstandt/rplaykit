/**
 * Lifecycle Hooks untuk Enrollment System
 * Event handlers untuk berbagai tahap dalam workflow enrollment
 */

module.exports = {
  /**
   * Hook: Sebelum camera diaktifkan
   * @param {Object} context - User session info
   */
  beforeCameraStart: async (context) => {
    console.log('[HOOK] Before camera start', context);
    // Check permissions
    // Log attempt
    return true;
  },

  /**
   * Hook: Setelah camera aktif
   * @param {MediaStream} stream - Camera stream
   */
  afterCameraStart: async (stream) => {
    console.log('[HOOK] Camera started successfully');
    // Initialize video preview
    // Start quality monitoring
    return stream;
  },

  /**
   * Hook: Sebelum capture gambar
   * @param {Object} context - Current state
   */
  beforeCapture: async (context) => {
    console.log('[HOOK] Before capture', context);
    // Validate camera ready
    // Check lighting conditions (if possible)
    // Warn user if not ready
    return true;
  },

  /**
   * Hook: Setelah capture gambar
   * @param {Blob} imageBlob - Captured image
   */
  afterCapture: async (imageBlob) => {
    console.log('[HOOK] After capture, size:', imageBlob.size);
    // Validate image
    // Generate thumbnail
    // Store temporarily
    return imageBlob;
  },

  /**
   * Hook: Sebelum upload ke server
   * @param {FormData} formData - Upload data
   */
  beforeUpload: async (formData) => {
    console.log('[HOOK] Before upload');
    // Add metadata
    // Compress if needed
    // Validate size
    return formData;
  },

  /**
   * Hook: Setelah upload berhasil
   * @param {Object} response - Server response
   */
  afterUpload: async (response) => {
    console.log('[HOOK] Upload successful', response);
    // Log success
    // Update UI
    // Clear temporary storage
    return response;
  },

  /**
   * Hook: Ketika processing dimulai (Python service)
   * @param {String} requestId - Unique request ID
   */
  onProcessingStart: async (requestId) => {
    console.log('[HOOK] Processing started', requestId);
    // Show loading indicator
    // Start timeout monitor
    return requestId;
  },

  /**
   * Hook: Ketika processing selesai
   * @param {Object} result - Processing result
   */
  onProcessingComplete: async (result) => {
    console.log('[HOOK] Processing complete', result);
    // Hide loading indicator
    // Display results
    // Validate finger count
    return result;
  },

  /**
   * Hook: Ketika terjadi error
   * @param {Error} error - Error object
   * @param {String} stage - Where error occurred
   */
  onError: async (error, stage) => {
    console.error('[HOOK] Error at stage:', stage, error);
    // Log error details
    // Show user-friendly message
    // Cleanup resources
    // Retry logic if applicable
    return { handled: true, error };
  },

  /**
   * Hook: Sebelum menyimpan enrollment
   * @param {Object} enrollmentData - Data to save
   */
  beforeSave: async (enrollmentData) => {
    console.log('[HOOK] Before save', enrollmentData);
    // Final validation
    // Add timestamps
    // Generate IDs
    return enrollmentData;
  },

  /**
   * Hook: Setelah menyimpan enrollment
   * @param {Object} savedData - Saved data with ID
   */
  afterSave: async (savedData) => {
    console.log('[HOOK] Save complete', savedData);
    // Send confirmation
    // Update analytics
    // Clear form
    return savedData;
  },

  /**
   * Hook: Ketika user cancel process
   * @param {String} stage - Current stage
   */
  onCancel: async (stage) => {
    console.log('[HOOK] Cancelled at stage:', stage);
    // Stop camera
    // Clear temp files
    // Reset state
    // Log cancellation
    return true;
  }
};
