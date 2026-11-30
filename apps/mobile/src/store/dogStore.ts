import { create } from 'zustand';

export type DogProfile = {
  id: string;
  name: string;
  breed: string;
  age: string;
  sex: string;
  noseImageUri: string;
  createdAt: string;
};

export type LostReport = {
  id: string;
  dogId: string;
  dogName: string;
  lastSeen: string;
  notes: string;
  createdAt: string;
};

type DogState = {
  dogs: DogProfile[];
  lostReports: LostReport[];
  addDog: (dog: Omit<DogProfile, 'id' | 'createdAt'>) => void;
  addLostReport: (report: Omit<LostReport, 'id' | 'createdAt'>) => void;
};

export const useDogStore = create<DogState>((set) => ({
  dogs: [],
  lostReports: [],
  addDog: (dog) =>
    set((state) => ({
      dogs: [
        {
          ...dog,
          id: `${Date.now()}`,
          createdAt: new Date().toISOString(),
        },
        ...state.dogs,
      ],
    })),
  addLostReport: (report) =>
    set((state) => ({
      lostReports: [
        {
          ...report,
          id: `${Date.now()}`,
          createdAt: new Date().toISOString(),
        },
        ...state.lostReports,
      ],
    })),
}));
