import React, { useState, useEffect, useCallback, useRef } from "react";
import { getVideoUrl } from "../config/api";
import "./VideoPopup.css";

const VideoPopup = ({ isOpen, onClose, scanData }) => {
  const [isVideoLoaded, setIsVideoLoaded] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [useIframe, setUseIframe] = useState(false);
  const [showPlayButton, setShowPlayButton] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const videoRef = useRef(null);
  const MAX_RETRIES = 3;

  const getVideoUrlFromData = useCallback(() => {
    if (!scanData) return null;

    // Check for video_urls array first (new backend response format)
    const videoUrls = scanData?.data?.video_urls || scanData?.video_urls;
    if (videoUrls && Array.isArray(videoUrls) && videoUrls.length > 0) {
      return getVideoUrl(videoUrls[0]);
    }

    // Fallback to old format for backward compatibility
    const backendVideoUrl = scanData?.data?.video_url || scanData?.video_url;
    const backendVideoId = scanData?.data?.video_id || scanData?.video_id;

    if (backendVideoUrl) {
      return getVideoUrl(backendVideoUrl);
    } else if (backendVideoId) {
      return getVideoUrl(backendVideoId);
    }

    return null;
  }, [scanData]);

  useEffect(() => {
    if (isOpen) {
      setIsVideoLoaded(false);
      setVideoError(false);
      setUseIframe(false);
      setShowPlayButton(true);
      setIsPlaying(false);
      setRetryCount(0);
    }
  }, [isOpen]);

  if (!isOpen || !scanData) return null;

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleVideoLoaded = () => {
    setIsVideoLoaded(true);
    setShowPlayButton(false);
    setIsPlaying(true);

    // Automatically play the video when it loads
    if (videoRef.current) {
      videoRef.current.play().catch(() => {
        // If autoplay fails, show the play button
        setShowPlayButton(true);
        setIsPlaying(false);
      });
    }
  };

  const handleVideoError = () => {
    if (retryCount < MAX_RETRIES) {
      // Retry loading the video
      setRetryCount(retryCount + 1);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.load();
        }
      }, 1000 * (retryCount + 1)); // Exponential backoff
    } else {
      // After max retries, try iframe fallback
      setVideoError(true);
      setUseIframe(true);
    }
  };

  const handlePlayButtonClick = () => {
    setShowPlayButton(false);
    setIsPlaying(true);

    // Find and play the video element
    if (videoRef.current && videoRef.current.play) {
      videoRef.current.play();
    }
  };

  return (
    <div className="video-popup-overlay" onClick={handleBackdropClick}>
      <div className="video-popup-content video-popup-no-header">
        <div className="video-container">
          {getVideoUrlFromData() ? (
            <>
              {showPlayButton && !isPlaying && (
                <div
                  className="play-button-overlay"
                  onClick={handlePlayButtonClick}
                ></div>
              )}

              {!isVideoLoaded && !videoError && !useIframe && (
                <div className="video-loading">
                  <div className="loading-spinner"></div>
                  <p>Loading video...</p>
                </div>
              )}

              {!useIframe ? (
                <video
                  ref={videoRef}
                  controls={!showPlayButton}
                  muted
                  autoPlay
                  playsInline
                  preload="metadata"
                  className="video-player"
                  poster=""
                  onLoadedData={handleVideoLoaded}
                  onError={handleVideoError}
                  onPlay={() => {
                    setShowPlayButton(false);
                    setIsPlaying(true);
                  }}
                  style={{ display: isVideoLoaded ? "block" : "none" }}
                  crossOrigin="anonymous"
                  webkit-playsinline="true"
                >
                  <source src={getVideoUrlFromData()} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
              ) : (
                <iframe
                  src={getVideoUrlFromData()}
                  title="Video Player"
                  frameBorder="0"
                  allow="autoplay; fullscreen"
                  allowFullScreen
                  className="video-player"
                  style={{ width: "100%", height: "100%" }}
                  onLoad={() => {
                    setIsVideoLoaded(true);
                  }}
                />
              )}

              {videoError && !useIframe && (
                <div className="video-error">
                  <p>Failed to load video. Trying alternative method...</p>
                </div>
              )}
            </>
          ) : (
            <div className="no-video">
              <p>No video available for this item</p>
            </div>
          )}
          <button
            className="close-btn close-btn-bottom"
            onClick={onClose}
            aria-label="Close"
          ></button>
        </div>
      </div>
    </div>
  );
};

export default VideoPopup;
