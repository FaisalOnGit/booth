export interface StickerDecoration {
  id: string;
  label: string;
  color: string;
}

export const BOOTH_STICKERS: StickerDecoration[] = [
  { id: 'pink-starburst', label: 'Starburst', color: '#F05A9D' },
  { id: 'yellow-smiley', label: 'Smiley', color: '#F8C94A' },
  { id: 'teal-arch', label: 'Teal Arch', color: '#35B7A5' },
  { id: 'purple-sparkle', label: 'Sparkle', color: '#9B5DE5' },
  { id: 'blue-bubble', label: 'Say Cheese', color: '#6EA8FF' },
];
