import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { demoTrips, type Trip } from '@/data/trips';
const storageKey = 'travelmate-trips-v1';
type TripState = { trips: Trip[]; hydrated: boolean; hydrate: () => Promise<void>; addTrip: (destination: string, startDate: string, endDate: string) => void };
export const useTrips = create<TripState>()((set, get) => ({
  trips: demoTrips,
  hydrated: false,
  hydrate: async () => {
    try {
      const saved = await AsyncStorage.getItem(storageKey);
      if (saved) {
        const trips = JSON.parse(saved) as Trip[];
        if (Array.isArray(trips)) set({ trips });
      }
    } catch (error) {
      console.warn('Could not restore saved trips.', error);
    } finally {
      set({ hydrated: true });
    }
  },
  addTrip: (destination, startDate, endDate) => {
    const trips = [{ id: `${Date.now()}`, destination, country: 'To be confirmed', startDate, endDate, image: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80', label: 'UPCOMING' }, ...get().trips];
    set({ trips });
    void AsyncStorage.setItem(storageKey, JSON.stringify(trips)).catch((error: unknown) => console.warn('Could not save trip.', error));
  },
}));
