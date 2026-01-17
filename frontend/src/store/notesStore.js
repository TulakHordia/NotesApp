import { create } from 'zustand';

export const useNotesStore = create((set) => ({
  notes: [],
  currentNote: null,
  notebooks: [],
  currentNotebook: null,

  setNotes: (notes) => set({ notes }),
  setCurrentNote: (note) => set({ currentNote: note }),
  setNotebooks: (notebooks) => set({ notebooks }),
  setCurrentNotebook: (notebook) => set({ currentNotebook: notebook }),

  addNote: (note) => set((state) => ({ notes: [note, ...state.notes] })),
  updateNote: (id, updates) => set((state) => ({
    notes: state.notes.map((n) => (n.id === id ? { ...n, ...updates } : n)),
    currentNote: state.currentNote?.id === id ? { ...state.currentNote, ...updates } : state.currentNote,
  })),
  deleteNote: (id) => set((state) => ({
    notes: state.notes.filter((n) => n.id !== id),
    currentNote: state.currentNote?.id === id ? null : state.currentNote,
  })),

  addNotebook: (notebook) => set((state) => ({ notebooks: [...state.notebooks, notebook] })),
  updateNotebook: (id, updates) => set((state) => ({
    notebooks: state.notebooks.map((n) => (n.id === id ? { ...n, ...updates } : n)),
  })),
  deleteNotebook: (id) => set((state) => ({
    notebooks: state.notebooks.filter((n) => n.id !== id),
  })),
}));
