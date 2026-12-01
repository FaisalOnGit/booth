import React, { useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  ImagePlus,
  Plus,
  RefreshCw,
  RotateCcw,
  Trash2,
  Wand2,
} from 'lucide-react';
import { PRESET_CATEGORIES, SAMPLE_GREENSCREEN_FRAMES } from '../../data/frames';
import type { FrameSlot, FrameTemplate } from '../../types/booth';
import { BrutalButton } from '../ui/BrutalButton';
import { BrutalCard } from '../ui/BrutalCard';
import { StripLivePreview } from './StripLivePreview';

export interface FrameFormState {
  id: string;
  name: string;
  subtitle: string;
  category: string;
  photoCount: number;
  imageUrl: string;
  sourceImageUrl: string;
  chromaEnabled: boolean;
  chromaTolerance: number;
  slots: FrameSlot[];
  imageWidth: number;
  imageHeight: number;
  isActive: boolean;
  sortOrder: number;
}

interface FrameInspectorPanelProps {
  mode: 'create' | 'edit';
  editingFrame: FrameTemplate | null;
  form: FrameFormState;
  previewFrame: FrameTemplate;
  isDirty: boolean;
  busy: boolean;
  processingImage: boolean;
  confirmDelete: boolean;
  hasCustomImageLoaded: boolean;
  onChange: (updater: (prev: FrameFormState) => FrameFormState) => void;
  onUploadImageFile: (file: File) => void;
  onLoadSampleImage: (
    sampleUrl: string,
    sampleName: string,
    sampleSubtitle: string,
    sampleCategory: string
  ) => void;
  onReprocessChroma: (chromaEnabled: boolean, tolerance: number) => void;
  onSubmit: (e: React.FormEvent) => void;
  onStartCreate: () => void;
  onDuplicate: () => void;
  onRevert: () => void;
  onRequestDelete: (confirm: boolean) => void;
  onConfirmDelete: () => void;
}

