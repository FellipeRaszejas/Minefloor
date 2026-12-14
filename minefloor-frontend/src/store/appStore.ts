import { create } from 'zustand';
import { fetchDaily, fetchHealth, type Daily } from '../api/client';

export type ApiStatus = 'checking' | 'online' | 'offline';

interface AppState {
  apiStatus: ApiStatus;
  daily: Daily | null;
  bootstrap: () => Promise<void>;
}

export const useAppStore = create<AppState>((set) => ({
  apiStatus: 'checking',
  daily: null,
  bootstrap: async () => {
    const [online, daily] = await Promise.all([fetchHealth(), fetchDaily()]);
    set({ apiStatus: online ? 'online' : 'offline', daily });
  },
}));
