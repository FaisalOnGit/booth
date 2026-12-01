export interface SampleGreenscreenItem {
  label: string;
  name: string;
  subtitle: string;
  sampleUrl: string;
  downloadName: string;
}

export const SAMPLE_GREENSCREEN_FRAMES: SampleGreenscreenItem[] = [
  {
    label: 'CONTOH 2x2 (4P)',
    name: 'Cyber Grid 4P',
    subtitle: '4 SHOTS • CHROMA 2x2 GRID',
    sampleUrl: '/samples/cyber-greenscreen-4shot.png',
    downloadName: 'cyber-greenscreen-4shot.png',
  },
  {
    label: 'CONTOH STRIP (3P)',
    name: 'Brutal Chroma 3P',
    subtitle: '3 SHOTS • CHROMA STRIP',
    sampleUrl: '/samples/brutal-chroma-sample.png',
    downloadName: 'brutal-chroma-sample.png',
  },
];
