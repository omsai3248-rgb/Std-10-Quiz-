import {
  isTstPracticeSubjectId,
  type QuizChapter,
  type QuizSubject,
  type QuizSubjectId,
  type SubjectId,
} from '../../types/models';
import { loadTstPracticeSubject } from './std9TstPractice';

export interface SubjectMeta {
  id: SubjectId;
  title: string;
  englishSubtitle: string;
  description: string;
  imageUrl: string;
  accentHex: string;
  chapterCount: number;
  questionCount: number;
}

export const std10SubjectMetas: SubjectMeta[] = [
  {
    id: 'maths',
    title: 'ગણિત',
    englishSubtitle: 'Mathematics • ધોરણ ૧૦',
    description: 'વાસ્તવિક સંખ્યાઓ, બહુપદી, સમીકરણ, ત્રિકોણમિતિ અને સંભાવના',
    imageUrl: '/images/img_subject_maths.jpg',
    accentHex: '#1D4ED8',
    chapterCount: 22,
    questionCount: 478,
  },
  {
    id: 'science',
    title: 'વિજ્ઞાન',
    englishSubtitle: 'Science • ધોરણ ૧૦',
    description: 'રસાયણશાસ્ત્ર, જૈવિક ક્રિયાઓ, પ્રકાશ અને વિદ્યુતના પ્રશ્નો',
    imageUrl: '/images/img_subject_science.jpg',
    accentHex: '#047857',
    chapterCount: 22,
    questionCount: 633,
  },
  {
    id: 'social_science',
    title: 'સામાજિક વિજ્ઞાન',
    englishSubtitle: 'Social Science • ધોરણ ૧૦',
    description: 'ભારતનો વારસો, ભૂગોળ, સંસાધનો, અર્થશાસ્ત્ર અને નાગરિક',
    imageUrl: '/images/img_subject_social.jpg',
    accentHex: '#B45309',
    chapterCount: 23,
    questionCount: 420,
  },
  {
    id: 'english',
    title: 'English',
    englishSubtitle: 'અંગ્રેજી (Second Language • 16) • ધોરણ ૧૦',
    description: 'Section A, C & D — True/False, Functions, Vocabulary, Indirect Narration, Conjunctions & Frame Questions',
    imageUrl: '/images/img_subject_english.jpg',
    accentHex: '#0F766E',
    chapterCount: 10,
    questionCount: 434,
  },
  {
    id: 'gujarati',
    title: 'ગુજરાતી',
    englishSubtitle: 'Gujarati (01 G) • ધોરણ ૧૦',
    description: 'વિભાગ A (ગદ્ય), વિભાગ B (પદ્ય) અને વિભાગ C (વ્યાકરણ) બોર્ડ + પાઠ્યપુસ્તક સંગ્રહ',
    imageUrl: '/images/img_subject_gujarati.jpg',
    accentHex: '#9D174D',
    chapterCount: 30,
    questionCount: 602,
  },
  {
    id: 'hindi',
    title: 'હિન્દી',
    englishSubtitle: 'Hindi (14 • द्वितीय भाषा) • ધોરણ ૧૦',
    description: 'વિભાગ A (ગદ્ય), વિભાગ B (પદ્ય) અને વિભાગ C (સંપૂર્ણ વ્યાકરણ) — બોર્ડ + પાઠ્યપુસ્તક પ્રશ્નબેંક',
    imageUrl: '/images/img_subject_hindi.jpg',
    accentHex: '#C2410C',
    chapterCount: 17,
    questionCount: 395,
  },
  {
    id: 'sanskrit',
    title: 'સંસ્કૃત',
    englishSubtitle: 'Sanskrit (17 • દ્વિતીય ભાષા) • ધોરણ ૧૦',
    description: 'વિભાગ A થી E : ગદ્ય-પદ્ય MCQ, નાટ્ય-સાહિત્ય જોડકાં, સંપૂર્ણ વ્યાકરણ, કથાનકક્રમ અને ગદ્યશુદ્ધિ',
    imageUrl: '/images/img_subject_sanskrit.jpg',
    accentHex: '#7C2D12',
    chapterCount: 20,
    questionCount: 335,
  },
];

const subjectCache = new Map<QuizSubjectId, QuizSubject>();
const inflightLoads = new Map<QuizSubjectId, Promise<QuizSubject>>();

async function loadChaptersForSubject(subjectId: SubjectId): Promise<QuizChapter[]> {
  switch (subjectId) {
    case 'maths': {
      const mod = await import('./mathsChapters');
      return mod.mathsChapters;
    }
    case 'science': {
      const mod = await import('./scienceChapters');
      return mod.scienceChapters;
    }
    case 'social_science': {
      const mod = await import('./socialChapters');
      return mod.socialChapters;
    }
    case 'english': {
      const mod = await import('./englishChapters');
      return mod.englishChapters;
    }
    case 'gujarati': {
      const mod = await import('./gujaratiChapters');
      return mod.gujaratiChapters;
    }
    case 'hindi': {
      const mod = await import('./hindiChapters');
      return mod.hindiChapters;
    }
    case 'sanskrit': {
      const mod = await import('./sanskritChapters');
      return mod.sanskritChapters;
    }
  }
}

export function getCachedSubject(subjectId: string): QuizSubject | undefined {
  return subjectCache.get(subjectId as QuizSubjectId);
}

export function getCachedChapter(subjectId: string, chapterId: string): QuizChapter | undefined {
  return subjectCache.get(subjectId as QuizSubjectId)?.chapters.find((c) => c.id === chapterId);
}

export async function loadSubjectWithChapters(subjectId: QuizSubjectId): Promise<QuizSubject> {
  const cached = subjectCache.get(subjectId);
  if (cached) return cached;

  const existingPromise = inflightLoads.get(subjectId);
  if (existingPromise) return existingPromise;

  if (isTstPracticeSubjectId(subjectId)) {
    const promise = loadTstPracticeSubject(subjectId)
      .then((subject) => {
        subjectCache.set(subjectId, subject);
        return subject;
      })
      .finally(() => {
        inflightLoads.delete(subjectId);
      });
    inflightLoads.set(subjectId, promise);
    return promise;
  }

  const meta = std10SubjectMetas.find((m) => m.id === subjectId);
  if (!meta) {
    throw new Error(`Unknown subject: ${subjectId}`);
  }

  const promise = loadChaptersForSubject(subjectId)
    .then((chapters) => {
      const subject: QuizSubject = {
        id: meta.id,
        title: meta.title,
        englishSubtitle: meta.englishSubtitle,
        description: meta.description,
        imageUrl: meta.imageUrl,
        accentHex: meta.accentHex,
        chapters,
      };
      subjectCache.set(subjectId, subject);
      return subject;
    })
    .finally(() => {
      inflightLoads.delete(subjectId);
    });

  inflightLoads.set(subjectId, promise);
  return promise;
}
