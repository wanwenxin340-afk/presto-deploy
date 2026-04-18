export interface SlideElement {
  id: string;
  type: 'text' | 'image' | 'video' | 'code';
  size: { width: number; height: number }; // Percentage 0-100
  position: { x: number; y: number }; // Percentage 0-100
  content: Record<string, unknown>; // Specific to element type
}

export interface Slide {
  id: string;
  elements: SlideElement[];
  background?: string;
  backgroundType?: 'solid' | 'gradient' | 'image';
}

export interface Presentation {
  id: string;
  name: string;
  description?: string;
  thumbnail?: string;
  slides: Slide[];
  defaultBackground?: string;
  defaultBackgroundType?: 'solid' | 'gradient' | 'image';
  history?: { timestamp: string; slides: Slide[] }[];
  lastHistorySave?: string;
  createdAt: string;
}
