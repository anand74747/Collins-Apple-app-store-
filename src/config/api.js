/**
 * API Configuration
 * Centralized configuration for all API endpoints
 */

// Base URL for the API (without /api/v1)
const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://3.110.248.22";

// API version prefix
const API_VERSION = "/api/v1";

// Full API base URL
const API_BASE_URL = `${BASE_URL}${API_VERSION}`;

// API Token
const API_TOKEN = import.meta.env.VITE_API_TOKEN || "";

/**
 * API Endpoints Configuration
 */
const API_ENDPOINTS = {
  // Image processing endpoint
  IMAGE_SCAN: `${API_BASE_URL}/image-processor/scan-image`,

  // Video endpoint
  VIDEOS: `${API_BASE_URL}/public/videos/`,

  // Public resources endpoint
  PUBLIC_RESOURCES: `${API_BASE_URL}/public/`,
};

/**
 * Get the full video URL
 * @param {string} videoPath - The video file path or ID
 * @returns {string} Full video URL
 */
export const getVideoUrl = (videoPath) => {
  if (!videoPath) return null;

  // If already a complete URL, return as is
  if (videoPath.startsWith("http://") || videoPath.startsWith("https://")) {
    return videoPath;
  }

  // If path includes 'public/', construct URL from base
  if (videoPath.includes("public/")) {
    return `${BASE_URL}${API_VERSION}/${videoPath}`;
  }

  // If it's just a filename or ID, append to videos endpoint
  if (!videoPath.includes("/")) {
    return `${API_ENDPOINTS.VIDEOS}${videoPath}${
      videoPath.endsWith(".mp4") ? "" : ".mp4"
    }`;
  }

  // Default: treat as relative path from API base
  return `${API_BASE_URL}/${videoPath}`;
};

/**
 * Get the full image URL
 * @param {string} imagePath - The image file path
 * @returns {string} Full image URL
 */
export const getImageUrl = (imagePath) => {
  if (!imagePath) return null;

  // If already a complete URL, return as is
  if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) {
    return imagePath;
  }

  // If path includes 'public/', construct URL from base
  if (imagePath.includes("public/")) {
    return `${BASE_URL}${API_VERSION}/${imagePath}`;
  }

  // Default: treat as relative path from API base
  return `${API_BASE_URL}/${imagePath}`;
};

/**
 * Get authorization headers
 * @returns {object} Headers object with authorization
 */
export const getAuthHeaders = () => ({
  Authorization: `Bearer ${API_TOKEN}`,
  accept: "application/json",
});

// Export configuration
export default {
  BASE_URL,
  API_VERSION,
  API_BASE_URL,
  API_TOKEN,
  ENDPOINTS: API_ENDPOINTS,
  getVideoUrl,
  getImageUrl,
  getAuthHeaders,
};
