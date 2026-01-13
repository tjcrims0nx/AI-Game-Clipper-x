
export interface Scene {
  timestamp: string;
  action: string;
  music: string;
  effects: string;
}

export interface HighlightScript {
  title: string;
  summary: string;
  scenes: Scene[];
}

export interface TrimPoints {
  start: number;
  end: number;
}

export interface VideoEffect {
  brightness: number;
  contrast: number;
  saturation: number;
  blur: number;
}

export interface TextOverlay {
  id: string;
  text: string;
  x: number;
  y: number;
  fontSize: number;
  color: string;
  timestamp: number;
  duration: number;
}

export interface ClipEditorState {
  trimPoints: TrimPoints;
  effects: VideoEffect;
  textOverlays: TextOverlay[];
  currentTime: number;
  duration: number;
  isPlaying: boolean;
}
