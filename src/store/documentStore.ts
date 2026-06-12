import { create } from 'zustand';

interface DocumentState {
  /** The current JSON document text, shared across views. */
  text: string;
  setText: (text: string) => void;
}

export const useDocumentStore = create<DocumentState>((set) => ({
  text: '',
  setText: (text) => set({ text }),
}));
