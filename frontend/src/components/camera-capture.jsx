'use client';

import { useEffect, useRef, useState } from 'react';
import { Camera, RotateCcw, Square } from 'lucide-react';

export default function CameraCapture({ onCapture, onError }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [active, setActive] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
  }, []);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setActive(false);
  };

  const startCamera = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      onError?.('Live camera is not supported in this browser. Use the upload option below.');
      return;
    }
    setBusy(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 960 },
        },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setActive(true);
    } catch (error) {
      onError?.(
        error?.name === 'NotAllowedError'
          ? 'Camera permission was denied. Allow camera access or use the upload option.'
          : 'We could not open the camera. Use the upload option below.'
      );
    } finally {
      setBusy(false);
    }
  };

  const capture = () => {
    const video = videoRef.current;
    if (!video?.videoWidth || !video?.videoHeight) {
      onError?.('The camera preview is not ready yet. Try again in a moment.');
      return;
    }
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 1280 / Math.max(video.videoWidth, video.videoHeight));
    canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
    canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
    canvas.getContext('2d')?.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
      if (!blob) {
        onError?.('We could not capture that image. Please try again.');
        return;
      }
      onCapture?.(new File([blob], `soil-${Date.now()}.jpg`, { type: 'image/jpeg' }));
      stopCamera();
    }, 'image/jpeg', 0.82);
  };

  return (
    <div className="camera-capture">
      {!active ? (
        <button type="button" className="btn btn-secondary btn-wide" onClick={startCamera} disabled={busy}>
          <Camera size={17} />
          {busy ? 'Opening camera…' : 'Open live camera'}
        </button>
      ) : (
        <>
          <video ref={videoRef} className="camera-preview" playsInline muted aria-label="Live soil camera preview" />
          <div className="camera-actions">
            <button type="button" className="btn btn-primary" onClick={capture}>
              <Camera size={17} /> Capture
            </button>
            <button type="button" className="btn btn-quiet" onClick={stopCamera}>
              <Square size={15} /> Stop
            </button>
          </div>
        </>
      )}
      {active && (
        <p className="camera-help">
          <RotateCcw size={13} /> Keep the soil surface centered and well lit.
        </p>
      )}
    </div>
  );
}