import type { DocumentBundle, Profile } from "@/lib/types";

const PROFILE_KEY = "tailorcv_profile";
const DOCUMENTS_KEY = "tailorcv_documents";

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof localStorage !== "undefined";
}

export function loadProfile(): Profile | null {
  if (!canUseStorage()) return null;
  const raw = localStorage.getItem(PROFILE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Profile;
  } catch {
    return null;
  }
}

export function saveProfile(profile: Profile): void {
  if (!canUseStorage()) return;
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

export function loadDocuments(): DocumentBundle[] {
  if (!canUseStorage()) return [];
  const raw = localStorage.getItem(DOCUMENTS_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as DocumentBundle[];
  } catch {
    return [];
  }
}

export function saveDocument(document: DocumentBundle): void {
  if (!canUseStorage()) return;
  const existing = loadDocuments().filter((item) => item.id !== document.id);
  localStorage.setItem(DOCUMENTS_KEY, JSON.stringify([document, ...existing]));
}

export function getDocument(id: string): DocumentBundle | null {
  return loadDocuments().find((item) => item.id === id) ?? null;
}

export function deleteDocument(id: string): void {
  if (!canUseStorage()) return;
  const next = loadDocuments().filter((item) => item.id !== id);
  localStorage.setItem(DOCUMENTS_KEY, JSON.stringify(next));
}
