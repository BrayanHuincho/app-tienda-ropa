import { create } from 'zustand';

export const useOrderNote = create<{ note: string; setNote: (n: string) => void }>()((set) => ({
  note: '',
  setNote: (note) => set({ note }),
}));
