import { create } from 'zustand';
import { Chapter } from '../types';

export interface User {
  id: string;
  username: string;
  name: string;
  grade: string;
  isAdmin: boolean;
}

interface AppState {
  user: User | null;
  currentChapter: Chapter | null;
  unlockedChapters: string[];
  
  setUser: (user: User | null) => void;
  setCurrentChapter: (chapter: Chapter | null) => void;
  unlockChapter: (chapterId: string) => void;
  logout: () => void;
}

export const useStore = create<AppState>((set) => ({
  user: null,
  currentChapter: null,
  unlockedChapters: [],
  
  setUser: (user) => set({ user }),
  setCurrentChapter: (chapter) => set({ currentChapter: chapter }),
  unlockChapter: (chapterId) => 
    set((state) => ({ 
      unlockedChapters: [...state.unlockedChapters, chapterId] 
    })),
  logout: () => set({ user: null, currentChapter: null, unlockedChapters: [] }),
}));
