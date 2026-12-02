import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Copy,
  Database,
  Eye,
  EyeOff,
  ImagePlus,
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import {
  createFrame,
  deleteFrame,
  fetchApiHealth,
  fetchFrames,
  reorderFrames,
  resetDefaultFrames,
  updateFrame,
  uploadFrameImage,
  type ApiHealthStatus,
} from '../api/frames';
import { FramePreview } from '../components/booth/FramePreview';
import {
  FrameInspectorPanel,
  type FrameFormState,
} from '../components/dashboard/FrameInspectorPanel';
import { BrutalAlert } from '../components/ui/BrutalAlert';
import { BrutalButton } from '../components/ui/BrutalButton';
import { BrutalCard } from '../components/ui/BrutalCard';
import { CameraLogoIcon, HeaderChecker, SparkleStar } from '../components/ui/Sticker';
import { PRESET_CATEGORIES } from '../data/frames';
import { useBoothStore } from '../store/boothStore';
import type { FrameInput, FrameTemplate } from '../types/booth';
import { processCustomFrameImage } from '../utils/chromaKey';

function createBlankForm(sortOrder: number): FrameFormState {
  return {
    id: '',
    name: '',
    subtitle: '',
    category: 'classic',
    photoCount: 3,
    imageUrl: '',
    sourceImageUrl: '',
    chromaEnabled: true,
    chromaTolerance: 45,
    slots: [],
    imageWidth: 0,
    imageHeight: 0,
    isActive: true,
    sortOrder,
  };
}

function frameToForm(frame: FrameTemplate): FrameFormState {
  return {
    id: frame.id,
    name: frame.name,
    subtitle: frame.subtitle,
    category: frame.category || 'classic',
    photoCount: frame.photoCount,
    imageUrl: frame.imageUrl ?? '',
    sourceImageUrl: frame.sourceImageUrl ?? '',
    chromaEnabled: frame.chromaEnabled ?? true,
    chromaTolerance: frame.chromaTolerance ?? 45,
    slots: frame.slots ?? [],
    imageWidth: frame.imageWidth ?? 0,
    imageHeight: frame.imageHeight ?? 0,
    isActive: frame.isActive !== false,
    sortOrder: frame.sortOrder ?? 0,
  };
}

function formsEqual(a: FrameFormState, b: FrameFormState): boolean {
  return (
    a.id === b.id &&
    a.name === b.name &&
    a.subtitle === b.subtitle &&
    a.category === b.category &&
    a.photoCount === b.photoCount &&
    a.imageUrl === b.imageUrl &&
    a.sourceImageUrl === b.sourceImageUrl &&
    a.chromaEnabled === b.chromaEnabled &&
    a.chromaTolerance === b.chromaTolerance &&
    JSON.stringify(a.slots) === JSON.stringify(b.slots) &&
    a.isActive === b.isActive
  );
}

