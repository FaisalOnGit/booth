export const PRESET_CATEGORIES: string[] = [
  'classic',
  'y2k',
  'film',
  'cute',
  'party',
  'minimal',
];

export interface SampleGreenscreenItem {
  label: string;
  name: string;
  subtitle: string;
  category: string;
  sampleUrl: string;
  downloadName: string;
}

export const SAMPLE_GREENSCREEN_FRAMES: SampleGreenscreenItem[] = [
  {
    label: 'CONTOH 2x2 (4P)',
    name: 'Cyber Grid 4P',
    subtitle: '4 SHOTS • CHROMA 2x2 GRID',
    category: 'y2k',
    sampleUrl: '/samples/cyber-greenscreen-4shot.png',
    downloadName: 'cyber-greenscreen-4shot.png',
  },
  {
    label: 'CONTOH STRIP (3P)',
    name: 'Brutal Chroma 3P',
    subtitle: '3 SHOTS • CHROMA STRIP',
    category: 'classic',
    sampleUrl: '/samples/brutal-chroma-sample.png',
    downloadName: 'brutal-chroma-sample.png',
  },
];
