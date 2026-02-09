import { create } from 'zustand';

interface ShiftState {
  nearbyShifts: any[];
  myShifts: any[];
  myPosts: any[];
  selectedShift: any | null;
  isLoading: boolean;
  filters: {
    radiusKm: number;
    minPay: number;
    skillIds: string[];
  };
  setNearbyShifts: (shifts: any[]) => void;
  setMyShifts: (shifts: any[]) => void;
  setMyPosts: (posts: any[]) => void;
  setSelectedShift: (shift: any | null) => void;
  setLoading: (loading: boolean) => void;
  setFilters: (filters: Partial<ShiftState['filters']>) => void;
}

export const useShiftStore = create<ShiftState>((set) => ({
  nearbyShifts: [],
  myShifts: [],
  myPosts: [],
  selectedShift: null,
  isLoading: false,
  filters: {
    radiusKm: 25,
    minPay: 0,
    skillIds: [],
  },

  setNearbyShifts: (shifts) => set({ nearbyShifts: shifts }),
  setMyShifts: (shifts) => set({ myShifts: shifts }),
  setMyPosts: (posts) => set({ myPosts: posts }),
  setSelectedShift: (shift) => set({ selectedShift: shift }),
  setLoading: (isLoading) => set({ isLoading }),
  setFilters: (filters) =>
    set((state) => ({ filters: { ...state.filters, ...filters } })),
}));
