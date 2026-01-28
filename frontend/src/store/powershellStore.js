import { create } from 'zustand';

export const usePowershellStore = create((set) => ({
  scripts: [],
  currentScript: null,
  categories: [],
  selectedCategory: null,
  searchQuery: '',

  setScripts: (scripts) => set({ scripts }),
  setCurrentScript: (script) => set({ currentScript: script }),
  setCategories: (categories) => set({ categories }),
  setSelectedCategory: (category) => set({ selectedCategory: category }),
  setSearchQuery: (query) => set({ searchQuery: query }),

  addScript: (script) => set((state) => ({ scripts: [script, ...state.scripts] })),
  updateScript: (id, updates) => set((state) => ({
    scripts: state.scripts.map((s) => (s.id === id ? { ...s, ...updates } : s)),
    currentScript: state.currentScript?.id === id ? { ...state.currentScript, ...updates } : state.currentScript,
  })),
  deleteScript: (id) => set((state) => ({
    scripts: state.scripts.filter((s) => s.id !== id),
    currentScript: state.currentScript?.id === id ? null : state.currentScript,
  })),

  toggleFavorite: (id) => set((state) => ({
    scripts: state.scripts.map((s) =>
      s.id === id ? { ...s, is_favorite: !s.is_favorite } : s
    ),
  })),
}));
