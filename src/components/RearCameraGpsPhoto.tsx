import { useEffect, useRef, useState } from 'react';

interface RearCameraGpsPhotoProps {
  label?: string;
  photo?: string;
  geo?: string;
  onChange: (photo?: string, geo?: string) => void;
}

export function RearCameraGpsPhoto({ label, photo, geo, onChange }: RearCameraGpsPhotoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [tempPreview, setTempPreview] = useState<string | undefined>(undefined);

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, []);

  const startRearCamera = async () => {
    onChange(undefined, undefined);
    setTempPreview(undefined);
    setStatusMsg('');

    if (!navigator.mediaDevices?.getUserMedia) {
      setStatusMsg('કેમેરા ચાલુ ન થયો. https લિંક પર ખોલો અને Camera ની પરવાનગી આપો.');
      return;
    }

    try {
      let mediaStream: MediaStream;
      try {
        // Strictly request rear camera first (mobile devices)
        mediaStream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { exact: 'environment' },
            width: { ideal: 1280 },
            height: { ideal: 1280 },
          },
          audio: false,
        });
      } catch {
        // Fallback to ideal environment if device has only one camera (e.g. desktop webcam)
        mediaStream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: 'environment' },
            width: { ideal: 1280 },
            height: { ideal: 1280 },
          },
          audio: false,
        });
      }

      streamRef.current = mediaStream;
      setCameraOpen(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          void videoRef.current.play();
        }
      }, 40);
    } catch {
      stopStream();
      setStatusMsg('કેમેરા ચાલુ ન થયો. https લિંક પર ખોલો અને Camera ની પરવાનગી આપો.');
    }
  };

  const handleCapture = () => {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return;

    const canvas = document.createElement('canvas');
    canvas.width = 700;
    canvas.height = 900;
    const k = Math.max(700 / v.videoWidth, 900 / v.videoHeight);
    const w = v.videoWidth * k;
    const h = v.videoHeight * k;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(v, (700 - w) / 2, (900 - h) / 2, w, h);

    const shot = canvas.toDataURL('image/jpeg', 0.9);
    const taken = new Date();
    stopStream();
    setTempPreview(shot);
    setStatusMsg('GPS લોકેશન મેળવાય છે...');

    if (!navigator.geolocation) {
      setTempPreview(undefined);
      onChange(undefined, undefined);
      setStatusMsg('લોકેશન મળ્યું નહીં. Location ચાલુ કરી ફરી ફોટો લો.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (p) => {
        const geoHtml = `Lat ${p.coords.latitude.toFixed(6)}, Long ${p.coords.longitude.toFixed(6)}<br>${taken.toLocaleString('en-IN')} (±${Math.round(p.coords.accuracy)}m)`;
        setTempPreview(undefined);
        setStatusMsg('');
        onChange(shot, geoHtml);
      },
      () => {
        setTempPreview(undefined);
        onChange(undefined, undefined);
        setStatusMsg('લોકેશન મળ્યું નહીં. Location ચાલુ કરી ફરી ફોટો લો.');
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }
    );
  };

  const displaySrc = tempPreview || photo;

  return (
    <div className="flex flex-col gap-2 pt-1">
      <span className="text-[13px] leading-[18px] font-semibold text-light-on-surface">
        {label || 'પાસપોર્ટ સાઈઝ ફોટો (ચહેરો વચ્ચે રાખો — પાછળનો કેમેરો)'}
      </span>

      {cameraOpen && (
        <div className="flex flex-col gap-2">
          <video
            ref={videoRef}
            playsInline
            muted
            className="w-[210px] aspect-[7/9] object-cover bg-black rounded-[12px] border border-light-outline-variant"
          />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCapture}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-primary text-light-on-primary text-[14px] font-semibold"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                camera
              </span>
              <span>ફોટો ક્લિક કરો</span>
            </button>
            <button
              type="button"
              onClick={stopStream}
              className="min-h-[44px] px-4 py-2 rounded-full bg-light-surface-container-high text-light-on-surface text-[13px] font-semibold"
            >
              બંધ કરો
            </button>
          </div>
        </div>
      )}

      {displaySrc && !cameraOpen && (
        <div className="flex items-start gap-3">
          <img
            src={displaySrc}
            alt="પાસપોર્ટ ફોટો"
            className="w-[105px] aspect-[7/9] object-cover rounded-[10px] border border-light-outline-variant shrink-0"
          />
          {geo && (
            <div
              className="text-[12px] leading-[18px] text-success font-medium tabular-nums"
              dangerouslySetInnerHTML={{ __html: geo }}
            />
          )}
        </div>
      )}

      {statusMsg && (
        <div className="text-[12px] leading-[18px] text-success font-medium">{statusMsg}</div>
      )}

      {!cameraOpen && (
        <div>
          <button
            type="button"
            onClick={startRearCamera}
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-full bg-light-secondary-container text-light-on-secondary-container text-[13px] font-semibold hover:bg-light-secondary hover:text-light-on-secondary transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              photo_camera
            </span>
            <span>{photo ? 'ફરી ફોટો લો (પાછળનો કેમેરો)' : '📷 કેમેરા ચાલુ કરો'}</span>
          </button>
        </div>
      )}
    </div>
  );
}
