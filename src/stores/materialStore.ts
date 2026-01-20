import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Material } from "@/types/material";

interface MaterialStore {
  materials: Material[];

  // Actions
  addMaterial: (material: Omit<Material, "id" | "uploadedAt">) => Material;
  updateMaterial: (id: string, updates: Partial<Material>) => void;
  deleteMaterial: (id: string) => void;
  getMaterial: (id: string) => Material | undefined;
}

export const useMaterialStore = create<MaterialStore>()(
  persist(
    (set, get) => ({
      materials: [],

      addMaterial: (material) => {
        const newMaterial: Material = {
          ...material,
          id: `material-${Date.now()}`,
          uploadedAt: new Date(),
        };

        set((state) => ({
          materials: [...state.materials, newMaterial],
        }));

        return newMaterial;
      },

      updateMaterial: (id, updates) => {
        set((state) => ({
          materials: state.materials.map((m) =>
            m.id === id ? { ...m, ...updates } : m
          ),
        }));
      },

      deleteMaterial: (id) => {
        set((state) => ({
          materials: state.materials.filter((m) => m.id !== id),
        }));
      },

      getMaterial: (id) => {
        return get().materials.find((m) => m.id === id);
      },
    }),
    {
      name: "dost-materials",
    }
  )
);
