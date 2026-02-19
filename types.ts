
export interface Medicine {
  id: string;
  name: string;
  indication: string;
  category: string;
  brands: string[];
  mechanism: string;
  commonDose?: string;
  sideEffects?: string[];
  imageUrl?: string;  // For real medicine photos
  videoUrl?: string;  // For AI generated simulation videos
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}