export const FrameInspectorPanel: React.FC<FrameInspectorPanelProps> = ({
  mode,
  editingFrame,
  form,
  previewFrame,
  isDirty,
  busy,
  processingImage,
  confirmDelete,
  hasCustomImageLoaded,
  onChange,
  onUploadImageFile,
  onLoadSampleImage,
  onReprocessChroma,
  onSubmit,
  onStartCreate,
  onDuplicate,
  onRevert,
  onRequestDelete,
  onConfirmDelete,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [showSlotCoords, setShowSlotCoords] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) onUploadImageFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      onUploadImageFile(file);
    }
  };

  const handleAddManualSlot = () => {
    onChange((prev) => {
      if (prev.slots.length >= 8) return prev;
      const idx = prev.slots.length;
      const nextSlot: FrameSlot = {
        id: `slot-${idx + 1}`,
        x: 0.1,
        y: Math.min(0.75, 0.1 + idx * 0.18),
        width: 0.8,
        height: 0.22,
      };
      const nextSlots = [...prev.slots, nextSlot];
      return {
        ...prev,
        slots: nextSlots,
        photoCount: nextSlots.length,
      };
    });
  };

  const handleUpdateSlotField = (
    index: number,
    field: 'x' | 'y' | 'width' | 'height',
    rawVal: number
  ) => {
    const clamped = Math.max(0, Math.min(1, Number.isFinite(rawVal) ? rawVal : 0));
    onChange((prev) => {
      const nextSlots = prev.slots.map((s, i) =>
        i === index ? { ...s, [field]: Math.round(clamped * 1000) / 1000 } : s
      );
      return { ...prev, slots: nextSlots };
    });
  };

  const handleDeleteSlot = (index: number) => {
    onChange((prev) => {
      const nextSlots = prev.slots.filter((_, i) => i !== index);
      return {
        ...prev,
        slots: nextSlots,
        photoCount: Math.max(1, nextSlots.length || prev.photoCount),
      };
    });
  };

  return (
    <BrutalCard shadowSize="lg" className="p-4 sm:p-5 flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 border-b-[2.5px] border-[#252936] pb-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`px-2 py-0.5 rounded-lg border-[1.8px] border-[#252936] font-mono-meta text-[10px] font-bold uppercase ${
                mode === 'create' ? 'bg-[#F8C94A]' : 'bg-[#6EA8FF]'
              }`}
            >
              {mode === 'create' ? 'UPLOAD BARU' : 'EDIT FRAME'}
            </span>
            {isDirty && (
              <span className="px-2 py-0.5 rounded-lg bg-[#F05A9D] border-[1.8px] border-[#252936] font-mono-meta text-[10px] font-bold uppercase">
                UNSAVED
              </span>
            )}
          </div>
          <h2 className="mt-1.5 font-display text-lg sm:text-xl text-[#252936] uppercase truncate">
            {mode === 'create' ? 'TAMBAH FRAME UPLOAD' : editingFrame?.name ?? 'PILIH FRAME'}
          </h2>
          {mode === 'edit' && editingFrame && (
            <p className="font-mono-meta text-[10px] text-[#252936]/75 truncate">
              ID: {editingFrame.id} • URUTAN #{editingFrame.sortOrder ?? '-'}
            </p>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {mode === 'edit' && editingFrame && (
            <button
              type="button"
              disabled={busy}
              onClick={onDuplicate}
              title="Duplikat frame ini"
              className="px-2.5 py-1.5 rounded-xl bg-[#F7F0E8] hover:bg-[#F8C94A] border-[2px] border-[#252936] font-mono-meta text-[10px] font-bold uppercase inline-flex items-center gap-1 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>DUPLIKAT</span>
            </button>
          )}
          {mode === 'edit' && (
            <button
              type="button"
              disabled={busy}
              onClick={onStartCreate}
              className="px-2.5 py-1.5 rounded-xl bg-[#F8C94A] hover:brightness-105 border-[2px] border-[#252936] font-mono-meta text-[10px] font-bold uppercase inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>BARU</span>
            </button>
          )}
        </div>
      </div>

      {/* Live Preview */}
      <StripLivePreview frame={previewFrame} />

      <form onSubmit={onSubmit} className="flex flex-col gap-3.5">
        {/* Upload & Chroma Key */}
        <div className="bg-[#E8F8F5] border-[2.5px] border-[#252936] rounded-2xl p-3 flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono-meta text-[10px] font-bold uppercase text-[#252936] inline-flex items-center gap-1">
              <Wand2 className="w-3.5 h-3.5" />
              <span>01. UPLOAD GAMBAR FRAME</span>
            </span>
            {processingImage && (
              <span className="font-mono-meta text-[10px] font-bold uppercase text-[#F05A9D]">
                MEMPROSES...
              </span>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFilePick}
            className="hidden"
          />

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className={`rounded-xl border-[2px] border-dashed border-[#252936] p-3 text-center cursor-pointer transition-colors ${
              isDragging ? 'bg-[#F8C94A]' : 'bg-[#FBF7F2] hover:bg-white'
            }`}
          >
            <ImagePlus className="w-6 h-6 mx-auto mb-1 text-[#252936]" />
            <p className="font-sans-bold text-xs uppercase">
              {hasCustomImageLoaded
                ? 'KLIK / DROP UNTUK GANTI GAMBAR FRAME'
                : 'KLIK / DROP GAMBAR FRAME GREENSCREEN'}
            </p>
            <p className="font-mono-meta text-[10px] text-[#252936]/75 mt-0.5">
              PNG / JPG / WEBP • AREA HIJAU (#00FF00) OTOMATIS JADI SLOT FOTO
            </p>
          </div>

          {/* Sample Loaders & Downloads */}
          <div className="bg-[#FBF7F2] border-[2px] border-[#252936] rounded-xl p-2.5 flex flex-col gap-2">
            <span className="font-mono-meta text-[10px] font-bold uppercase text-[#252936]/80">
              CONTOH GAMBAR GREENSCREEN:
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {SAMPLE_GREENSCREEN_FRAMES.map((sample) => (
                <button
                  key={sample.sampleUrl}
                  type="button"
                  disabled={busy || processingImage}
                  onClick={() =>
                    onLoadSampleImage(
                      sample.sampleUrl,
                      sample.name,
                      sample.subtitle,
                      sample.category
                    )
                  }
                  className="px-2.5 py-1 rounded-lg bg-[#F8C94A] border-[1.8px] border-[#252936] font-mono-meta text-[10px] font-bold uppercase cursor-pointer hover:brightness-105"
                >
                  {sample.label}
                </button>
              ))}

              {SAMPLE_GREENSCREEN_FRAMES.map((sample) => (
                <a
                  key={`dl-${sample.sampleUrl}`}
                  href={sample.sampleUrl}
                  download={sample.downloadName}
                  className="px-2 py-1 rounded-lg bg-[#F7F0E8] border-[1.5px] border-[#252936] font-mono-meta text-[9px] font-bold uppercase inline-flex items-center gap-1 hover:bg-white"
                >
                  <Download className="w-3 h-3" />
                  <span>{sample.downloadName.includes('4shot') ? 'PNG 4P' : 'PNG 3P'}</span>
                </a>
              ))}
            </div>
          </div>

          {hasCustomImageLoaded && (
            <div className="bg-[#FBF7F2] border-[2px] border-[#252936] rounded-xl p-2.5 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <button
                  type="button"
                  disabled={processingImage}
                  onClick={() =>
                    onReprocessChroma(!form.chromaEnabled, form.chromaTolerance)
                  }
                  className={`px-2.5 py-1 rounded-lg border-[1.8px] border-[#252936] font-mono-meta text-[10px] font-bold uppercase cursor-pointer ${
                    form.chromaEnabled ? 'bg-[#35B7A5]' : 'bg-[#D5D6DA]'
                  }`}
                >
                  {form.chromaEnabled ? 'CHROMA KEY: ON' : 'CHROMA KEY: OFF'}
                </button>

                <button
                  type="button"
                  disabled={processingImage}
                  onClick={() =>
                    onReprocessChroma(form.chromaEnabled, form.chromaTolerance)
                  }
                  className="px-2.5 py-1 rounded-lg bg-[#F8C94A] border-[1.8px] border-[#252936] font-mono-meta text-[10px] font-bold uppercase inline-flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>DETEKSI ULANG</span>
                </button>
              </div>

              {form.chromaEnabled && (
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between font-mono-meta text-[10px] font-bold">
                    <span>TOLERANSI HIJAU</span>
                    <span>{form.chromaTolerance}</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={110}
                    step={5}
                    value={form.chromaTolerance}
                    onChange={(e) => {
                      const tol = Number(e.target.value);
                      onReprocessChroma(form.chromaEnabled, tol);
                    }}
                    className="w-full accent-[#35B7A5] cursor-pointer"
                  />
                </div>
              )}

              <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#252936]/20">
                <span className="font-mono-meta text-[10px] font-bold uppercase">
                  SLOT TERDETEKSI: {form.slots.length} ({form.imageWidth}×{form.imageHeight}px)
                </span>

                <button
                  type="button"
                  onClick={() => setShowSlotCoords((s) => !s)}
                  className="px-2 py-0.5 rounded bg-[#F7F0E8] border-[1.5px] border-[#252936] font-mono-meta text-[9px] font-bold uppercase cursor-pointer"
                >
                  {showSlotCoords ? 'TUTUP SLOT' : 'SESUAIKAN SLOT'}
                </button>
              </div>

              {showSlotCoords && (
                <div className="flex flex-col gap-1.5 pt-1">
                  {form.slots.map((slot, idx) => (
                    <div
                      key={slot.id || idx}
                      className="grid grid-cols-12 gap-1 items-center bg-[#F7F0E8] p-1.5 rounded-lg border border-[#252936]"
                    >
                      <span className="col-span-2 font-mono-meta text-[10px] font-bold">
                        #{idx + 1}
                      </span>
                      <input
                        type="number"
                        step="0.01"
                        min={0}
                        max={0.95}
                        title="X (0..1)"
                        value={slot.x}
                        onChange={(e) =>
                          handleUpdateSlotField(idx, 'x', Number(e.target.value))
                        }
                        className="col-span-2 px-1 py-0.5 rounded bg-white border border-[#252936] font-mono-meta text-[10px]"
                      />
                      <input
                        type="number"
                        step="0.01"
                        min={0}
                        max={0.95}
                        title="Y (0..1)"
                        value={slot.y}
                        onChange={(e) =>
                          handleUpdateSlotField(idx, 'y', Number(e.target.value))
                        }
                        className="col-span-2 px-1 py-0.5 rounded bg-white border border-[#252936] font-mono-meta text-[10px]"
                      />
                      <input
                        type="number"
                        step="0.01"
                        min={0.05}
                        max={1}
                        title="Width (0..1)"
                        value={slot.width}
                        onChange={(e) =>
                          handleUpdateSlotField(idx, 'width', Number(e.target.value))
                        }
                        className="col-span-2 px-1 py-0.5 rounded bg-white border border-[#252936] font-mono-meta text-[10px]"
                      />
                      <input
                        type="number"
                        step="0.01"
                        min={0.05}
                        max={1}
                        title="Height (0..1)"
                        value={slot.height}
                        onChange={(e) =>
                          handleUpdateSlotField(idx, 'height', Number(e.target.value))
                        }
                        className="col-span-2 px-1 py-0.5 rounded bg-white border border-[#252936] font-mono-meta text-[10px]"
                      />
                      <button
                        type="button"
                        onClick={() => handleDeleteSlot(idx)}
                        className="col-span-2 px-1 py-0.5 rounded bg-[#FF7A8A] border border-[#252936] font-mono-meta text-[9px] font-bold cursor-pointer"
                      >
                        HAPUS
                      </button>
                    </div>
                  ))}
                  {form.slots.length < 8 && (
                    <button
                      type="button"
                      onClick={handleAddManualSlot}
                      className="px-2 py-1 rounded-lg bg-[#F8C94A] border-[1.5px] border-[#252936] font-mono-meta text-[10px] font-bold uppercase self-start cursor-pointer"
                    >
                      + TAMBAH SLOT MANUAL
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Section 2: Only Name, Subtitle, Photo Count (+ Active status) */}
        <div className="bg-[#F7F0E8] border-[2px] border-[#252936] rounded-2xl p-3 flex flex-col gap-2.5">
          <span className="font-mono-meta text-[10px] font-bold uppercase text-[#252936]/75 tracking-wider">
            02. DATA FRAME
          </span>

          <label className="flex flex-col gap-1">
            <span className="font-mono-meta text-[10px] font-bold uppercase">
              NAMA FRAME *
            </span>
            <input
              type="text"
              required
              maxLength={50}
              value={form.name}
              onChange={(e) => onChange((p) => ({ ...p, name: e.target.value }))}
              placeholder="Contoh: Frame Wisuda 2026"
              className="w-full px-3 py-2 rounded-xl bg-[#FBF7F2] border-[2px] border-[#252936] font-sans-bold text-sm focus:outline-none focus:bg-white"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-mono-meta text-[10px] font-bold uppercase">
              SUB TITLE FRAME
            </span>
            <input
              type="text"
              maxLength={60}
              value={form.subtitle}
              onChange={(e) => onChange((p) => ({ ...p, subtitle: e.target.value }))}
              placeholder={`${form.photoCount} SHOTS`}
              className="w-full px-3 py-2 rounded-xl bg-[#FBF7F2] border-[2px] border-[#252936] font-mono-meta text-xs focus:outline-none focus:bg-white"
            />
          </label>

          <div className="flex flex-col gap-1.5">
            <span className="font-mono-meta text-[10px] font-bold uppercase">
              KATEGORI FRAME
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {PRESET_CATEGORIES.map((cat) => {
                const active = form.category.trim().toLowerCase() === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => onChange((p) => ({ ...p, category: cat }))}
                    className={`px-2.5 py-1 rounded-lg border-[2px] border-[#252936] font-mono-meta text-[10px] font-bold uppercase cursor-pointer ${
                      active ? 'bg-[#F05A9D]' : 'bg-[#FBF7F2] hover:bg-white'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
            <input
              type="text"
              maxLength={30}
              value={form.category}
              onChange={(e) =>
                onChange((p) => ({
                  ...p,
                  category: e.target.value.toLowerCase().replace(/[^a-z0-9- ]/g, ''),
                }))
              }
              placeholder="classic / y2k / film / wisuda..."
              className="w-full px-3 py-1.5 rounded-xl bg-[#FBF7F2] border-[2px] border-[#252936] font-mono-meta text-xs uppercase focus:outline-none focus:bg-white"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="font-mono-meta text-[10px] font-bold uppercase">
              JUMLAH FOTO PADA FRAME ({form.photoCount} FOTO)
            </span>
            <div className="flex items-center gap-1.5 flex-wrap">
              {[1, 2, 3, 4, 6].map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => onChange((p) => ({ ...p, photoCount: cnt }))}
                  className={`px-2.5 py-1 rounded-lg border-[2px] border-[#252936] font-mono-meta text-xs font-bold cursor-pointer ${
                    form.photoCount === cnt ? 'bg-[#F8C94A]' : 'bg-[#FBF7F2]'
                  }`}
                >
                  {cnt}P
                </button>
              ))}
              <input
                type="number"
                min={1}
                max={8}
                value={form.photoCount}
                onChange={(e) =>
                  onChange((p) => ({
                    ...p,
                    photoCount: Math.min(8, Math.max(1, Number(e.target.value) || 1)),
                  }))
                }
                className="w-16 px-2 py-1 rounded-lg bg-[#FBF7F2] border-[2px] border-[#252936] font-mono-meta text-xs text-center ml-auto"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => onChange((p) => ({ ...p, isActive: !p.isActive }))}
            className={`mt-1 px-3 py-2 rounded-xl border-[2px] border-[#252936] font-mono-meta text-[11px] font-bold uppercase flex items-center justify-center gap-1.5 cursor-pointer ${
              form.isActive ? 'bg-[#35B7A5]' : 'bg-[#D5D6DA]'
            }`}
          >
            {form.isActive ? (
              <>
                <Eye className="w-3.5 h-3.5" />
                <span>TAMPIL DI BOOTH (AKTIF)</span>
              </>
            ) : (
              <>
                <EyeOff className="w-3.5 h-3.5" />
                <span>DISEMBUNYIKAN DARI BOOTH</span>
              </>
            )}
          </button>
        </div>

        {/* Footer Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-1.5">
            {mode === 'edit' && editingFrame && (
              !confirmDelete ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onRequestDelete(true)}
                  className="px-3 py-2 rounded-xl bg-[#FF7A8A] border-[2px] border-[#252936] font-mono-meta text-[11px] font-bold uppercase inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>HAPUS</span>
                </button>
              ) : (
                <div className="inline-flex items-center gap-1 bg-[#FF7A8A] px-2 py-1 rounded-xl border-[2px] border-[#252936]">
                  <span className="font-mono-meta text-[10px] font-bold uppercase">HAPUS?</span>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={onConfirmDelete}
                    className="px-2 py-0.5 rounded bg-[#252936] text-[#FBF7F2] font-mono-meta text-[10px] font-bold cursor-pointer"
                  >
                    YA
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onRequestDelete(false)}
                    className="px-2 py-0.5 rounded bg-[#FBF7F2] text-[#252936] font-mono-meta text-[10px] font-bold cursor-pointer"
                  >
                    BATAL
                  </button>
                </div>
              )
            )}

            {isDirty && (
              <button
                type="button"
                disabled={busy}
                onClick={onRevert}
                className="px-3 py-2 rounded-xl bg-[#FBF7F2] border-[2px] border-[#252936] font-mono-meta text-[11px] font-bold uppercase inline-flex items-center gap-1 cursor-pointer hover:bg-[#F7F0E8]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>BATAL</span>
              </button>
            )}
          </div>

          <BrutalButton
            type="submit"
            variant="pink"
            size="sm"
            glossy
            disabled={busy || processingImage}
            className="ml-auto"
          >
            <Check className="w-4 h-4 stroke-[2.8]" />
            <span>{mode === 'create' ? 'SIMPAN FRAME' : 'SIMPAN PERUBAHAN'}</span>
          </BrutalButton>
        </div>
      </form>
    </BrutalCard>
  );
};
