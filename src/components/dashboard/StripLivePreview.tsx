import React, { useEffect, useRef, useState } from 'react';
import { Eye, Image as ImageIcon, LayoutGrid } from 'lucide-react';
import { FramePreview } from '../booth/FramePreview';
import type { FrameTemplate } from '../../types/booth';
import { composePhotoStrip } from '../../utils/canvas';
import { getSamplePhotos } from '../../utils/samplePhotos';

interface StripLivePreviewProps {
  frame: FrameTemplate;
}

export const StripLivePreview: React.FC<StripLivePreviewProps> = ({ frame }) => {
  const [previewMode, setPreviewMode] = useState<'card' | 'strip'>('strip');
  const [showSlotsOverlay, setShowSlotsOverlay] = useState(false);
  const [stripUrl, setStripUrl] = useState<string | null>(null);
  const [rendering, setRendering] = useState(false);
  const [renderError, setRenderError] = useState<string | null>(null);
  const latestUrlRef = useRef<string | null>(null);

  useEffect(() => {
    if (previewMode !== 'strip' || !frame.imageUrl) return;

    let cancelled = false;
    setRendering(true);
    setRenderError(null);

    const timer = window.setTimeout(async () => {
      try {
        const samples = getSamplePhotos(frame.photoCount);
        const { url } = await composePhotoStrip(frame, samples);

        if (cancelled) {
          URL.revokeObjectURL(url);
          return;
        }

        const prevUrl = latestUrlRef.current;
        latestUrlRef.current = url;
        setStripUrl(url);
        setRendering(false);
        if (prevUrl && prevUrl !== url) {
          URL.revokeObjectURL(prevUrl);
        }
      } catch (err) {
        if (!cancelled) {
          setRendering(false);
          setRenderError(
            err instanceof Error ? err.message : 'Gagal render preview strip.'
          );
        }
      }
    }, 120);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [frame, previewMode]);

  useEffect(() => {
    return () => {
      if (latestUrlRef.current) {
        URL.revokeObjectURL(latestUrlRef.current);
        latestUrlRef.current = null;
      }
    };
  }, []);

  return (
    <div className="bg-[#F7F0E8] border-[2.5px] border-[#252936] rounded-2xl p-3 flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="inline-flex bg-[#FBF7F2] border-[2px] border-[#252936] rounded-xl p-0.5">
          <button
            type="button"
            onClick={() => setPreviewMode('strip')}
            className={`px-2.5 py-1 rounded-lg font-mono-meta text-[10px] font-bold uppercase inline-flex items-center gap-1 cursor-pointer ${
              previewMode === 'strip' ? 'bg-[#F8C94A] border-[1.5px] border-[#252936]' : ''
            }`}
          >
            <ImageIcon className="w-3 h-3" />
            <span>OUTPUT STRIP</span>
          </button>
          <button
            type="button"
            onClick={() => setPreviewMode('card')}
            className={`px-2.5 py-1 rounded-lg font-mono-meta text-[10px] font-bold uppercase inline-flex items-center gap-1 cursor-pointer ${
              previewMode === 'card' ? 'bg-[#F05A9D] border-[1.5px] border-[#252936]' : ''
            }`}
          >
            <LayoutGrid className="w-3 h-3" />
            <span>CARD BOOTH</span>
          </button>
        </div>

        {previewMode === 'strip' && (frame.slots ?? []).length > 0 && (
          <button
            type="button"
            onClick={() => setShowSlotsOverlay((s) => !s)}
            className={`px-2.5 py-1 rounded-xl border-[2px] border-[#252936] font-mono-meta text-[10px] font-bold uppercase inline-flex items-center gap-1 cursor-pointer ${
              showSlotsOverlay ? 'bg-[#6EA8FF]' : 'bg-[#FBF7F2]'
            }`}
          >
            <Eye className="w-3 h-3" />
            <span>SLOT BOX</span>
          </button>
        )}
      </div>

      <div className="relative min-h-[250px] max-h-[360px] flex items-center justify-center rounded-xl bg-[#EAE2D6] border-[2px] border-dashed border-[#252936]/35 p-3 overflow-hidden">
        {previewMode === 'card' ? (
          <div className="w-[150px]">
            <FramePreview frame={frame} />
          </div>
        ) : !frame.imageUrl ? (
          <p className="font-mono-meta text-xs font-bold uppercase text-[#252936]/75 text-center px-4">
            UPLOAD GAMBAR GREENSCREEN ATAU PILIH CONTOH DI BAWAH
          </p>
        ) : renderError ? (
          <p className="font-mono-meta text-xs text-[#252936] text-center">{renderError}</p>
        ) : stripUrl ? (
          <div className="relative inline-flex items-center justify-center">
            <img
              src={stripUrl}
              alt={`${frame.name} live strip preview`}
              className={`max-h-[320px] w-auto object-contain rounded-lg border-[2px] border-[#252936] shadow-[4px_4px_0px_#252936] transition-opacity block ${
                rendering ? 'opacity-65' : 'opacity-100'
              }`}
            />
            {showSlotsOverlay && (frame.slots ?? []).length > 0 && (
              <div className="absolute inset-0 pointer-events-none">
                {(frame.slots ?? []).map((slot, idx) => (
                  <div
                    key={slot.id || idx}
                    className="absolute border-[2px] border-dashed border-[#F05A9D] bg-[#F05A9D]/15 flex items-start justify-start p-1"
                    style={{
                      left: `${slot.x * 100}%`,
                      top: `${slot.y * 100}%`,
                      width: `${slot.width * 100}%`,
                      height: `${slot.height * 100}%`,
                    }}
                  >
                    <span className="px-1.5 py-0.5 rounded bg-[#252936] text-[#F8C94A] font-mono-meta text-[9px] font-bold">
                      #{idx + 1}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <p className="font-mono-meta text-xs font-bold uppercase text-[#252936]/75">
            MERENDER PREVIEW...
          </p>
        )}

        <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-[#252936] text-[#FBF7F2] font-mono-meta text-[9px] font-bold uppercase">
          {frame.photoCount} SHOTS
        </span>
      </div>
    </div>
  );
};
