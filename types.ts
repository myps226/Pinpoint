
export interface PinNote {
  id: string;
  pinId: string;
  text: string;
  updatedAt: number;
}

export interface Pin {
  id: string;
  projectId: string;
  xPercent: number; // 0 to 100
  yPercent: number; // 0 to 100
  emoji: string;
  note?: PinNote;
}

export interface Project {
  id: string;
  title: string;
  createdAt: number;
  imageUrl: string; // base64 or object URL
}

export interface AppState {
  projects: Project[];
  pins: Pin[];
  activeProjectId: string | null;
}
