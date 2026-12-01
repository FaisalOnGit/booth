import path from 'node:path';
import type { CreateFramePayload, FrameSlot } from './types.ts';

export interface SeedFrameEntry extends Omit<CreateFramePayload, 'imageUrl' | 'sourceImageUrl'> {
  id: string;
  category: string;
  sortOrder: number;
  slots: FrameSlot[];
  overlayDiskPath: string;
  sourceDiskPath: string;
}

export const DEFAULT_SEED_FRAMES: SeedFrameEntry[] = [
  {
    id: 'cyber-greenscreen-4shot',
    name: 'Cyber Grid 4P',
    subtitle: '4 SHOTS • CHROMA 2x2 GRID',
    category: 'y2k',
    photoCount: 4,
    chromaEnabled: true,
    chromaTolerance: 45,
    imageWidth: 1080,
    imageHeight: 1440,
    slots: [
      { id: 'slot-1', x: 0.0589, y: 0.1132, width: 0.4214, height: 0.3214 },
      { id: 'slot-2', x: 0.5197, y: 0.1132, width: 0.4243, height: 0.3214 },
      { id: 'slot-3', x: 0.0589, y: 0.4632, width: 0.4214, height: 0.3192 },
      { id: 'slot-4', x: 0.5197, y: 0.4632, width: 0.4243, height: 0.3192 },
    ],
    overlayDiskPath: path.resolve(
      process.cwd(),
      'server',
      'defaults',
      'cyber-greenscreen-4shot.overlay.png'
    ),
    sourceDiskPath: path.resolve(
      process.cwd(),
      'public',
      'samples',
      'cyber-greenscreen-4shot.png'
    ),
    isActive: true,
    sortOrder: 1,
  },
  {
    id: 'brutal-chroma-sample',
    name: 'Brutal Chroma 3P',
    subtitle: '3 SHOTS • CHROMA STRIP',
    category: 'classic',
    photoCount: 3,
    chromaEnabled: true,
    chromaTolerance: 45,
    imageWidth: 900,
    imageHeight: 1620,
    slots: [
      { id: 'slot-1', x: 0.08, y: 0.1023, width: 0.8438, height: 0.241 },
      { id: 'slot-2', x: 0.08, y: 0.3676, width: 0.8438, height: 0.241 },
      { id: 'slot-3', x: 0.08, y: 0.6328, width: 0.8438, height: 0.2431 },
    ],
    overlayDiskPath: path.resolve(
      process.cwd(),
      'server',
      'defaults',
      'brutal-chroma-sample.overlay.png'
    ),
    sourceDiskPath: path.resolve(
      process.cwd(),
      'public',
      'samples',
      'brutal-chroma-sample.png'
    ),
    isActive: true,
    sortOrder: 2,
  },
];