export const ManageFrames: React.FC = () => {
  const navigate = useNavigate();
  const setBoothFrames = useBoothStore((s) => s.setFrames);
  const inspectorRef = useRef<HTMLDivElement | null>(null);
  const reprocessSeqRef = useRef(0);

  const [allFrames, setAllFrames] = useState<FrameTemplate[]>([]);
  const [health, setHealth] = useState<ApiHealthStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [processingImage, setProcessingImage] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'hidden'>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  const [inspectorMode, setInspectorMode] = useState<'create' | 'edit'>('create');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [form, setForm] = useState<FrameFormState>(() => createBlankForm(1));
  const [baselineForm, setBaselineForm] = useState<FrameFormState>(() => createBlankForm(1));
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const [pendingOverlayDataUrl, setPendingOverlayDataUrl] = useState<string | null>(null);
  const [pendingSourceDataUrl, setPendingSourceDataUrl] = useState<string | null>(null);
  const [pendingFilename, setPendingFilename] = useState<string>('custom-frame.png');

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2800);
  }, []);

  const clearPendingBuffers = useCallback(() => {
    setPendingOverlayDataUrl(null);
    setPendingSourceDataUrl(null);
    setPendingFilename('custom-frame.png');
  }, []);

  const selectFrameIntoInspector = useCallback(
    (frame: FrameTemplate) => {
      const mapped = frameToForm(frame);
      setInspectorMode('edit');
      setSelectedId(frame.id);
      setForm(mapped);
      setBaselineForm(mapped);
      setConfirmDelete(false);
      clearPendingBuffers();
    },
    [clearPendingBuffers]
  );

  const openCreateInInspector = useCallback(
    (template?: FrameTemplate) => {
      const nextOrder = allFrames.length + 1;
      const blank = template
        ? {
            ...frameToForm(template),
            id: '',
            name: `${template.name} Copy`,
            sortOrder: nextOrder,
          }
        : createBlankForm(nextOrder);

      setInspectorMode('create');
      setSelectedId(null);
      setForm(blank);
      setBaselineForm(blank);
      setConfirmDelete(false);
      setErrorMsg(null);
      clearPendingBuffers();
      if (window.innerWidth < 1024) {
        window.setTimeout(
          () => inspectorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
          60
        );
      }
    },
    [allFrames.length, clearPendingBuffers]
  );

  const syncFrames = useCallback(
    (items: FrameTemplate[], preferredSelectId?: string | null) => {
      setAllFrames(items);
      setBoothFrames(items.filter((f) => f.isActive !== false));

      if (items.length === 0) {
        const blank = createBlankForm(1);
        setInspectorMode('create');
        setSelectedId(null);
        setForm(blank);
        setBaselineForm(blank);
        clearPendingBuffers();
        return;
      }

      const targetId = preferredSelectId === undefined ? selectedId : preferredSelectId;
      const matched = targetId ? items.find((f) => f.id === targetId) : undefined;
      if (matched) {
        selectFrameIntoInspector(matched);
      } else if (preferredSelectId !== null) {
        selectFrameIntoInspector(items[0]);
      }
    },
    [clearPendingBuffers, selectedId, selectFrameIntoInspector, setBoothFrames]
  );

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [items, healthRes] = await Promise.all([
        fetchFrames({ includeInactive: true }),
        fetchApiHealth().catch(() => null),
      ]);
      setHealth(healthRes);
      syncFrames(items);
    } catch (err) {
      setHealth(null);
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Gagal terhubung ke Express API. Jalankan bun run dev untuk menyalakan backend.'
      );
    } finally {
      setLoading(false);
    }
  }, [syncFrames]);

  useEffect(() => {
    void loadDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const refreshHealth = useCallback(async () => {
    const res = await fetchApiHealth().catch(() => null);
    setHealth(res);
  }, []);

  const availableCategories = useMemo(() => {
    const present = Array.from(
      new Set(allFrames.map((f) => (f.category || 'classic').toLowerCase()))
    );
    const ordered = PRESET_CATEGORIES.filter((c) => present.includes(c));
    const extras = present.filter((c) => !PRESET_CATEGORIES.includes(c)).sort();
    return [...ordered, ...extras];
  }, [allFrames]);

  const filteredFrames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allFrames.filter((f) => {
      const isActive = f.isActive !== false;
      const cat = (f.category || 'classic').toLowerCase();
      if (statusFilter === 'active' && !isActive) return false;
      if (statusFilter === 'hidden' && isActive) return false;
      if (categoryFilter !== 'all' && cat !== categoryFilter) return false;
      if (q) {
        const haystack = `${f.name} ${f.id} ${f.subtitle} ${cat}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [allFrames, categoryFilter, searchQuery, statusFilter]);

  const canReorder =
    statusFilter === 'all' && categoryFilter === 'all' && searchQuery.trim().length === 0;

  const stats = useMemo(() => {
    const total = allFrames.length;
    const active = allFrames.filter((f) => f.isActive !== false).length;
    const hidden = total - active;
    const totalSlots = allFrames.reduce((acc, f) => acc + f.photoCount, 0);
    const shotCounts = allFrames.map((f) => f.photoCount);
    const minShots = shotCounts.length ? Math.min(...shotCounts) : 0;
    const maxShots = shotCounts.length ? Math.max(...shotCounts) : 0;
    return { total, active, hidden, totalSlots, minShots, maxShots };
  }, [allFrames]);

  const editingFrame = useMemo(
    () => (selectedId ? allFrames.find((f) => f.id === selectedId) ?? null : null),
    [allFrames, selectedId]
  );

  const previewFrame = useMemo<FrameTemplate>(
    () => ({
      id: inspectorMode === 'edit' && selectedId ? selectedId : 'preview',
      name: form.name.trim() || 'Preview Frame',
      subtitle: form.subtitle.trim() || `${form.photoCount} SHOTS`,
      category: form.category.trim() || 'classic',
      photoCount: Math.min(8, Math.max(1, Number(form.photoCount) || 1)),
      imageUrl: pendingOverlayDataUrl ?? form.imageUrl,
      sourceImageUrl: form.sourceImageUrl,
      chromaEnabled: form.chromaEnabled,
      chromaTolerance: form.chromaTolerance,
      slots: form.slots,
      imageWidth: form.imageWidth,
      imageHeight: form.imageHeight,
      isActive: form.isActive,
      sortOrder: form.sortOrder,
    }),
    [form, inspectorMode, pendingOverlayDataUrl, selectedId]
  );

  const isDirty = useMemo(
    () => Boolean(pendingOverlayDataUrl) || !formsEqual(form, baselineForm),
    [form, baselineForm, pendingOverlayDataUrl]
  );

  const hasCustomImageLoaded = Boolean(pendingOverlayDataUrl || form.imageUrl);

  const handleUploadImageFile = async (file: File) => {
    setProcessingImage(true);
    setErrorMsg(null);
    try {
      const processed = await processCustomFrameImage(file, {
        chromaEnabled: form.chromaEnabled,
        tolerance: form.chromaTolerance,
      });

      setPendingOverlayDataUrl(processed.overlayDataUrl);
      setPendingSourceDataUrl(processed.sourceDataUrl ?? null);
      setPendingFilename(file.name);

      const cleanBaseName = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
      setForm((prev) => ({
        ...prev,
        name: prev.name.trim() ? prev.name : cleanBaseName || 'Custom Frame',
        subtitle: prev.subtitle.trim() ? prev.subtitle : `${processed.photoCount} SHOTS`,
        slots: processed.slots,
        photoCount: processed.photoCount,
        imageWidth: processed.width,
        imageHeight: processed.height,
      }));

      showToast(
        processed.detectedCount > 0
          ? `CHROMA KEY BERHASIL: ${processed.detectedCount} SLOT TERDETEKSI`
          : 'GAMBAR DIMUAT (TIDAK ADA AREA HIJAU TERDETEKSI)'
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memproses gambar frame.');
    } finally {
      setProcessingImage(false);
    }
  };

  const handleLoadSampleImage = async (
    sampleUrl: string,
    sampleName: string,
    sampleSubtitle: string,
    sampleCategory: string
  ) => {
    setProcessingImage(true);
    setErrorMsg(null);
    try {
      const processed = await processCustomFrameImage(sampleUrl, {
        chromaEnabled: true,
        tolerance: 45,
      });

      setPendingOverlayDataUrl(processed.overlayDataUrl);
      setPendingSourceDataUrl(null);
      setPendingFilename(sampleUrl.split('/').pop() || 'sample-frame.png');

      setForm((prev) => ({
        ...prev,
        name: sampleName,
        subtitle: sampleSubtitle,
        category: sampleCategory,
        sourceImageUrl: sampleUrl,
        chromaEnabled: true,
        chromaTolerance: 45,
        slots: processed.slots,
        photoCount: processed.photoCount,
        imageWidth: processed.width,
        imageHeight: processed.height,
      }));

      showToast(`CONTOH DIMUAT: ${processed.detectedCount} SLOT GREENSCREEN TERDETEKSI`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memuat contoh frame.');
    } finally {
      setProcessingImage(false);
    }
  };

  const handleReprocessChroma = async (nextEnabled: boolean, nextTolerance: number) => {
    const sourceTarget = pendingSourceDataUrl || form.sourceImageUrl || form.imageUrl;
    setForm((prev) => ({
      ...prev,
      chromaEnabled: nextEnabled,
      chromaTolerance: nextTolerance,
    }));

    if (!sourceTarget) return;

    const seq = ++reprocessSeqRef.current;
    setProcessingImage(true);
    setErrorMsg(null);
    try {
      const processed = await processCustomFrameImage(sourceTarget, {
        chromaEnabled: nextEnabled,
        tolerance: nextTolerance,
      });
      if (seq !== reprocessSeqRef.current) return;
      setPendingOverlayDataUrl(processed.overlayDataUrl);
      setForm((prev) => ({
        ...prev,
        chromaEnabled: nextEnabled,
        chromaTolerance: nextTolerance,
        slots: processed.slots,
        photoCount: processed.photoCount,
        imageWidth: processed.width,
        imageHeight: processed.height,
      }));
    } catch (err) {
      if (seq !== reprocessSeqRef.current) return;
      setErrorMsg(err instanceof Error ? err.message : 'Gagal deteksi ulang chroma key.');
    } finally {
      if (seq === reprocessSeqRef.current) {
        setProcessingImage(false);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedName = form.name.trim();
    if (!trimmedName) {
      setErrorMsg('Nama frame wajib diisi.');
      return;
    }
    if (!pendingOverlayDataUrl && !form.imageUrl) {
      setErrorMsg('Upload gambar frame terlebih dahulu.');
      return;
    }

    setBusy(true);
    try {
      let nextImageUrl = form.imageUrl;
      let nextSourceImageUrl = form.sourceImageUrl;

      if (pendingSourceDataUrl) {
        const uploadedSrc = await uploadFrameImage(
          pendingSourceDataUrl,
          `src-${pendingFilename}`
        );
        nextSourceImageUrl = uploadedSrc.url;
      }

      if (pendingOverlayDataUrl) {
        const uploadedOverlay = await uploadFrameImage(
          pendingOverlayDataUrl,
          pendingFilename.replace(/\.[^.]+$/, '') + '.png'
        );
        nextImageUrl = uploadedOverlay.url;
      }

      const payload: FrameInput = {
        name: trimmedName,
        subtitle: form.subtitle.trim(),
        category: form.category.trim().toLowerCase() || 'classic',
        photoCount: Math.min(8, Math.max(1, Math.round(Number(form.photoCount) || 1))),
        imageUrl: nextImageUrl,
        sourceImageUrl: nextSourceImageUrl,
        chromaEnabled: form.chromaEnabled,
        chromaTolerance: form.chromaTolerance,
        slots: form.slots,
        imageWidth: form.imageWidth,
        imageHeight: form.imageHeight,
        isActive: form.isActive,
      };

      let saved: FrameTemplate;
      if (inspectorMode === 'edit' && selectedId) {
        saved = await updateFrame(selectedId, payload);
        showToast(`FRAME "${saved.name.toUpperCase()}" DIPERBARUI`);
      } else {
        saved = await createFrame(payload);
        showToast(`FRAME "${saved.name.toUpperCase()}" DISIMPAN`);
      }

      clearPendingBuffers();
      const items = await fetchFrames({ includeInactive: true });
      syncFrames(items, saved.id);
      void refreshHealth();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menyimpan frame.');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleActive = async (frame: FrameTemplate) => {
    setBusy(true);
    setErrorMsg(null);
    try {
      const updated = await updateFrame(frame.id, { isActive: !(frame.isActive !== false) });
      const next = allFrames.map((item) => (item.id === updated.id ? updated : item));
      syncFrames(next, selectedId === updated.id ? updated.id : selectedId);
      void refreshHealth();
      showToast(
        updated.isActive
          ? `${updated.name.toUpperCase()} DIAKTIFKAN`
          : `${updated.name.toUpperCase()} DISEMBUNYIKAN`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal mengubah status frame.');
    } finally {
      setBusy(false);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    if (!canReorder) return;
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= allFrames.length) return;

    const reordered = [...allFrames];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);

    setBusy(true);
    setErrorMsg(null);
    try {
      const saved = await reorderFrames(reordered.map((f) => f.id));
      syncFrames(saved, selectedId);
      showToast('URUTAN FRAME DIPERBARUI');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal mengubah urutan frame.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteSelected = async () => {
    if (!selectedId) return;
    setBusy(true);
    setErrorMsg(null);
    try {
      await deleteFrame(selectedId);
      const next = allFrames.filter((f) => f.id !== selectedId);
      syncFrames(next, next[0]?.id ?? null);
      setConfirmDelete(false);
      void refreshHealth();
      showToast('FRAME DIHAPUS DARI SQLITE');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menghapus frame.');
    } finally {
      setBusy(false);
    }
  };

  const handleResetDefaults = async () => {
    setBusy(true);
    setErrorMsg(null);
    try {
      const defaults = await resetDefaultFrames();
      syncFrames(defaults, defaults[0]?.id ?? null);
      setConfirmReset(false);
      void refreshHealth();
      showToast('CONTOH FRAME GREENSCREEN DIPULIHKAN');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal reset contoh frame.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-[100dvh] w-full bg-[#F7F0E8] text-[#252936]">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 flex flex-col gap-5">
        {/* Top Dashboard Header */}
        <header className="bg-[#FBF7F2] brutal-border brutal-shadow rounded-[22px] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 pr-3 border-r-[2px] border-[#252936] hover:opacity-80"
            >
              <CameraLogoIcon className="w-10 h-10 sm:w-11 sm:h-11 -my-1.5 -ml-1 shrink-0" />
              <span className="font-display brutal-brand-text text-lg sm:text-xl leading-none">
                chzz!
              </span>
            </Link>

            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#F8C94A] border-[2px] border-[#252936] font-display text-xs uppercase">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>FRAME DASHBOARD</span>
              </span>

              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border-[2px] border-[#252936] font-mono-meta text-[10px] font-bold uppercase ${
                  health?.ok ? 'bg-[#35B7A5]' : 'bg-[#FF7A8A]'
                }`}
              >
                <Database className="w-3 h-3" />
                <span>{health?.ok ? 'SQLITE CONNECTED' : 'API OFFLINE'}</span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <BrutalButton
              variant="yellow"
              size="sm"
              glossy
              disabled={busy}
              onClick={() => openCreateInInspector()}
            >
              <ImagePlus className="w-4 h-4 stroke-[2.6]" />
              <span>UPLOAD FRAME</span>
            </BrutalButton>

            {!confirmReset ? (
              <BrutalButton
                variant="cream"
                size="sm"
                disabled={busy}
                onClick={() => setConfirmReset(true)}
              >
                <RotateCcw className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>RESET CONTOH</span>
              </BrutalButton>
            ) : (
              <div className="inline-flex items-center gap-1.5 bg-[#F8C94A] px-2.5 py-1.5 rounded-xl brutal-border">
                <span className="font-mono-meta text-[10px] font-bold uppercase">
                  RESET CONTOH?
                </span>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleResetDefaults}
                  className="px-2 py-0.5 rounded bg-[#F05A9D] border-[1.5px] border-[#252936] font-mono-meta text-[10px] font-bold cursor-pointer"
                >
                  YA
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setConfirmReset(false)}
                  className="px-2 py-0.5 rounded bg-[#FBF7F2] border-[1.5px] border-[#252936] font-mono-meta text-[10px] font-bold cursor-pointer"
                >
                  BATAL
                </button>
              </div>
            )}

            <BrutalButton variant="cream" size="sm" onClick={() => navigate('/frame')}>
              <ArrowLeft className="w-3.5 h-3.5 stroke-[2.8]" />
              <span>BUKA BOOTH</span>
            </BrutalButton>

            <div className="hidden xl:flex items-center pl-1">
              <HeaderChecker className="w-12 h-7" />
            </div>
          </div>
        </header>

        {/* Notifications */}
        {(toastMsg || errorMsg || (health?.ok && health.schema !== 'upload-only')) && (
          <div className="flex flex-col gap-2">
            {health?.ok && health.schema !== 'upload-only' && (
              <BrutalAlert
                variant="warning"
                action={
                  <button
                    type="button"
                    onClick={() => void loadDashboard()}
                    className="px-2.5 py-1 rounded-lg bg-[#FBF7F2] border-[1.8px] border-[#252936] text-[10px] uppercase cursor-pointer shrink-0"
                  >
                    REFRESH
                  </button>
                }
              >
                SERVER API MASIH VERSI LAMA — RESTART TERMINAL DEV (CTRL+C LALU JALANKAN BUN RUN DEV) AGAR GAMBAR & SLOT FRAME AKTIF.
              </BrutalAlert>
            )}
            {toastMsg && (
              <BrutalAlert
                variant="success"
                onClose={() => setToastMsg(null)}
                className="uppercase"
              >
                {toastMsg}
              </BrutalAlert>
            )}
            {errorMsg && (
              <BrutalAlert
                variant="error"
                onClose={() => setErrorMsg(null)}
                action={
                  <button
                    type="button"
                    onClick={() => void loadDashboard()}
                    className="px-2.5 py-1 rounded-lg bg-[#FBF7F2] border-[1.8px] border-[#252936] text-[10px] uppercase cursor-pointer"
                  >
                    RECONNECT
                  </button>
                }
              >
                {errorMsg}
              </BrutalAlert>
            )}
          </div>
        )}

        {/* KPI Summary Row */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <BrutalCard shadowSize="sm" bg="bg-[#F8C94A]" className="p-3.5 sm:p-4">
            <span className="font-mono-meta text-[10px] font-bold uppercase text-[#252936]/80">
              TOTAL FRAMES
            </span>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="font-display text-2xl sm:text-3xl">{stats.total}</span>
              <span className="font-mono-meta text-[10px] font-bold uppercase">UPLOADED</span>
            </div>
          </BrutalCard>

          <BrutalCard shadowSize="sm" bg="bg-[#35B7A5]" className="p-3.5 sm:p-4">
            <span className="font-mono-meta text-[10px] font-bold uppercase text-[#252936]/80">
              AKTIF DI BOOTH
            </span>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="font-display text-2xl sm:text-3xl">{stats.active}</span>
              <span className="font-mono-meta text-[10px] font-bold uppercase">
                {stats.hidden} HIDDEN
              </span>
            </div>
          </BrutalCard>

          <BrutalCard shadowSize="sm" bg="bg-[#F05A9D]" className="p-3.5 sm:p-4">
            <span className="font-mono-meta text-[10px] font-bold uppercase text-[#252936]/85">
              TOTAL SLOT FOTO
            </span>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="font-display text-2xl sm:text-3xl">{stats.totalSlots}</span>
              <SparkleStar color="#F8C94A" size={20} />
            </div>
          </BrutalCard>

          <BrutalCard shadowSize="sm" bg="bg-[#6EA8FF]" className="p-3.5 sm:p-4">
            <span className="font-mono-meta text-[10px] font-bold uppercase text-[#252936]/80">
              RENTANG SHOT
            </span>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="font-display text-2xl sm:text-3xl">
                {stats.total > 0
                  ? stats.minShots === stats.maxShots
                    ? `${stats.minShots}P`
                    : `${stats.minShots}–${stats.maxShots}P`
                  : '0P'}
              </span>
              <span className="font-mono-meta text-[10px] font-bold uppercase">SQLITE BLOB</span>
            </div>
          </BrutalCard>
        </section>

        {/* Main Split Workspace */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Frame Catalog */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <BrutalCard shadowSize="md" className="p-4 flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="w-4 h-4 text-[#252936]/70 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari nama, subtitle, id..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#F7F0E8] border-[2px] border-[#252936] font-mono-meta text-xs focus:outline-none focus:bg-white"
                  />
                </div>

                <div className="inline-flex bg-[#F7F0E8] border-[2px] border-[#252936] rounded-xl p-0.5">
                  {(['all', 'active', 'hidden'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={`px-2.5 py-1.5 rounded-lg font-mono-meta text-[10px] font-bold uppercase cursor-pointer ${
                        statusFilter === st
                          ? 'bg-[#252936] text-[#FBF7F2]'
                          : 'text-[#252936]'
                      }`}
                    >
                      {st === 'all' ? 'SEMUA' : st === 'active' ? 'AKTIF' : 'HIDDEN'}
                    </button>
                  ))}
                </div>

                <div className="inline-flex bg-[#F7F0E8] border-[2px] border-[#252936] rounded-xl p-0.5">
                  <button
                    type="button"
                    aria-label="Grid View"
                    onClick={() => setViewMode('grid')}
                    className={`p-1.5 rounded-lg cursor-pointer ${
                      viewMode === 'grid' ? 'bg-[#F8C94A] border-[1.5px] border-[#252936]' : ''
                    }`}
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Table View"
                    onClick={() => setViewMode('table')}
                    className={`p-1.5 rounded-lg cursor-pointer ${
                      viewMode === 'table' ? 'bg-[#F8C94A] border-[1.5px] border-[#252936]' : ''
                    }`}
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Category Filter Chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                <button
                  type="button"
                  onClick={() => setCategoryFilter('all')}
                  className={`px-3 py-1 rounded-xl border-[2px] border-[#252936] font-mono-meta text-[10px] font-bold uppercase whitespace-nowrap cursor-pointer ${
                    categoryFilter === 'all'
                      ? 'bg-[#F05A9D] shadow-[2px_2px_0px_#252936]'
                      : 'bg-[#F7F0E8] hover:bg-white'
                  }`}
                >
                  ALL ({allFrames.length})
                </button>
                {availableCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-3 py-1 rounded-xl border-[2px] border-[#252936] font-mono-meta text-[10px] font-bold uppercase whitespace-nowrap cursor-pointer ${
                      categoryFilter === cat
                        ? 'bg-[#F05A9D] shadow-[2px_2px_0px_#252936]'
                        : 'bg-[#F7F0E8] hover:bg-white'
                    }`}
                  >
                    {cat} (
                    {
                      allFrames.filter(
                        (f) => (f.category || 'classic').toLowerCase() === cat
                      ).length
                    }
                    )
                  </button>
                ))}
              </div>

              {!canReorder && (
                <p className="font-mono-meta text-[10px] text-[#252936]/75">
                  Info: Reset filter & pencarian ke SEMUA untuk mengubah urutan frame.
                </p>
              )}
            </BrutalCard>

            {loading ? (
              <BrutalCard shadowSize="md" className="p-8 text-center">
                <p className="font-mono-meta text-xs font-bold uppercase">
                  MEMUAT DATA FRAME DARI SQLITE...
                </p>
              </BrutalCard>
            ) : filteredFrames.length === 0 ? (
              <BrutalCard shadowSize="md" className="p-8 text-center flex flex-col items-center gap-3">
                <p className="font-display text-base uppercase">
                  TIDAK ADA FRAME YANG COCOK
                </p>
                <div className="flex flex-wrap gap-2">
                  {(searchQuery || categoryFilter !== 'all' || statusFilter !== 'all') && (
                    <BrutalButton
                      variant="cream"
                      size="sm"
                      onClick={() => {
                        setSearchQuery('');
                        setCategoryFilter('all');
                        setStatusFilter('all');
                      }}
                    >
                      RESET FILTER
                    </BrutalButton>
                  )}
                  <BrutalButton
                    variant="yellow"
                    size="sm"
                    onClick={() => openCreateInInspector()}
                  >
                    <ImagePlus className="w-4 h-4" />
                    <span>UPLOAD FRAME</span>
                  </BrutalButton>
                </div>
              </BrutalCard>
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
                {filteredFrames.map((frame, index) => {
                  const isSelected = inspectorMode === 'edit' && selectedId === frame.id;
                  const isActive = frame.isActive !== false;

                  return (
                    <div
                      key={frame.id}
                      onClick={() => selectFrameIntoInspector(frame)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          selectFrameIntoInspector(frame);
                        }
                      }}
                      className={`rounded-[20px] p-3 transition-all cursor-pointer flex flex-col gap-2.5 ${
                        isSelected
                          ? 'bg-[#FFE5F1] brutal-border-thick shadow-[6px_6px_0px_#252936] -translate-x-[1px] -translate-y-[1px]'
                          : 'bg-[#FBF7F2] brutal-border brutal-shadow-sm hover:-translate-x-[1px] hover:-translate-y-[1px]'
                      } ${!isActive ? 'opacity-75' : ''}`}
                    >
                      <div className="flex gap-3 items-start">
                        <div className="w-[72px] shrink-0">
                          <FramePreview frame={frame} />
                        </div>

                        <div className="flex-1 min-w-0 flex flex-col gap-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-mono-meta text-[10px] font-bold text-[#252936]/70">
                              #{frame.sortOrder ?? index + 1}
                            </span>
                            <span
                              className={`px-1.5 py-0.5 rounded-md border-[1.5px] border-[#252936] font-mono-meta text-[9px] font-bold uppercase ${
                                isActive ? 'bg-[#35B7A5]' : 'bg-[#D5D6DA]'
                              }`}
                            >
                              {isActive ? 'AKTIF' : 'HIDDEN'}
                            </span>
                          </div>

                          <h3 className="font-display text-sm leading-tight uppercase truncate">
                            {frame.name}
                          </h3>
                          <p className="font-mono-meta text-[10px] text-[#252936]/80 uppercase truncate">
                            {frame.subtitle}
                          </p>

                          <div className="flex flex-wrap items-center gap-1 pt-0.5">
                            <span className="px-1.5 py-0.5 rounded bg-[#9B5DE5] text-[#FBF7F2] border-[1.5px] border-[#252936] font-mono-meta text-[9px] font-bold uppercase">
                              {frame.category}
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-[#F8C94A] border-[1.5px] border-[#252936] font-mono-meta text-[9px] font-bold">
                              {frame.photoCount} FOTO
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-[#F7F0E8] border-[1.5px] border-[#252936] font-mono-meta text-[9px] font-bold">
                              {(frame.slots ?? []).length} SLOT
                            </span>
                          </div>
                        </div>
                      </div>

                      <div
                        className="flex items-center justify-between gap-1 pt-2 border-t-[1.5px] border-[#252936]/20"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={busy || !canReorder || index === 0}
                            onClick={() => handleMove(index, -1)}
                            title="Naikkan urutan"
                            className="p-1 rounded-lg bg-[#F7F0E8] border-[1.5px] border-[#252936] disabled:opacity-35 cursor-pointer hover:bg-[#F8C94A]"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={busy || !canReorder || index === filteredFrames.length - 1}
                            onClick={() => handleMove(index, 1)}
                            title="Turunkan urutan"
                            className="p-1 rounded-lg bg-[#F7F0E8] border-[1.5px] border-[#252936] disabled:opacity-35 cursor-pointer hover:bg-[#F8C94A]"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleToggleActive(frame)}
                            title={isActive ? 'Sembunyikan dari booth' : 'Tampilkan di booth'}
                            className="px-2 py-1 rounded-lg bg-[#F7F0E8] border-[1.5px] border-[#252936] font-mono-meta text-[9px] font-bold uppercase inline-flex items-center gap-1 cursor-pointer hover:bg-[#35B7A5]"
                          >
                            {isActive ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                            <span>{isActive ? 'HIDE' : 'SHOW'}</span>
                          </button>

                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => openCreateInInspector(frame)}
                            title="Duplikat frame"
                            className="p-1 rounded-lg bg-[#F7F0E8] border-[1.5px] border-[#252936] cursor-pointer hover:bg-[#F8C94A]"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <BrutalCard shadowSize="md" className="overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#F8C94A] border-b-[2.5px] border-[#252936] font-mono-meta text-[10px] font-bold uppercase">
                        <th className="py-2.5 px-3">#</th>
                        <th className="py-2.5 px-3">NAMA FRAME</th>
                        <th className="py-2.5 px-3">KATEGORI</th>
                        <th className="py-2.5 px-3">SUBTITLE</th>
                        <th className="py-2.5 px-3">JUMLAH FOTO</th>
                        <th className="py-2.5 px-3">STATUS</th>
                        <th className="py-2.5 px-3 text-right">AKSI</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredFrames.map((frame, index) => {
                        const isSelected = inspectorMode === 'edit' && selectedId === frame.id;
                        const isActive = frame.isActive !== false;

                        return (
                          <tr
                            key={frame.id}
                            onClick={() => selectFrameIntoInspector(frame)}
                            className={`border-b-[1.5px] border-[#252936]/25 cursor-pointer transition-colors ${
                              isSelected ? 'bg-[#FFE5F1]' : 'hover:bg-[#F7F0E8]'
                            }`}
                          >
                            <td className="py-2.5 px-3 font-mono-meta text-xs font-bold">
                              {frame.sortOrder ?? index + 1}
                            </td>
                            <td className="py-2.5 px-3">
                              <div className="flex items-center gap-2.5">
                                {frame.imageUrl && (
                                  <img
                                    src={frame.imageUrl}
                                    alt={frame.name}
                                    className="w-8 h-10 object-contain rounded border border-[#252936] bg-[#C6C5C9] shrink-0"
                                  />
                                )}
                                <div className="min-w-0">
                                  <div className="font-display text-xs uppercase truncate">
                                    {frame.name}
                                  </div>
                                  <div className="font-mono-meta text-[10px] text-[#252936]/70 truncate">
                                    {frame.id}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="py-2.5 px-3">
                              <span className="px-2 py-0.5 rounded bg-[#9B5DE5] text-[#FBF7F2] border-[1.5px] border-[#252936] font-mono-meta text-[9px] font-bold uppercase">
                                {frame.category}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 font-mono-meta text-[10px] uppercase">
                              {frame.subtitle}
                            </td>
                            <td className="py-2.5 px-3 font-mono-meta text-xs font-bold whitespace-nowrap">
                              {frame.photoCount} FOTO
                            </td>
                            <td
                              className="py-2.5 px-3"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleToggleActive(frame)}
                                className={`px-2 py-0.5 rounded-lg border-[1.5px] border-[#252936] font-mono-meta text-[9px] font-bold uppercase cursor-pointer ${
                                  isActive ? 'bg-[#35B7A5]' : 'bg-[#D5D6DA]'
                                }`}
                              >
                                {isActive ? 'AKTIF' : 'HIDDEN'}
                              </button>
                            </td>
                            <td
                              className="py-2.5 px-3 text-right"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={busy || !canReorder || index === 0}
                                  onClick={() => handleMove(index, -1)}
                                  className="p-1 rounded bg-[#F7F0E8] border-[1.5px] border-[#252936] disabled:opacity-35 cursor-pointer"
                                >
                                  <ArrowUp className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  disabled={
                                    busy || !canReorder || index === filteredFrames.length - 1
                                  }
                                  onClick={() => handleMove(index, 1)}
                                  className="p-1 rounded bg-[#F7F0E8] border-[1.5px] border-[#252936] disabled:opacity-35 cursor-pointer"
                                >
                                  <ArrowDown className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => openCreateInInspector(frame)}
                                  className="p-1 rounded bg-[#F7F0E8] border-[1.5px] border-[#252936] cursor-pointer"
                                >
                                  <Copy className="w-3 h-3" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </BrutalCard>
            )}
          </div>

          {/* Right: Sticky Inspector */}
          <div ref={inspectorRef} className="lg:col-span-5 lg:sticky lg:top-5">
            <FrameInspectorPanel
              mode={inspectorMode}
              editingFrame={editingFrame}
              form={form}
              previewFrame={previewFrame}
              isDirty={isDirty}
              busy={busy}
              processingImage={processingImage}
              confirmDelete={confirmDelete}
              hasCustomImageLoaded={hasCustomImageLoaded}
              onChange={(updater) => setForm(updater)}
              onUploadImageFile={handleUploadImageFile}
              onLoadSampleImage={handleLoadSampleImage}
              onReprocessChroma={handleReprocessChroma}
              onSubmit={handleSubmit}
              onStartCreate={() => openCreateInInspector()}
              onDuplicate={() =>
                editingFrame && openCreateInInspector(editingFrame)
              }
              onRevert={() => {
                setForm(baselineForm);
                setConfirmDelete(false);
                clearPendingBuffers();
              }}
              onRequestDelete={setConfirmDelete}
              onConfirmDelete={handleDeleteSelected}
            />
          </div>
        </section>
      </div>
    </div>
  );
};
