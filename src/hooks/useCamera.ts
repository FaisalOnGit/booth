import { useCallback, useEffect, useRef, useState } from 'react';
import type { CameraFacingMode } from '../types/booth';

export type CameraErrorType = 'denied' | 'unavailable' | 'unsupported' | null;

export function useCamera(facingMode: CameraFacingMode) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<CameraErrorType>(null);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  const startCamera = useCallback(async () => {
    setIsLoading(true);
    setIsReady(false);
    setError(null);

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function'
    ) {
      setError('unsupported');
      setIsLoading(false);
      return;
    }

    stopStream();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: { ideal: facingMode },
          width: { ideal: 1280 },
          height: { ideal: 960 },
        },
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {
          // Autoplay handled on loadedmetadata
        });
      }
      setIsReady(true);
      setIsLoading(false);
    } catch (err) {
      setIsLoading(false);
      setIsReady(false);
      if (err instanceof DOMException) {
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          setError('denied');
          return;
        }
        if (
          err.name === 'NotFoundError' ||
          err.name === 'DevicesNotFoundError' ||
          err.name === 'OverconstrainedError'
        ) {
          setError('unavailable');
          return;
        }
      }
      setError('unavailable');
    }
  }, [facingMode, stopStream]);

  useEffect(() => {
    startCamera();
    return () => {
      stopStream();
    };
  }, [startCamera, stopStream]);

  return {
    videoRef,
    isReady,
    isLoading,
    error,
    retryCamera: startCamera,
    stopStream,
  };
}
