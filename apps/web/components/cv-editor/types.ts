import type { CvData } from "@cv/shared";

export type SectionKey =
  | "summary"
  | "experience"
  | "education"
  | "skills"
  | "projects"
  | "certifications";

export interface SectionPanelProps {
  cv: CvData;
  activeSection: SectionKey;
  editingEntryId: string | null;
  setEditingEntryId: (id: string | null) => void;
  onChangeSection: (section: SectionKey | null) => void;
  onChangeCv: (next: CvData) => void;
  onSaveChanges: () => void;
  moveExperience: (index: number, direction: -1 | 1) => void;
}
