export interface FrameSlot {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  borderRadius?: number;
}

export interface FrameRecord {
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
  createdAt: string;
  updatedAt: string;
}

export interface CreateFramePayload {
  id?: string;
  name: string;
  subtitle?: string;
  category?: string;
  photoCount: number;
  imageUrl: string;
  sourceImageUrl?: string;
  chromaEnabled?: boolean;
  chromaTolerance?: number;
  slots?: FrameSlot[];
  imageWidth?: number;
  imageHeight?: number;
  isActive?: boolean;
  sortOrder?: number;
}

export type UpdateFramePayload = Partial<Omit<CreateFramePayload, 'id'>>;
