import { create } from "zustand";
import { persist } from "zustand/middleware";

interface Document {
  id: string;
  name: string;
  file_type: string;
  page_count: number;
  status: string;
  created_at: string;
}

interface StudyStore {
  selectedDocIds: string[];
  documents: Document[];
  setDocuments: (docs: Document[]) => void;
  toggleDocSelection: (id: string) => void;
  selectAllDocs: () => void;
  clearSelection: () => void;
}

export const useStudyStore = create<StudyStore>()(
  persist(
    (set, get) => ({
      selectedDocIds: [],
      documents: [],
      setDocuments: (docs) => set({ documents: docs }),
      toggleDocSelection: (id) => {
        const current = get().selectedDocIds;
        if (current.includes(id)) {
          set({ selectedDocIds: current.filter((d) => d !== id) });
        } else {
          set({ selectedDocIds: [...current, id] });
        }
      },
      selectAllDocs: () =>
        set({ selectedDocIds: get().documents.map((d) => d.id) }),
      clearSelection: () => set({ selectedDocIds: [] }),
    }),
    { name: "study-store" }
  )
);
