export const ADVENTURE_TYPES = [
  { value: 'motorbike',   label: 'Motorbike',    icon: '🏍️' },
  { value: 'bicycle',     label: 'Bicycle',      icon: '🚴' },
  { value: 'backpacking', label: 'Backpacking',  icon: '🎒' },
  { value: 'by-foot',     label: 'By Foot',      icon: '🥾' },
  { value: 'car',         label: 'Car',          icon: '🚗' },
  { value: 'sailing',     label: 'Sailing',      icon: '⛵' },
  { value: 'kayak',       label: 'Kayak / Canoe',icon: '🛶' },
  { value: 'mixed',       label: 'Mixed',        icon: '🗺️' },
];

export function getType(value) {
  return ADVENTURE_TYPES.find(t => t.value === value) || null;
}
