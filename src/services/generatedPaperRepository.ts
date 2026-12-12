import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db } from '../firebase';
import {
  getNativeCurrentAuthUser,
  hasNativeFirebaseBridge,
  invokeNativeBridgeCall,
} from './nativeFirebaseBridge';
import type {
  CustomPaperSelectionItem,
  PaperMetadata,
  PaperMode,
  PaperSubjectId,
  SavedGeneratedPaper,
} from '../data/paperBank/types';

const COLLECTION_NAME = 'generated_papers';
const LOCAL_CACHE_PREFIX = 'std10_generated_papers_cache_v1_';

interface StoredPaperPayload {
  selections?: Record<string, string>;
  customItems?: CustomPaperSelectionItem[];
  standardLabel?: string;
}

interface RawNativePaperRow {
  id: string;
  userId: string;
  subjectId: string;
  mode: string;
  totalMarks: number;
  questionCount: number;
  schoolName: string;
  examName: string;
  examDate: string;
  examTime: string;
  showYearTags: boolean;
  payloadJson: string;
  createdAtMs: number;
  updatedAtMs: number;
}

function getActiveUid(uidHint?: string): string {
  const hint = uidHint?.trim();
  if (hint) return hint;
  if (hasNativeFirebaseBridge()) {
    const nativeUser = getNativeCurrentAuthUser();
    if (nativeUser?.uid) return nativeUser.uid;
  }
  return auth?.currentUser?.uid ?? '';
}

function cacheKeyForUid(uid: string): string {
  return `${LOCAL_CACHE_PREFIX}${uid || 'anon'}`;
}

function normalizeSubjectId(raw: string): PaperSubjectId {
  if (
    raw === 'science' ||
    raw === 'social_science' ||
    raw === 'maths' ||
    raw === 'gujarati' ||
    raw === 'english' ||
    raw === 'hindi' ||
    raw === 'sanskrit' ||
    raw === 'tst_paper_1' ||
    raw === 'tst_paper_2'
  ) {
    return raw;
  }
  return 'maths';
}

function normalizePaperMode(raw: string): PaperMode {
  return raw === 'custom_marks' ? 'custom_marks' : 'board_80';
}

function parsePayloadJson(raw: string): StoredPaperPayload {
  try {
    const parsed = JSON.parse(raw) as StoredPaperPayload;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function deserializePaperRow(row: RawNativePaperRow): SavedGeneratedPaper {
  const payload = parsePayloadJson(row.payloadJson || '{}');
  const totalMarks = Math.max(1, Number(row.totalMarks) || 80);
  const metadata: PaperMetadata = {
    schoolName: row.schoolName || '',
    examName: row.examName || '',
    examDate: row.examDate || '',
    examTime: row.examTime || '3 કલાક',
    standardLabel: payload.standardLabel || 'ધોરણ - 10',
    totalMarks: String(totalMarks),
    showYearTags: Boolean(row.showYearTags),
  };

  return {
    id: row.id,
    userId: row.userId,
    subjectId: normalizeSubjectId(row.subjectId),
    mode: normalizePaperMode(row.mode),
    totalMarks,
    questionCount: Math.max(1, Number(row.questionCount) || 1),
    metadata,
    selections: payload.selections && typeof payload.selections === 'object' ? payload.selections : {},
    customItems: Array.isArray(payload.customItems) ? payload.customItems : [],
    createdAtMs: Number(row.createdAtMs) || 0,
    updatedAtMs: Number(row.updatedAtMs) || Number(row.createdAtMs) || 0,
  };
}

function sortPapersNewestFirst(papers: SavedGeneratedPaper[]): SavedGeneratedPaper[] {
  return [...papers].sort((a, b) => (b.updatedAtMs || b.createdAtMs) - (a.updatedAtMs || a.createdAtMs));
}

export function loadCachedGeneratedPapers(uidHint?: string): SavedGeneratedPaper[] {
  const uid = getActiveUid(uidHint);
  if (!uid || typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(cacheKeyForUid(uid));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedGeneratedPaper[];
    if (!Array.isArray(parsed)) return [];
    return sortPapersNewestFirst(parsed.filter((item) => item && typeof item.id === 'string'));
  } catch {
    return [];
  }
}

function writeCachedGeneratedPapers(uid: string, papers: SavedGeneratedPaper[]): void {
  if (!uid || typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(cacheKeyForUid(uid), JSON.stringify(sortPapersNewestFirst(papers).slice(0, 60)));
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchMyGeneratedPapers(uidHint?: string): Promise<SavedGeneratedPaper[]> {
  const uid = getActiveUid(uidHint);
  if (!uid) return [];

  if (hasNativeFirebaseBridge() && window.AndroidFirebaseBridge?.fetchGeneratedPapers) {
    try {
      const rawJson = await invokeNativeBridgeCall<string>(
        (callId) => window.AndroidFirebaseBridge?.fetchGeneratedPapers?.(callId),
        15_000
      );
      const parsed = JSON.parse(rawJson || '[]') as RawNativePaperRow[];
      const papers = sortPapersNewestFirst(parsed.map(deserializePaperRow));
      writeCachedGeneratedPapers(uid, papers);
      return papers;
    } catch {
      return loadCachedGeneratedPapers(uid);
    }
  }

  if (db) {
    try {
      const q = query(collection(db, COLLECTION_NAME), where('userId', '==', uid));
      const snap = await getDocs(q);
      const rows: SavedGeneratedPaper[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        const createdAt = d.createdAt instanceof Timestamp ? d.createdAt.toMillis() : 0;
        const updatedAt = d.updatedAt instanceof Timestamp ? d.updatedAt.toMillis() : createdAt;
        return deserializePaperRow({
          id: docSnap.id,
          userId: String(d.userId ?? uid),
          subjectId: String(d.subjectId ?? 'maths'),
          mode: String(d.mode ?? 'board_80'),
          totalMarks: Number(d.totalMarks ?? 80),
          questionCount: Number(d.questionCount ?? 1),
          schoolName: String(d.schoolName ?? ''),
          examName: String(d.examName ?? ''),
          examDate: String(d.examDate ?? ''),
          examTime: String(d.examTime ?? '3 કલાક'),
          showYearTags: Boolean(d.showYearTags),
          payloadJson: String(d.payloadJson ?? '{}'),
          createdAtMs: createdAt,
          updatedAtMs: updatedAt,
        });
      });
      const sorted = sortPapersNewestFirst(rows);
      writeCachedGeneratedPapers(uid, sorted);
      return sorted;
    } catch {
      return loadCachedGeneratedPapers(uid);
    }
  }

  return loadCachedGeneratedPapers(uid);
}

export interface SaveGeneratedPaperInput {
  id?: string;
  isUpdate?: boolean;
  uidHint?: string;
  subjectId: PaperSubjectId;
  mode: PaperMode;
  totalMarks: number;
  questionCount: number;
  metadata: PaperMetadata;
  selections: Record<string, string>;
  customItems: CustomPaperSelectionItem[];
}

export async function saveGeneratedPaper(
  input: SaveGeneratedPaperInput
): Promise<SavedGeneratedPaper> {
  const uid = getActiveUid(input.uidHint);
  const now = Date.now();
  const paperId = (input.id?.trim() || `paper_${now}_${Math.random().toString(36).slice(2, 7)}`)
    .replace(/[^a-zA-Z0-9_-]/g, '_');

  const payloadString = JSON.stringify({
    selections: input.mode === 'board_80' ? input.selections : {},
    customItems: input.mode === 'custom_marks' ? input.customItems : [],
    standardLabel: input.metadata.standardLabel || 'ધોરણ - 10',
  } satisfies StoredPaperPayload);

  const clampedMarks = Math.min(250, Math.max(1, Math.round(input.totalMarks)));
  const clampedCount = Math.min(150, Math.max(1, Math.round(input.questionCount)));

  const record: SavedGeneratedPaper = {
    id: paperId,
    userId: uid,
    subjectId: input.subjectId,
    mode: input.mode,
    totalMarks: clampedMarks,
    questionCount: clampedCount,
    metadata: {
      ...input.metadata,
      totalMarks: String(clampedMarks),
    },
    selections: input.mode === 'board_80' ? { ...input.selections } : {},
    customItems: input.mode === 'custom_marks' ? [...input.customItems] : [],
    createdAtMs: now,
    updatedAtMs: now,
  };

  const upsertCache = (saved: SavedGeneratedPaper) => {
    if (!uid) return;
    const existing = loadCachedGeneratedPapers(uid);
    const prev = existing.find((item) => item.id === saved.id);
    const merged: SavedGeneratedPaper = prev
      ? { ...saved, createdAtMs: prev.createdAtMs || saved.createdAtMs }
      : saved;
    writeCachedGeneratedPapers(
      uid,
      [merged, ...existing.filter((item) => item.id !== saved.id)]
    );
  };

  if (uid && hasNativeFirebaseBridge() && window.AndroidFirebaseBridge?.saveGeneratedPaper) {
    const wirePayload = (isUpdate: boolean) =>
      JSON.stringify({
        id: paperId,
        isUpdate,
        subjectId: record.subjectId,
        mode: record.mode,
        totalMarks: record.totalMarks,
        questionCount: record.questionCount,
        schoolName: record.metadata.schoolName.slice(0, 140),
        examName: record.metadata.examName.slice(0, 100),
        examDate: record.metadata.examDate.slice(0, 32),
        examTime: record.metadata.examTime.slice(0, 40),
        showYearTags: Boolean(record.metadata.showYearTags),
        payloadJson: payloadString.slice(0, 40_000),
      });

    try {
      await invokeNativeBridgeCall<string>(
        (callId) =>
          window.AndroidFirebaseBridge?.saveGeneratedPaper?.(
            callId,
            wirePayload(Boolean(input.isUpdate))
          ),
        15_000
      );
    } catch (err) {
      if (input.isUpdate) {
        await invokeNativeBridgeCall<string>(
          (callId) =>
            window.AndroidFirebaseBridge?.saveGeneratedPaper?.(callId, wirePayload(false)),
          15_000
        );
      } else {
        throw err;
      }
    }
    upsertCache(record);
    return record;
  }

  if (uid && db) {
    const ref = doc(db, COLLECTION_NAME, paperId);
    const baseData = {
      userId: uid,
      subjectId: record.subjectId,
      mode: record.mode,
      totalMarks: record.totalMarks,
      questionCount: record.questionCount,
      schoolName: record.metadata.schoolName.slice(0, 140),
      examName: record.metadata.examName.slice(0, 100),
      examDate: record.metadata.examDate.slice(0, 32),
      examTime: record.metadata.examTime.slice(0, 40),
      showYearTags: Boolean(record.metadata.showYearTags),
      payloadJson: payloadString.slice(0, 40_000),
      updatedAt: serverTimestamp(),
    };

    if (input.isUpdate) {
      try {
        await updateDoc(ref, baseData);
      } catch {
        await setDoc(ref, { ...baseData, createdAt: serverTimestamp() });
      }
    } else {
      await setDoc(ref, { ...baseData, createdAt: serverTimestamp() });
    }
    upsertCache(record);
    return record;
  }

  upsertCache(record);
  return record;
}

export async function deleteGeneratedPaper(
  paperId: string,
  uidHint?: string
): Promise<void> {
  const uid = getActiveUid(uidHint);
  const cleanId = paperId.trim();
  if (!cleanId) return;

  if (uid && hasNativeFirebaseBridge() && window.AndroidFirebaseBridge?.deleteGeneratedPaper) {
    await invokeNativeBridgeCall<string>(
      (callId) => window.AndroidFirebaseBridge?.deleteGeneratedPaper?.(callId, cleanId),
      15_000
    );
  } else if (uid && db) {
    await deleteDoc(doc(db, COLLECTION_NAME, cleanId));
  }

  if (uid) {
    const existing = loadCachedGeneratedPapers(uid);
    writeCachedGeneratedPapers(
      uid,
      existing.filter((item) => item.id !== cleanId)
    );
  }
}
