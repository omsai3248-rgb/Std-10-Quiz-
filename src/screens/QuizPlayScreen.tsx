import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  LayoutGrid,
  Lightbulb,
  Sparkles,
  Timer,
  Trophy,
  Volume2,
  VolumeX,
  X,
  XCircle,
} from 'lucide-react';
import { useAdaptiveDisplay } from '../context/AdaptiveDisplayContext';
import { InteractiveDualChoiceCard } from '../components/InteractiveDualChoiceCard';
import {
  FillBlankSentenceCard,
  FillBlankWordChipsPanel,
} from '../components/InteractiveFillBlankCard';
import { InteractiveMatchingCard } from '../components/InteractiveMatchingCard';
import { MathRichText } from '../components/MathRichText';
import { MatchingTableCard, parseMatchingPairQuestion } from '../components/MatchingTableCard';
import { PolynomialGraphCard } from '../components/PolynomialGraphCard';
import {
  TapToFillControlsPanel,
  TapToFillParagraphCard,
  getExpectedBlankAnswers,
  isBlankAnswerCorrect,
  isTapFillQuestion,
} from '../components/TapToFillQuizCard';
import { quizAudioPlayer } from '../services/audioPlayer';
import { buildInteractiveChapterQuestions } from '../utils/interactiveQuestionParser';
import { useAndroidBackHandler } from '../utils/androidBack';
import { computeQuizResponsiveMetrics } from '../utils/quizResponsive';
import {
  PRICE_TST_QUIZ_BUNDLE,
  type QuizChapter,
  type QuizQuestion,
  type QuizSubject,
} from '../types/models';

const LETTER_PREFIX_REGEX = /^\([A-D]\)\s+/;
const POSITIONAL_TAIL_OPTION_REGEX =
  /(આપેલ\s*(તમામ|બંને|બધા|પૈકી\s*કોઈ\s*નહીં)|ઉપરના\s*(તમામ|બધા|બંને)|(?:^|\s)(?:A|a|B|b)\s*(?:અને|,)\s*(?:B|b|C|c)|માત્ર\s*(?:A|B|C)|એક\s*પણ\s*નહીં|એકપણ\s*નહીં|ત્રણેયમાંથી\s*એક\s*પણ\s*નહીં|Both\s*\(?[A-D]\)?|All\s+of\s+the\s+above|None\s+of\s+the\s+above|Neither\s+True\s+nor\s+False)/i;

function shuffleQuestionOptions(question: QuizQuestion): QuizQuestion {
  if (
    isTapFillQuestion(question) ||
    question.questionMode === 'matching' ||
    question.questionMode === 'dual_choice' ||
    question.questionMode === 'fill_blank' ||
    question.questionMode === 'true_false'
  ) {
    return question;
  }
  const rawOptions = question.options;
  if (rawOptions.length <= 1) return question;
  if (
    rawOptions.length === 2 &&
    rawOptions[0].toLowerCase() === 'true' &&
    rawOptions[1].toLowerCase() === 'false'
  ) {
    return question;
  }

  // If any option directly references letter indices like "B અને C બંને" or "Both (A) and (B)", keep original order intact
  const hasLetterReference = rawOptions.some((opt) =>
    /(?:^|\s)\(?[A-D]\)?\s*(?:અને|and|,)\s*\(?[A-D]\)?|માત્ર\s*\(?[A-D]\)?/i.test(
      opt.replace(LETTER_PREFIX_REGEX, '')
    )
  );
  if (hasLetterReference) {
    return {
      ...question,
      options: rawOptions.map((opt) => opt.replace(LETTER_PREFIX_REGEX, '')),
    };
  }

  const shouldStripPrefix =
    rawOptions.every((opt) => LETTER_PREFIX_REGEX.test(opt)) &&
    rawOptions.every((opt) => {
      const withoutLeading = opt.replace(LETTER_PREFIX_REGEX, '');
      return !/\([A-D]\)/.test(withoutLeading);
    });

  const indexed = rawOptions.map((text, origIdx) => ({
    text: shouldStripPrefix ? text.replace(LETTER_PREFIX_REGEX, '') : text,
    isCorrect: origIdx === question.correctIndex,
  }));

  let splitAt = indexed.length;
  while (splitAt > 0 && POSITIONAL_TAIL_OPTION_REGEX.test(indexed[splitAt - 1].text)) {
    splitAt--;
  }

  const head = indexed.slice(0, splitAt);
  const tail = indexed.slice(splitAt);

  for (let i = head.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [head[i], head[j]] = [head[j], head[i]];
  }

  const combined = [...head, ...tail];
  const nextCorrectIndex = combined.findIndex((item) => item.isCorrect);

  return {
    ...question,
    options: combined.map((item) => item.text),
    correctIndex: nextCorrectIndex >= 0 ? nextCorrectIndex : question.correctIndex,
  };
}

interface QuizPlayScreenProps {
  subject: QuizSubject;
  chapter: QuizChapter;
  questionLimit?: number;
  shuffleQuestions?: boolean;
  hasFolderAccess?: boolean;
  onConsumeFreeMockTest?: () => void;
  onRebuildMockTest?: () => void;
  onRequestUnlockForMockTest?: () => void;
  onQuestionsPracticed?: (deltaCount: number) => void;
  onQuizCompleted: (score: number, total: number, elapsedSeconds: number) => void;
  onExit: () => void;
}

const OPTION_LABELS = ['A', 'B', 'C', 'D'];

export const QuizPlayScreen: React.FC<QuizPlayScreenProps> = ({
  subject,
  chapter,
  questionLimit,
  shuffleQuestions = false,
  hasFolderAccess = true,
  onConsumeFreeMockTest,
  onRebuildMockTest,
  onRequestUnlockForMockTest,
  onQuestionsPracticed,
  onQuizCompleted,
  onExit,
}) => {
  const {
    deviceType,
    layoutWidthDp,
    layoutHeightDp,
    effectiveOrientation,
    useSplitQuizCockpit,
    hingePosture,
    isLargeScreen,
    isTvOrSmartBoard,
  } = useAdaptiveDisplay();

  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [earnedMarksByQuestion, setEarnedMarksByQuestion] = useState<Record<number, number>>({});
  const [tapFillSelections, setTapFillSelections] = useState<Record<number, Array<string | null>>>(
    {}
  );
  const [matchingSelections, setMatchingSelections] = useState<
    Record<number, Array<number | null>>
  >({});
  const [dualSelections, setDualSelections] = useState<Record<number, Array<number | null>>>({});
  const [activeBlankByQuestion, setActiveBlankByQuestion] = useState<Record<number, number>>({});
  const [isFillBlankDropHovered, setIsFillBlankDropHovered] = useState(false);
  const [hoveredTapBlankIndex, setHoveredTapBlankIndex] = useState<number | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showNavigatorDialog, setShowNavigatorDialog] = useState(false);

  const portraitScrollRef = useRef<HTMLDivElement | null>(null);
  const splitLeftScrollRef = useRef<HTMLDivElement | null>(null);
  const splitRightScrollRef = useRef<HTMLDivElement | null>(null);
  const hasConsumedFreeMockRef = useRef(false);
  const reportedAnsweredCountRef = useRef(0);
  const onQuestionsPracticedRef = useRef(onQuestionsPracticed);
  onQuestionsPracticedRef.current = onQuestionsPracticed;

  useAndroidBackHandler(showNavigatorDialog, () => {
    setShowNavigatorDialog(false);
    return true;
  });

  // Lock body scroll while in full-screen quiz viewport so there is never double-scrolling on Android
  useEffect(() => {
    document.body.classList.add('quiz-screen-open');
    return () => {
      document.body.classList.remove('quiz-screen-open');
    };
  }, []);

  useEffect(() => {
    hasConsumedFreeMockRef.current = false;
    reportedAnsweredCountRef.current = 0;
    setShuffleSeed((prev) => prev + 1);
    setCurrentIndex(0);
    setSelectedAnswers({});
    setEarnedMarksByQuestion({});
    setTapFillSelections({});
    setMatchingSelections({});
    setDualSelections({});
    setActiveBlankByQuestion({});
    setIsFillBlankDropHovered(false);
    setHoveredTapBlankIndex(null);
    setElapsedSeconds(0);
    setIsFinished(false);
    setShowNavigatorDialog(false);
  }, [chapter.id, chapter.questions, questionLimit, shuffleQuestions]);

  // Report each newly answered question to the daily streak tracker (never double-counted)
  useEffect(() => {
    const answeredNow = Object.keys(selectedAnswers).length;
    if (answeredNow > reportedAnsweredCountRef.current) {
      const delta = answeredNow - reportedAnsweredCountRef.current;
      reportedAnsweredCountRef.current = answeredNow;
      onQuestionsPracticedRef.current?.(delta);
    }
  }, [selectedAnswers]);

  const questions = useMemo(() => {
    const base = buildInteractiveChapterQuestions(chapter);
    if (chapter.isMockTest) {
      return base.map((q) => shuffleQuestionOptions(q));
    }
    const working = [...base];
    if (shuffleQuestions) {
      for (let i = working.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [working[i], working[j]] = [working[j], working[i]];
      }
    }
    const limited =
      typeof questionLimit === 'number' && questionLimit > 0 && questionLimit < working.length
        ? working.slice(0, questionLimit)
        : working;
    return limited.map((q) => shuffleQuestionOptions(q));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapter.id, chapter.questions, chapter.isMockTest, shuffleSeed, questionLimit, shuffleQuestions]);

  const totalPossibleMarks = useMemo(
    () => questions.reduce((sum, q) => sum + (q.marksWeight ?? 1), 0),
    [questions]
  );

  useEffect(() => {
    return () => {
      quizAudioPlayer.stopCurrent();
    };
  }, []);

  useEffect(() => {
    if (isFinished) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isFinished, chapter.id, chapter.questions]);

  useEffect(() => {
    setIsFillBlankDropHovered(false);
    setHoveredTapBlankIndex(null);
    portraitScrollRef.current?.scrollTo({ top: 0, behavior: 'auto' });
    splitLeftScrollRef.current?.scrollTo({ top: 0, behavior: 'auto' });
    splitRightScrollRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [currentIndex]);

  const { liveCorrectCount, liveWrongCount } = useMemo(() => {
    const entries = Object.entries(selectedAnswers);
    let earnedTotal = 0;
    let wrongTotal = 0;
    for (const [qIdxStr, ansIdx] of entries) {
      const idx = Number(qIdxStr);
      const q = questions[idx];
      if (!q) continue;
      const weight = q.marksWeight ?? 1;
      const earned =
        earnedMarksByQuestion[idx] !== undefined
          ? earnedMarksByQuestion[idx]
          : q.correctIndex === ansIdx
            ? weight
            : 0;
      earnedTotal += earned;
      wrongTotal += Math.max(0, weight - earned);
    }
    return {
      liveCorrectCount: earnedTotal,
      liveWrongCount: wrongTotal,
    };
  }, [selectedAnswers, earnedMarksByQuestion, questions]);

  const formattedTime = useMemo(() => {
    const mins = Math.floor(elapsedSeconds / 60);
    const secs = elapsedSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }, [elapsedSeconds]);

  const consumeFreeMockOnce = () => {
    if (chapter.isMockTest && !hasFolderAccess && !hasConsumedFreeMockRef.current) {
      hasConsumedFreeMockRef.current = true;
      onConsumeFreeMockTest?.();
    }
  };

  const handleSelectOption = (idx: number) => {
    const question = questions[currentIndex];
    if (!question || selectedAnswers[currentIndex] !== undefined) return;
    consumeFreeMockOnce();
    const isCorrect = idx === question.correctIndex;
    const weight = question.marksWeight ?? 1;
    setSelectedAnswers((prev) => ({ ...prev, [currentIndex]: idx }));
    setEarnedMarksByQuestion((prev) => ({
      ...prev,
      [currentIndex]: isCorrect ? weight : 0,
    }));
    if (!isMuted) {
      if (isCorrect) {
        quizAudioPlayer.playCorrectChime();
      } else {
        quizAudioPlayer.playWrongSiren();
      }
    }
  };

  const getMatchingRow = (qIdx: number, pairCount: number): Array<number | null> => {
    const existing = matchingSelections[qIdx];
    if (existing && existing.length === pairCount) return existing;
    return Array.from({ length: pairCount }, () => null);
  };

  const handleChangeMatching = (nextMapping: Array<number | null>) => {
    if (selectedAnswers[currentIndex] !== undefined) return;
    setMatchingSelections((prev) => ({ ...prev, [currentIndex]: nextMapping }));
  };

  const handleSubmitMatching = () => {
    const q = questions[currentIndex];
    const spec = q?.matchingSpec;
    if (!q || !spec || selectedAnswers[currentIndex] !== undefined) return;
    const row = getMatchingRow(currentIndex, spec.colA.length);
    if (row.some((v) => v === null)) return;

    consumeFreeMockOnce();
    const correctPairs = spec.correctMapping.reduce(
      (acc, expectedB, aIdx) => (row[aIdx] === expectedB ? acc + 1 : acc),
      0
    );
    const allRight = correctPairs === spec.colA.length;
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentIndex]: allRight ? q.correctIndex : -1,
    }));
    setEarnedMarksByQuestion((prev) => ({
      ...prev,
      [currentIndex]: correctPairs,
    }));
    if (!isMuted) {
      if (allRight) {
        quizAudioPlayer.playCorrectChime();
      } else {
        quizAudioPlayer.playWrongSiren();
      }
    }
  };

  const getDualRow = (qIdx: number, partCount: number): Array<number | null> => {
    const existing = dualSelections[qIdx];
    if (existing && existing.length === partCount) return existing;
    return Array.from({ length: partCount }, () => null);
  };

  const handleSelectDualPart = (partIdx: number, optionIdx: number) => {
    const q = questions[currentIndex];
    const spec = q?.dualChoiceSpec;
    if (!q || !spec || selectedAnswers[currentIndex] !== undefined) return;
    const row = [...getDualRow(currentIndex, spec.parts.length)];
    row[partIdx] = optionIdx;
    setDualSelections((prev) => ({ ...prev, [currentIndex]: row }));

    // Once BOTH words are selected, check automatically so student can move forward cleanly
    if (row.every((v) => v !== null)) {
      consumeFreeMockOnce();
      const allRight = spec.parts.every((part, idx) => row[idx] === part.correctIndex);
      const weight = q.marksWeight ?? 1;
      setSelectedAnswers((prev) => ({
        ...prev,
        [currentIndex]: allRight ? q.correctIndex : -1,
      }));
      setEarnedMarksByQuestion((prev) => ({
        ...prev,
        [currentIndex]: allRight ? weight : 0,
      }));
      if (!isMuted) {
        if (allRight) {
          quizAudioPlayer.playCorrectChime();
        } else {
          quizAudioPlayer.playWrongSiren();
        }
      }
    }
  };

  const getTapFillRow = (qIdx: number, blankCount: number): Array<string | null> => {
    const existing = tapFillSelections[qIdx];
    if (existing && existing.length === blankCount) return existing;
    return Array.from({ length: blankCount }, () => null);
  };

  const findNextEmptyBlank = (row: Array<string | null>, afterIdx: number): number => {
    for (let i = afterIdx + 1; i < row.length; i++) {
      if (!row[i]) return i;
    }
    for (let i = 0; i < afterIdx; i++) {
      if (!row[i]) return i;
    }
    return afterIdx;
  };

  const handleSelectBlankSlot = (blankIdx: number) => {
    const q = questions[currentIndex];
    if (!q || !isTapFillQuestion(q) || selectedAnswers[currentIndex] !== undefined) return;
    const total = q.blanks?.length ?? 0;
    const row = getTapFillRow(currentIndex, total);
    if (q.questionMode === 'tap_fill_bank' && row[blankIdx] !== null) {
      const nextRow = [...row];
      nextRow[blankIdx] = null;
      setTapFillSelections((prev) => ({ ...prev, [currentIndex]: nextRow }));
    }
    setActiveBlankByQuestion((prev) => ({ ...prev, [currentIndex]: blankIdx }));
  };

  const handlePickWordFromBank = (word: string, explicitTargetIdx?: number) => {
    const q = questions[currentIndex];
    if (!q || q.questionMode !== 'tap_fill_bank' || selectedAnswers[currentIndex] !== undefined) {
      return;
    }
    const total = q.blanks?.length ?? 0;
    const row = [...getTapFillRow(currentIndex, total)];
    const existingIdx = row.findIndex((item) => item === word);
    if (existingIdx !== -1 && explicitTargetIdx === undefined) {
      row[existingIdx] = null;
      setTapFillSelections((prev) => ({ ...prev, [currentIndex]: row }));
      setActiveBlankByQuestion((prev) => ({ ...prev, [currentIndex]: existingIdx }));
      return;
    }
    if (existingIdx !== -1) {
      row[existingIdx] = null;
    }
    const targetIdx = explicitTargetIdx ?? activeBlankByQuestion[currentIndex] ?? 0;
    row[targetIdx] = word;
    setTapFillSelections((prev) => ({ ...prev, [currentIndex]: row }));
    setActiveBlankByQuestion((prev) => ({
      ...prev,
      [currentIndex]: findNextEmptyBlank(row, targetIdx),
    }));
  };

  const handlePickPerBlankOption = (blankIdx: number, option: string) => {
    const q = questions[currentIndex];
    if (
      !q ||
      q.questionMode !== 'tap_fill_per_blank' ||
      selectedAnswers[currentIndex] !== undefined
    ) {
      return;
    }
    const total = q.blanks?.length ?? 0;
    const row = [...getTapFillRow(currentIndex, total)];
    row[blankIdx] = option;
    setTapFillSelections((prev) => ({ ...prev, [currentIndex]: row }));
    setActiveBlankByQuestion((prev) => ({
      ...prev,
      [currentIndex]: findNextEmptyBlank(row, blankIdx),
    }));
  };

  const handleResetBlanks = () => {
    const q = questions[currentIndex];
    if (!q || !isTapFillQuestion(q) || selectedAnswers[currentIndex] !== undefined) return;
    const total = q.blanks?.length ?? 0;
    setTapFillSelections((prev) => ({
      ...prev,
      [currentIndex]: Array.from({ length: total }, () => null),
    }));
    setActiveBlankByQuestion((prev) => ({ ...prev, [currentIndex]: 0 }));
  };

  const handleSubmitBlanks = () => {
    const q = questions[currentIndex];
    if (!q || !isTapFillQuestion(q) || selectedAnswers[currentIndex] !== undefined) return;
    const expected = getExpectedBlankAnswers(q);
    const row = getTapFillRow(currentIndex, expected.length);
    if (row.some((v) => !v)) return;

    consumeFreeMockOnce();

    const isAllCorrect = expected.every((exp, idx) => isBlankAnswerCorrect(row[idx], exp));
    const weight = q.marksWeight ?? 1;
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentIndex]: isAllCorrect ? q.correctIndex : -1,
    }));
    setEarnedMarksByQuestion((prev) => ({
      ...prev,
      [currentIndex]: isAllCorrect ? weight : 0,
    }));
    if (!isMuted) {
      if (isAllCorrect) {
        quizAudioPlayer.playCorrectChime();
      } else {
        quizAudioPlayer.playWrongSiren();
      }
    }
  };

  const computeTotalEarnedMarks = () => {
    return questions.reduce((sum, q, i) => {
      if (earnedMarksByQuestion[i] !== undefined) {
        return sum + earnedMarksByQuestion[i];
      }
      return selectedAnswers[i] === q.correctIndex ? sum + (q.marksWeight ?? 1) : sum;
    }, 0);
  };

  const handleNextOrFinish = () => {
    quizAudioPlayer.stopCurrent();
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      const earned = computeTotalEarnedMarks();
      setIsFinished(true);
      onQuizCompleted(earned, totalPossibleMarks, elapsedSeconds);
    }
  };

  const handleReplay = () => {
    quizAudioPlayer.stopCurrent();
    if (chapter.isMockTest && onRebuildMockTest) {
      onRebuildMockTest();
    }
    reportedAnsweredCountRef.current = 0;
    setShuffleSeed((prev) => prev + 1);
    setSelectedAnswers({});
    setEarnedMarksByQuestion({});
    setTapFillSelections({});
    setMatchingSelections({});
    setDualSelections({});
    setActiveBlankByQuestion({});
    setIsFillBlankDropHovered(false);
    setHoveredTapBlankIndex(null);
    setCurrentIndex(0);
    setElapsedSeconds(0);
    setIsFinished(false);
  };

  useEffect(() => {
    if (isFinished || showNavigatorDialog || questions.length === 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const q = questions[currentIndex];
      if (
        !q ||
        q.questionMode === 'matching' ||
        q.questionMode === 'dual_choice' ||
        isTapFillQuestion(q)
      ) {
        return;
      }
      const lower = e.key.toLowerCase();
      const idxMap: Record<string, number> = {
        '1': 0,
        a: 0,
        '2': 1,
        b: 1,
        '3': 2,
        c: 2,
        '4': 3,
        d: 3,
      };
      const optIdx = idxMap[lower];
      if (optIdx !== undefined) {
        if (selectedAnswers[currentIndex] === undefined && optIdx < q.options.length) {
          e.preventDefault();
          handleSelectOption(optIdx);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isFinished, showNavigatorDialog, questions, currentIndex, selectedAnswers, isMuted]);

  const activeQuestion = questions[currentIndex];
  const isEnglishPlain =
    subject.id === 'english' ||
    (subject.id === 'tst_paper_1' &&
      (chapter.id.includes('tst1_eng_') || Boolean(activeQuestion?.id.includes('tst1_eng_'))));
  const isTapFill = activeQuestion ? isTapFillQuestion(activeQuestion) : false;
  const parsedMatching = useMemo(
    () => (activeQuestion ? parseMatchingPairQuestion(activeQuestion.questionText) : null),
    [activeQuestion]
  );

  // Smart Boards & Tablets always render full-width TOP Question (large text) + BOTTOM Options neatly arranged.
  // Side-by-side split is reserved only for short-height landscape phones or foldable book posture.
  const isTabletOrBoard =
    hingePosture !== 'book' &&
    hingePosture !== 'tabletop' &&
    (isTvOrSmartBoard ||
      deviceType === 'tablet' ||
      deviceType === 'smart_board' ||
      deviceType === 'android_tv' ||
      deviceType === 'large_touchscreen' ||
      deviceType === 'landscape_monitor' ||
      (isLargeScreen && layoutHeightDp >= 520));

  const useSideBySideSplit =
    useSplitQuizCockpit && !isTabletOrBoard && hingePosture !== 'tabletop';

  const metrics = useMemo(() => {
    if (!activeQuestion) return null;
    return computeQuizResponsiveMetrics({
      widthDp: layoutWidthDp,
      heightDp: layoutHeightDp,
      effectiveOrientation,
      useSplitQuizCockpit: useSideBySideSplit,
      isTvOrSmartBoard,
      isTabletOrBoard,
      question: activeQuestion,
      hasMatchingTable: Boolean(parsedMatching),
      isTapFill,
      isEnglishPlain,
    });
  }, [
    layoutWidthDp,
    layoutHeightDp,
    effectiveOrientation,
    useSideBySideSplit,
    isTvOrSmartBoard,
    isTabletOrBoard,
    activeQuestion,
    parsedMatching,
    isTapFill,
    isEnglishPlain,
  ]);

  if (questions.length === 0 || !activeQuestion || !metrics) {
    return (
      <div className="h-[100dvh] w-full bg-[#FAF9F5] dark:bg-[#0B1120] flex flex-col items-center justify-center p-6 text-center space-y-4">
        <p className="text-base font-semibold">આ પ્રકરણમાં હજી કોઈ પ્રશ્ન ઉમેરાયા નથી.</p>
        <button
          type="button"
          onClick={onExit}
          className="min-h-[48px] px-5 py-2.5 rounded-xl bg-[#1E3A8A] text-white text-sm font-semibold cursor-pointer"
        >
          ફોલ્ડરમાં જાઓ
        </button>
      </div>
    );
  }

  const question = activeQuestion;
  const isInteractiveMatching =
    question.questionMode === 'matching' && Boolean(question.matchingSpec);
  const isDualChoice =
    question.questionMode === 'dual_choice' && Boolean(question.dualChoiceSpec);
  const isInteractiveFillBlank = question.questionMode === 'fill_blank';
  const isTrueFalse = question.questionMode === 'true_false';
  const isShortAnswer = question.questionMode === 'short_answer';
  // A/B/C/D circular badges ONLY for genuine 4-option MCQs!
  const showMcqLetterBadges =
    !isTapFill &&
    !isInteractiveMatching &&
    !isDualChoice &&
    !isInteractiveFillBlank &&
    !isTrueFalse &&
    !isShortAnswer &&
    question.options.length === 4;

  const currentTapSelections = isTapFill
    ? getTapFillRow(currentIndex, question.blanks?.length ?? 0)
    : [];
  const currentMatchingSelections =
    isInteractiveMatching && question.matchingSpec
      ? getMatchingRow(currentIndex, question.matchingSpec.colA.length)
      : [];
  const currentDualSelections =
    isDualChoice && question.dualChoiceSpec
      ? getDualRow(currentIndex, question.dualChoiceSpec.parts.length)
      : [];
  const currentActiveBlank = activeBlankByQuestion[currentIndex] ?? 0;
  const chosenOption = selectedAnswers[currentIndex];
  const isAnswered = chosenOption !== undefined;
  const isUserCorrect = chosenOption === question.correctIndex;
  const questionWeight = question.marksWeight ?? 1;
  const earnedMarks =
    earnedMarksByQuestion[currentIndex] ?? (isUserCorrect ? questionWeight : 0);
  const progressPercent = Math.round(((currentIndex + 1) * 100) / questions.length);

  const actionButtonsBar = (inSplitPane: boolean) => (
    <div
      className={
        inSplitPane
          ? 'shrink-0 pt-2.5 mt-1 border-t border-[#E2E8F0] dark:border-[#334155]'
          : 'shrink-0 bg-white/95 dark:bg-[#1E293B]/95 backdrop-blur border-t border-[#E2E8F0] dark:border-[#334155]'
      }
      style={
        inSplitPane
          ? undefined
          : {
              paddingLeft: `${metrics.containerPadXPx}px`,
              paddingRight: `${metrics.containerPadXPx}px`,
              paddingTop: '10px',
              paddingBottom: 'max(10px, env(safe-area-inset-bottom))',
            }
      }
    >
      <div
        style={inSplitPane ? undefined : { maxWidth: `${metrics.stageMaxWidthPx}px` }}
        className={`${inSplitPane ? 'w-full' : 'w-full mx-auto'} flex items-center gap-2.5 sm:gap-3`}
      >
        {currentIndex > 0 && (
          <button
            type="button"
            data-testid="quiz_prev_btn"
            onClick={() => {
              quizAudioPlayer.stopCurrent();
              setCurrentIndex((prev) => prev - 1);
            }}
            style={{
              minHeight: `${metrics.actionButtonHeightPx}px`,
              fontSize: `${metrics.actionButtonFontPx}px`,
            }}
            className="px-4 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0F172A] font-bold flex items-center justify-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            <span>પાછળ</span>
          </button>
        )}
        <button
          type="button"
          data-testid="quiz_next_btn"
          disabled={!isAnswered}
          onClick={handleNextOrFinish}
          style={{
            minHeight: `${metrics.actionButtonHeightPx}px`,
            fontSize: `${metrics.actionButtonFontPx}px`,
          }}
          className="flex-1 px-4 rounded-xl bg-[#1E3A8A] hover:bg-[#172554] dark:bg-[#2563EB] dark:hover:bg-[#1D4ED8] text-white font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-45 cursor-pointer shadow-xs"
        >
          <span>{currentIndex < questions.length - 1 ? 'આગળનો પ્રશ્ન' : 'પરિણામ જુઓ'}</span>
          <ArrowRight className="h-4 w-4 shrink-0" />
        </button>
      </div>
    </div>
  );

  const questionCardNode = (
    <div
      data-testid="quiz_question_card"
      style={{
        padding: `${metrics.cardPaddingPx}px`,
        borderRadius: `${metrics.cardRadiusPx}px`,
      }}
      className="w-full min-w-0 bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] shadow-sm flex flex-col justify-center space-y-2.5"
    >
      {question.sourceLabel && (
        <div className="inline-flex self-start items-center rounded-lg bg-[#EFF4FA] dark:bg-[#0F172A] border border-[#CBD5E1]/70 dark:border-[#334155] px-2.5 py-0.5 text-[11px] sm:text-xs font-bold text-[#1E3A8A] dark:text-[#93C5FD]">
          {question.sourceLabel}
        </div>
      )}

      {isInteractiveMatching && question.matchingSpec ? (
        <InteractiveMatchingCard
          spec={question.matchingSpec}
          userMapping={currentMatchingSelections}
          isSubmitted={isAnswered}
          plainText={isEnglishPlain}
          headerFontPx={metrics.questionFontPx}
          cellFontPx={metrics.subTextFontPx}
          onChangeMapping={handleChangeMatching}
          onSubmitMatch={handleSubmitMatching}
        />
      ) : isTapFill ? (
        <TapToFillParagraphCard
          question={question}
          selections={currentTapSelections}
          activeBlankIndex={currentActiveBlank}
          hoveredDropBlankIndex={hoveredTapBlankIndex}
          isSubmitted={isAnswered}
          isLargeScreen={isLargeScreen}
          questionFontPx={metrics.questionFontPx}
          dialogueFontPx={metrics.subTextFontPx}
          onSelectBlankSlot={handleSelectBlankSlot}
        />
      ) : isInteractiveFillBlank ? (
        <FillBlankSentenceCard
          question={question}
          chosenIndex={chosenOption}
          isHoveredDrop={isFillBlankDropHovered}
          plainText={isEnglishPlain}
          questionFontPx={metrics.questionFontPx}
          questionLineHeight={metrics.questionLineHeight}
        />
      ) : isDualChoice && question.dualChoiceSpec ? (
        <div className="space-y-2">
          <div
            style={{
              fontSize: `${metrics.questionFontPx}px`,
              lineHeight: metrics.questionLineHeight,
            }}
            className="font-bold text-[#0F172A] dark:text-[#F8FAFC] quiz-readable-text"
          >
            {question.dualChoiceSpec.header}
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            {question.dualChoiceSpec.parts.map((part, pIdx) => (
              <span
                key={`${part.promptWord}_${pIdx}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#EFF6FF] dark:bg-[#1E3A5F]/75 border border-[#BFDBFE] dark:border-[#3B82F6]/40 px-3 py-1 text-sm sm:text-base font-extrabold text-[#1E3A8A] dark:text-[#DBEAFE]"
              >
                <span className="text-xs opacity-75">({pIdx + 1})</span>
                <span>{part.promptWord}</span>
              </span>
            ))}
          </div>
        </div>
      ) : parsedMatching ? (
        <MatchingTableCard
          parsed={parsedMatching}
          isLargeScreen={isLargeScreen}
          plainText={isEnglishPlain}
          headerFontPx={metrics.questionFontPx}
          cellFontPx={metrics.subTextFontPx}
        />
      ) : (
        <div
          data-testid="quiz_question_text"
          style={{
            fontSize: `${metrics.questionFontPx}px`,
            lineHeight: metrics.questionLineHeight,
          }}
          className="font-bold whitespace-pre-line text-[#0F172A] dark:text-[#F8FAFC] quiz-readable-text min-w-0"
        >
          <MathRichText text={question.questionText} plainText={isEnglishPlain} />
        </div>
      )}

      {question.dataTable && (
        <div
          data-testid="quiz_question_data_table"
          className="w-full overflow-x-auto pt-1"
        >
          <div className="inline-block min-w-full align-middle rounded-xl border border-[#CBD5E1] dark:border-[#475569] overflow-hidden bg-white dark:bg-[#0F172A]/80 shadow-xs">
            <table
              style={{ fontSize: `${Math.max(13, Math.round(metrics.subTextFontPx))}px` }}
              className="w-full border-collapse text-center"
            >
              <thead>
                <tr className="bg-[#EFF6FF] dark:bg-[#1E3A5F]/75 border-b border-[#CBD5E1] dark:border-[#475569]">
                  {question.dataTable.headers.map((header, hIdx) => (
                    <th
                      key={`dt_h_${hIdx}`}
                      scope="col"
                      className={`px-2.5 sm:px-3.5 py-2 sm:py-2.5 font-extrabold whitespace-nowrap tabular-nums border-r last:border-r-0 border-[#CBD5E1] dark:border-[#475569] ${
                        hIdx === 0
                          ? 'bg-[#DBEAFE] dark:bg-[#1E3A8A]/70 text-[#1E3A8A] dark:text-[#DBEAFE] text-left sm:text-center'
                          : 'text-[#0F172A] dark:text-[#F8FAFC]'
                      }`}
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {question.dataTable.rows.map((row, rIdx) => (
                  <tr
                    key={`dt_r_${rIdx}`}
                    className="border-b last:border-b-0 border-[#E2E8F0] dark:border-[#334155]"
                  >
                    {row.map((cell, cIdx) => (
                      <td
                        key={`dt_c_${rIdx}_${cIdx}`}
                        className={`px-2.5 sm:px-3.5 py-2 sm:py-2.5 whitespace-nowrap tabular-nums border-r last:border-r-0 border-[#CBD5E1] dark:border-[#475569] ${
                          cIdx === 0
                            ? 'bg-[#F8FAFC] dark:bg-[#1E293B] font-extrabold text-[#1E3A8A] dark:text-[#93C5FD] text-left sm:text-center'
                            : 'font-bold text-[#0F172A] dark:text-[#F8FAFC]'
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {question.graphPattern && (
        <PolynomialGraphCard
          pattern={question.graphPattern}
          heightPx={metrics.graphHeightPx}
        />
      )}
    </div>
  );

  const optionsAndExplanationNode = (
    <div style={{ gap: `${metrics.sectionGapPx}px` }} className="flex flex-col min-w-0">
      {/* Mode 1: Interactive Matching already renders inside questionCardNode */}
      {isInteractiveMatching ? null : isTapFill ? (
        <TapToFillControlsPanel
          question={question}
          selections={currentTapSelections}
          activeBlankIndex={currentActiveBlank}
          isSubmitted={isAnswered}
          isTvOrSmartBoard={isTvOrSmartBoard}
          optionFontPx={metrics.optionFontPx}
          optionMinHeightPx={metrics.optionMinHeightPx}
          cardPaddingPx={Math.max(12, metrics.cardPaddingPx - 2)}
          onSelectBlankSlot={handleSelectBlankSlot}
          onPickWordFromBank={handlePickWordFromBank}
          onPickPerBlankOption={handlePickPerBlankOption}
          onHoverDropBlankChange={setHoveredTapBlankIndex}
          onResetBlanks={handleResetBlanks}
          onSubmitBlanks={handleSubmitBlanks}
        />
      ) : isInteractiveFillBlank ? (
        <FillBlankWordChipsPanel
          question={question}
          chosenIndex={chosenOption}
          plainText={isEnglishPlain}
          optionFontPx={metrics.optionFontPx}
          optionMinHeightPx={metrics.optionMinHeightPx}
          useThreeCol={metrics.useThreeColOptions}
          onSelectWord={handleSelectOption}
          onHoverDropZoneChange={setIsFillBlankDropHovered}
        />
      ) : isDualChoice && question.dualChoiceSpec ? (
        <InteractiveDualChoiceCard
          spec={question.dualChoiceSpec}
          selections={currentDualSelections}
          isSubmitted={isAnswered}
          optionFontPx={metrics.optionFontPx}
          optionMinHeightPx={metrics.optionMinHeightPx}
          onSelectPartOption={handleSelectDualPart}
        />
      ) : isTrueFalse ? (
        <div
          data-testid="quiz_true_false_container"
          className="grid grid-cols-2 gap-3"
        >
          {question.options.map((optionText, idx) => {
            const isSelected = chosenOption === idx;
            const isCorrect = idx === question.correctIndex;
            const lower = optionText.trim().toLowerCase();
            const isTrueOption =
              lower === 'true' || lower.includes('ખર') || lower.includes('સત્ય') || lower.includes('सही');

            let cardCls = isTrueOption
              ? 'bg-white dark:bg-[#1E293B] border-2 border-[#CBD5E1] dark:border-[#334155] hover:border-[#16A34A] hover:bg-[#F0FDF4] dark:hover:bg-[#14532D]/35 text-[#0F172A] dark:text-[#F8FAFC]'
              : 'bg-white dark:bg-[#1E293B] border-2 border-[#CBD5E1] dark:border-[#334155] hover:border-[#DC2626] hover:bg-[#FEF2F2] dark:hover:bg-[#7F1D1D]/35 text-[#0F172A] dark:text-[#F8FAFC]';

            if (isAnswered) {
              if (isCorrect) {
                cardCls =
                  'bg-[#DCFCE7] dark:bg-[#14532D] border-2 border-[#16A34A] text-[#14532D] dark:text-[#DCFCE7] shadow-sm';
              } else if (isSelected) {
                cardCls =
                  'bg-[#FEE2E2] dark:bg-[#7F1D1D] border-2 border-[#DC2626] text-[#7F1D1D] dark:text-[#FEE2E2] shadow-sm';
              } else {
                cardCls =
                  'bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] opacity-55';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                data-testid={`quiz_option_${idx}`}
                disabled={isAnswered}
                onClick={() => handleSelectOption(idx)}
                style={{
                  minHeight: `${Math.max(64, metrics.optionMinHeightPx)}px`,
                  fontSize: `${Math.max(16, metrics.optionFontPx)}px`,
                  lineHeight: 1.5,
                }}
                className={`rounded-2xl px-4 py-3 font-extrabold flex items-center justify-center gap-2.5 transition-all active:scale-[0.98] shadow-2xs min-w-0 ${cardCls} ${
                  !isAnswered ? 'cursor-pointer' : 'cursor-default'
                }`}
              >
                <span
                  className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${
                    isAnswered && isCorrect
                      ? 'bg-[#16A34A] text-white'
                      : isAnswered && isSelected
                        ? 'bg-[#DC2626] text-white'
                        : isTrueOption
                          ? 'bg-[#DCFCE7] dark:bg-[#14532D] text-[#15803D] dark:text-[#86EFAC]'
                          : 'bg-[#FEE2E2] dark:bg-[#7F1D1D] text-[#DC2626] dark:text-[#FCA5A5]'
                  }`}
                >
                  {isTrueOption ? <Check className="h-5 w-5" /> : <X className="h-5 w-5" />}
                </span>
                <span className="min-w-0 quiz-readable-text">{optionText}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="space-y-2">
          {!showMcqLetterBadges && !isAnswered && (
            <div className="flex items-center gap-1.5 text-xs sm:text-[13px] font-bold text-[#0F766E] dark:text-[#5EEAD4] px-0.5">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>
                {isShortAnswer
                  ? 'સાચો જવાબ પસંદ કરો:'
                  : 'નીચેના વિકલ્પોમાંથી સાચો જવાબ ટૅપ કરો:'}
              </span>
            </div>
          )}

          <div
            data-testid="quiz_options_container"
            style={{ gap: `${metrics.optionGapPx}px` }}
            className={
              !showMcqLetterBadges && metrics.useThreeColOptions
                ? 'grid grid-cols-3'
                : metrics.useTwoColOptions
                  ? 'grid grid-cols-2'
                  : 'flex flex-col'
            }
          >
            {question.options.map((optionText, idx) => {
              const isSelected = chosenOption === idx;
              const isCorrect = idx === question.correctIndex;

              let borderCls = 'border-[#CBD5E1] dark:border-[#334155]';
              let bgCls = 'bg-white dark:bg-[#1E293B] hover:border-[#1E3A8A]/60';
              let textCls = 'text-[#0F172A] dark:text-[#F8FAFC]';
              let badgeCls = 'bg-[#DBEAFE] dark:bg-[#1E3A5F] text-[#1E3A8A] dark:text-[#DBEAFE]';

              if (isAnswered) {
                if (isCorrect) {
                  borderCls = 'border-2 border-[#16A34A]';
                  bgCls = 'bg-[#DCFCE7] dark:bg-[#14532D]';
                  textCls = 'text-[#14532D] dark:text-[#DCFCE7] font-bold';
                  badgeCls = 'bg-[#16A34A] text-white';
                } else if (isSelected) {
                  borderCls = 'border-2 border-[#DC2626]';
                  bgCls = 'bg-[#FEE2E2] dark:bg-[#7F1D1D]';
                  textCls = 'text-[#7F1D1D] dark:text-[#FEE2E2] font-bold';
                  badgeCls = 'bg-[#DC2626] text-white';
                } else {
                  borderCls = 'border-[#E2E8F0] dark:border-[#334155] opacity-75';
                }
              }

              const isCompactThreePill = !showMcqLetterBadges && metrics.useThreeColOptions;

              return (
                <button
                  key={idx}
                  type="button"
                  data-testid={`quiz_option_${idx}`}
                  disabled={isAnswered}
                  onClick={() => handleSelectOption(idx)}
                  style={{
                    minHeight: `${metrics.optionMinHeightPx}px`,
                    paddingLeft: `${metrics.optionPadXPx}px`,
                    paddingRight: `${metrics.optionPadXPx}px`,
                    paddingTop: `${metrics.optionPadYPx}px`,
                    paddingBottom: `${metrics.optionPadYPx}px`,
                  }}
                  className={`w-full min-w-0 ${
                    isCompactThreePill ? 'text-center justify-center' : 'text-left'
                  } rounded-xl border ${borderCls} ${bgCls} flex items-center gap-2.5 sm:gap-3 transition-all active:scale-[0.99] shadow-2xs ${
                    !isAnswered ? 'cursor-pointer' : 'cursor-default'
                  }`}
                >
                  {showMcqLetterBadges && (
                    <span
                      style={{
                        width: `${metrics.optionBadgeSizePx}px`,
                        height: `${metrics.optionBadgeSizePx}px`,
                        fontSize: `${metrics.optionBadgeFontPx}px`,
                      }}
                      className={`rounded-full flex items-center justify-center font-extrabold shrink-0 ${badgeCls}`}
                    >
                      {OPTION_LABELS[idx] ?? idx + 1}
                    </span>
                  )}
                  <div
                    style={{
                      fontSize: `${metrics.optionFontPx}px`,
                      lineHeight: metrics.optionLineHeight,
                    }}
                    className={`${
                      isCompactThreePill ? '' : 'flex-1'
                    } min-w-0 font-semibold quiz-readable-text ${textCls}`}
                  >
                    <MathRichText text={optionText} plainText={isEnglishPlain} />
                  </div>
                  {isAnswered && isCorrect && (
                    <CheckCircle2 className="h-5 w-5 text-[#16A34A] shrink-0" />
                  )}
                  {isAnswered && isSelected && !isCorrect && (
                    <XCircle className="h-5 w-5 text-[#DC2626] shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Step-by-step Explanation */}
      {isAnswered && (
        <div
          data-testid="quiz_explanation_card"
          style={{ padding: `${Math.max(12, metrics.cardPaddingPx - 2)}px` }}
          className={`rounded-xl border space-y-2 min-w-0 ${
            isUserCorrect
              ? 'bg-[#DCFCE7]/80 dark:bg-[#14532D]/75 border-[#16A34A]/50'
              : 'bg-[#FEE2E2]/70 dark:bg-[#7F1D1D]/70 border-[#DC2626]/50'
          }`}
        >
          <div className="flex items-start gap-2 min-w-0">
            {isUserCorrect ? (
              <CheckCircle2 className="h-5 w-5 text-[#16A34A] shrink-0 mt-0.5" />
            ) : (
              <Lightbulb className="h-5 w-5 text-[#DC2626] shrink-0 mt-0.5" />
            )}
            <h4
              style={{ fontSize: `${Math.max(13.5, metrics.explanationFontPx)}px` }}
              className={`font-extrabold leading-snug quiz-readable-text ${
                isUserCorrect
                  ? 'text-[#14532D] dark:text-[#DCFCE7]'
                  : 'text-[#7F1D1D] dark:text-[#FEE2E2]'
              }`}
            >
              {isUserCorrect
                ? `સાચો જવાબ! (+${earnedMarks})`
                : isInteractiveMatching
                  ? `તમારા ${earnedMarks} / ${questionWeight} જોડકાં સાચા છે! ઉપર દરેક જોડનો સાચો જવાબ લીલા રંગમાં છે.`
                  : isDualChoice
                    ? 'બંને શબ્દોના સાચા જવાબ ઉપર લીલા રંગમાં દર્શાવેલ છે.'
                    : isTapFill
                      ? 'કેટલીક ખાલી જગ્યા ખોટી છે! ઉપર સાચા જવાબ લીલા રંગમાં દર્શાવેલ છે.'
                      : showMcqLetterBadges
                        ? `ખોટો જવાબ! સાચો વિકલ્પ ${OPTION_LABELS[question.correctIndex] ?? ''} છે`
                        : 'ખોટો જવાબ! સાચો જવાબ નીચે મુજબ છે:'}
            </h4>
          </div>

          {!isUserCorrect &&
            !isTapFill &&
            !isInteractiveMatching &&
            !isDualChoice &&
            chosenOption !== undefined &&
            chosenOption !== null && (
              <div
                style={{
                  fontSize: `${Math.max(12.5, metrics.explanationFontPx - 0.5)}px`,
                  lineHeight: 1.6,
                }}
                className="rounded-lg bg-white/75 dark:bg-[#0F172A]/55 border border-[#DC2626]/25 px-2.5 py-2 space-y-1 text-[#0F172A] dark:text-[#F1F5F9]"
              >
                <div className="text-[#991B1B] dark:text-[#FCA5A5] font-semibold">
                  <span className="font-extrabold">
                    {showMcqLetterBadges
                      ? `✕ તમારો વિકલ્પ (${OPTION_LABELS[chosenOption] ?? ''}) ખોટો કેમ? `
                      : '✕ તમારો પસંદ કરેલ જવાબ: '}
                  </span>
                  ‘<MathRichText text={question.options[chosenOption] ?? ''} plainText={isEnglishPlain} />’ આ પ્રશ્નની શરત/નિયમ મુજબ બંધબેસતો નથી.
                </div>
                <div className="text-[#166534] dark:text-[#86EFAC] font-bold">
                  <span>
                    {showMcqLetterBadges
                      ? `✓ સાચો જવાબ (${OPTION_LABELS[question.correctIndex] ?? ''}): `
                      : '✓ સાચો જવાબ: '}
                  </span>
                  <MathRichText
                    text={question.options[question.correctIndex] ?? ''}
                    plainText={isEnglishPlain}
                  />
                </div>
              </div>
            )}

          <p className="text-xs font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
            {isUserCorrect ? 'આ જવાબ કેમ સાચો છે? (સમજૂતી):' : 'સાચા જવાબની સમજૂતી:'}
          </p>

          <div
            style={{
              fontSize: `${metrics.explanationFontPx}px`,
              lineHeight: 1.78,
            }}
            className="space-y-1.5 text-[#0F172A] dark:text-[#F1F5F9] quiz-readable-text"
          >
            {question.explanation
              .split('\n')
              .map((line) => line.trim())
              .filter(Boolean)
              .map((stepLine, sIdx) => (
                <div key={sIdx}>
                  <MathRichText text={stepLine} plainText={isEnglishPlain} />
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div
      data-testid="quiz_fullscreen_root"
      className="h-[100dvh] w-full overflow-hidden bg-[#FAF9F5] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F8FAFC] flex flex-col pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]"
    >
      {/* Top Bar with integrated hairline progress bar */}
      <header className="shrink-0 z-20 pt-[env(safe-area-inset-top)] bg-white/95 dark:bg-[#1E293B]/95 backdrop-blur border-b border-[#E2E8F0] dark:border-[#334155]">
        <div
          style={{
            height: `${metrics.headerHeightPx}px`,
            maxWidth: `${metrics.stageMaxWidthPx}px`,
            paddingLeft: `${Math.max(8, metrics.containerPadXPx - 4)}px`,
            paddingRight: `${Math.max(8, metrics.containerPadXPx - 4)}px`,
          }}
          className="w-full mx-auto flex items-center justify-between gap-1.5 sm:gap-2"
        >
          <div className="flex items-center gap-1 min-w-0 flex-1">
            <button
              type="button"
              data-testid="quiz_exit_btn"
              onClick={() => {
                quizAudioPlayer.stopCurrent();
                onExit();
              }}
              className="min-h-[44px] min-w-[44px] sm:min-h-[48px] sm:min-w-[48px] p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer flex items-center justify-center"
              aria-label="બહાર નીકળો"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div className="min-w-0 flex-1">
              <h1
                className={`${
                  metrics.isShortLandscape ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'
                } font-extrabold truncate leading-tight`}
              >
                {chapter.title}
              </h1>
              {!metrics.isShortLandscape && (
                <p className="text-[11px] text-[#475569] dark:text-[#94A3B8] truncate leading-tight">
                  {subject.title} • {chapter.chapterNumber}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {!isFinished && metrics.isShortLandscape && (
              <button
                type="button"
                onClick={() => setShowNavigatorDialog(true)}
                className="min-h-[36px] inline-flex items-center gap-1 rounded-lg bg-[#DBEAFE]/90 dark:bg-[#1E3A5F] text-[#1E3A8A] dark:text-[#93C5FD] px-2.5 py-1 text-xs font-extrabold cursor-pointer tabular-nums"
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>
                  {currentIndex + 1}/{questions.length}
                </span>
              </button>
            )}
            <span className="rounded-lg bg-[#DCFCE7] dark:bg-[#14532D] text-[#14532D] dark:text-[#DCFCE7] px-2 py-1 text-[11px] sm:text-xs font-extrabold tabular-nums">
              ✓{liveCorrectCount} ✕{liveWrongCount}
            </span>
            <span className="inline-flex items-center gap-1 rounded-lg bg-[#DBEAFE] dark:bg-[#1E3A5F] text-[#1E3A8A] dark:text-[#DBEAFE] px-2 py-1 text-[11px] sm:text-xs font-extrabold tabular-nums">
              <Timer className="h-3.5 w-3.5 shrink-0" />
              <span>{formattedTime}</span>
            </span>
            <button
              type="button"
              data-testid="quiz_sound_toggle_btn"
              onClick={() => {
                const nextMuted = !isMuted;
                setIsMuted(nextMuted);
                if (nextMuted) quizAudioPlayer.stopCurrent();
              }}
              aria-label={isMuted ? 'અવાજ ચાલુ કરો' : 'અવાજ બંધ કરો'}
              className="min-h-[44px] min-w-[44px] sm:min-h-[48px] sm:min-w-[48px] p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer flex items-center justify-center"
            >
              {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Sleek integrated progress bar */}
        {!isFinished && (
          <div className="w-full h-1 bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-[#1E3A8A] dark:bg-[#60A5FA] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        )}
      </header>

      {/* Active Quiz Full-Screen Stage */}
      {!isFinished ? (
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          {/* Compact Question Navigator & Type Strip (hidden on ultra-short landscape since it moves into header) */}
          {!metrics.isShortLandscape && (
            <div
              style={{
                paddingLeft: `${metrics.containerPadXPx}px`,
                paddingRight: `${metrics.containerPadXPx}px`,
                paddingTop: `${Math.max(8, metrics.containerPadYPx - 2)}px`,
                paddingBottom: '4px',
              }}
              className="shrink-0 w-full"
            >
              <div
                style={{ maxWidth: `${metrics.stageMaxWidthPx}px` }}
                className="w-full mx-auto flex items-center justify-between gap-2"
              >
                <button
                  type="button"
                  data-testid="quiz_navigator_open_btn"
                  onClick={() => setShowNavigatorDialog(true)}
                  className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl bg-[#DBEAFE]/85 dark:bg-[#1E3A5F]/85 text-[#1E3A8A] dark:text-[#93C5FD] px-3 py-1 text-xs sm:text-sm font-extrabold hover:opacity-90 transition-opacity cursor-pointer tabular-nums shrink-0"
                >
                  <LayoutGrid className="h-4 w-4 shrink-0" />
                  <span>
                    પ્રશ્ન {currentIndex + 1} / {questions.length}
                  </span>
                </button>
                <span className="text-[11px] sm:text-xs font-bold text-[#475569] dark:text-[#94A3B8] tabular-nums truncate">
                  {progressPercent}% • {chapter.questionTypeLabel}
                </span>
              </div>
            </div>
          )}

          {/* Layout Mode 1: Foldable Tabletop Split (Top Question / Bottom Controls) */}
          {useSplitQuizCockpit && hingePosture === 'tabletop' ? (
            <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
              <div
                ref={splitLeftScrollRef}
                style={{
                  paddingLeft: `${metrics.containerPadXPx}px`,
                  paddingRight: `${metrics.containerPadXPx}px`,
                  paddingTop: `${metrics.containerPadYPx}px`,
                  paddingBottom: `${metrics.containerPadYPx}px`,
                }}
                className="flex-1 min-h-0 overflow-y-auto quiz-pane-scroll"
              >
                <div className="max-w-[960px] mx-auto min-h-full flex flex-col justify-center">
                  {questionCardNode}
                </div>
              </div>
              <div className="flex-1 min-h-0 flex flex-col border-t-2 border-dashed border-[#CBD5E1] dark:border-[#334155]">
                <div
                  ref={splitRightScrollRef}
                  style={{
                    paddingLeft: `${metrics.containerPadXPx}px`,
                    paddingRight: `${metrics.containerPadXPx}px`,
                    paddingTop: `${metrics.containerPadYPx}px`,
                    paddingBottom: `${metrics.containerPadYPx}px`,
                  }}
                  className="flex-1 min-h-0 overflow-y-auto quiz-pane-scroll"
                >
                  <div className="max-w-[960px] mx-auto">{optionsAndExplanationNode}</div>
                </div>
                {actionButtonsBar(false)}
              </div>
            </div>
          ) : useSideBySideSplit && !isInteractiveMatching ? (
            /* Layout Mode 2: Compact Short-Height Landscape Phone / Foldable Book Split */
            <main
              style={{
                maxWidth: `${metrics.stageMaxWidthPx}px`,
                paddingLeft: `${metrics.containerPadXPx}px`,
                paddingRight: `${metrics.containerPadXPx}px`,
                paddingTop: `${metrics.containerPadYPx}px`,
                paddingBottom: 'max(8px, env(safe-area-inset-bottom))',
                gap: `${Math.max(12, metrics.sectionGapPx)}px`,
              }}
              className="flex-1 min-h-0 w-full mx-auto grid grid-cols-12 overflow-hidden"
            >
              {/* Left Pane: Large Question Display */}
              <div
                ref={splitLeftScrollRef}
                className={`${metrics.leftPaneColSpan} h-full min-h-0 overflow-y-auto quiz-pane-scroll pr-1`}
              >
                <div className="min-h-full flex flex-col justify-center py-0.5">
                  {questionCardNode}
                </div>
              </div>

              {/* Right Pane: Options + Explanation + Pinned Action Buttons */}
              <div
                className={`${metrics.rightPaneColSpan} h-full min-h-0 flex flex-col overflow-hidden`}
              >
                <div
                  ref={splitRightScrollRef}
                  className="flex-1 min-h-0 overflow-y-auto quiz-pane-scroll pr-0.5"
                >
                  <div
                    className={`min-h-full flex flex-col ${
                      isAnswered ? 'justify-start' : 'justify-center'
                    } py-0.5`}
                  >
                    {optionsAndExplanationNode}
                  </div>
                </div>
                {actionButtonsBar(true)}
              </div>
            </main>
          ) : (
            /* Layout Mode 3: Smart Board & Tablet Classroom Stage (Large Question ON TOP + Options BELOW) & Mobile Portrait */
            <>
              <div
                ref={portraitScrollRef}
                className="flex-1 min-h-0 overflow-y-auto quiz-pane-scroll"
              >
                <main
                  data-testid={isTabletOrBoard ? 'quiz_board_top_bottom_stage' : 'quiz_portrait_stage'}
                  style={{
                    maxWidth: `${
                      isInteractiveMatching
                        ? Math.max(960, metrics.stageMaxWidthPx)
                        : metrics.stageMaxWidthPx
                    }px`,
                    paddingLeft: `${metrics.containerPadXPx}px`,
                    paddingRight: `${metrics.containerPadXPx}px`,
                    paddingTop: `${isTabletOrBoard ? metrics.containerPadYPx : Math.max(6, metrics.containerPadYPx - 2)}px`,
                    paddingBottom: `${metrics.containerPadYPx + 8}px`,
                    gap: `${metrics.sectionGapPx}px`,
                  }}
                  className={`min-h-full w-full mx-auto flex flex-col ${
                    isTabletOrBoard ? '' : 'justify-between'
                  }`}
                >
                  {isTabletOrBoard ? (
                    <div
                      style={{ gap: `${metrics.sectionGapPx}px` }}
                      className={`w-full flex flex-col ${!isAnswered ? 'my-auto' : ''}`}
                    >
                      <div className="w-full flex flex-col">{questionCardNode}</div>
                      <div className="w-full shrink-0">{optionsAndExplanationNode}</div>
                    </div>
                  ) : (
                    <>
                      <div
                        className={
                          !isAnswered
                            ? 'flex-1 flex flex-col justify-center'
                            : 'w-full flex flex-col'
                        }
                      >
                        {questionCardNode}
                      </div>
                      <div className="w-full shrink-0">{optionsAndExplanationNode}</div>
                    </>
                  )}
                </main>
              </div>
              {actionButtonsBar(false)}
            </>
          )}
        </div>
      ) : (
        /* Responsive Full-Screen Result Summary Screen */
        <div className="flex-1 min-h-0 overflow-y-auto quiz-pane-scroll">
          <main
            style={{
              paddingLeft: `${metrics.containerPadXPx}px`,
              paddingRight: `${metrics.containerPadXPx}px`,
              paddingTop: `${metrics.isShortLandscape ? 12 : 24}px`,
              paddingBottom: 'max(24px, env(safe-area-inset-bottom))',
            }}
            className={`min-h-full ${
              useSplitQuizCockpit ? 'max-w-4xl' : 'max-w-[620px]'
            } mx-auto flex flex-col justify-center`}
          >
            {(() => {
              const earnedScore = computeTotalEarnedMarks();
              const percent =
                totalPossibleMarks > 0 ? Math.floor((earnedScore * 100) / totalPossibleMarks) : 0;
              const headline =
                percent >= 80
                  ? 'શાનદાર પ્રદર્શન!'
                  : percent >= 50
                    ? 'સારો પ્રયાસ!'
                    : 'વધુ મહાવરો કરો!';

              return (
                <div
                  className={
                    useSplitQuizCockpit
                      ? 'grid grid-cols-12 gap-5 items-center'
                      : 'space-y-4 sm:space-y-5'
                  }
                >
                  <div
                    className={`${
                      useSplitQuizCockpit ? 'col-span-6 p-6' : 'p-6 sm:p-7'
                    } rounded-3xl bg-[#DBEAFE] dark:bg-[#1E3A5F] text-center space-y-2.5`}
                  >
                    <Trophy
                      className={`${
                        metrics.isShortLandscape ? 'h-12 w-12' : 'h-16 w-16'
                      } text-[#D97706] dark:text-[#FCD34D] mx-auto`}
                    />
                    <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E3A8A] dark:text-[#DBEAFE]">
                      {headline}
                    </h2>
                    <p className="text-lg sm:text-xl font-extrabold text-[#1E3A8A] dark:text-white tabular-nums">
                      {earnedScore} / {totalPossibleMarks} {totalPossibleMarks !== questions.length ? 'ગુણ' : 'સાચા જવાબ'} ({percent}%)
                    </p>
                    <p className="text-xs sm:text-sm font-semibold text-[#1E3A8A]/80 dark:text-[#DBEAFE]/80 tabular-nums">
                      લાગેલો સમય: {elapsedSeconds} સેકન્ડ
                    </p>
                  </div>

                  <div className={`${useSplitQuizCockpit ? 'col-span-6' : ''} space-y-3`}>
                    {chapter.isMockTest && !hasFolderAccess && (
                      <div className="rounded-2xl bg-[#FEF3C7] dark:bg-[#451A03] border border-[#F59E0B]/40 p-3.5 text-xs sm:text-sm font-bold text-[#92400E] dark:text-[#FDE68A] text-center">
                        {subject.id === 'tst_paper_1' || subject.id === 'tst_paper_2'
                          ? `તમારો ૧ ફ્રી ડેમો પૂર્ણ થઈ ગયો છે. TST પેપર 1 અને 2 બંને અનલૉક કરવા ₹${PRICE_TST_QUIZ_BUNDLE} પેમેન્ટ કરો અથવા કોડ નાખો.`
                          : `તમારો ૧ ફ્રી બોર્ડ પરીક્ષા મોક ટેસ્ટ પૂર્ણ થઈ ગયો છે. અનલિમિટેડ મોક ટેસ્ટ આપવા માટે ${subject.title} ફોલ્ડર અનલૉક કરો.`}
                      </div>
                    )}

                    <div
                      className={`grid ${
                        useSplitQuizCockpit ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
                      } gap-3`}
                    >
                      {chapter.isMockTest && !hasFolderAccess ? (
                        <button
                          type="button"
                          onClick={() => {
                            quizAudioPlayer.stopCurrent();
                            if (onRequestUnlockForMockTest) {
                              onRequestUnlockForMockTest();
                            } else {
                              onExit();
                            }
                          }}
                          className="min-h-[52px] rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-sm sm:text-base font-bold transition-colors cursor-pointer px-4"
                        >
                          અનલિમિટેડ મોક ટેસ્ટ અનલૉક કરો
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleReplay}
                          className="min-h-[52px] rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#1E293B] text-sm sm:text-base font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer px-4"
                        >
                          {chapter.isMockTest
                            ? `નવો મોક ટેસ્ટ રમો (નવા ${questions.length} પ્રશ્નો)`
                            : 'ફરી ક્વિઝ રમો'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          quizAudioPlayer.stopCurrent();
                          onExit();
                        }}
                        className="min-h-[52px] rounded-xl bg-[#1E3A8A] hover:bg-[#172554] text-white text-sm sm:text-base font-bold transition-colors cursor-pointer px-4"
                      >
                        ફોલ્ડરમાં જાઓ
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()}
          </main>
        </div>
      )}

      {/* Responsive Question Navigator Modal */}
      {showNavigatorDialog && !isFinished && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg max-h-[86dvh] flex flex-col rounded-2xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] p-4 sm:p-5 shadow-xl gap-3">
            <div className="flex items-center justify-between gap-2 shrink-0">
              <h3 className="text-sm sm:text-base font-extrabold">
                પ્રશ્ન પસંદ કરો ({questions.length} પ્રશ્નો)
              </h3>
              <button
                type="button"
                onClick={() => setShowNavigatorDialog(false)}
                className="min-h-[40px] px-3 rounded-lg text-xs sm:text-sm font-bold text-[#1E3A8A] dark:text-[#93C5FD] hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                બંધ કરો
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto quiz-pane-scroll grid grid-cols-5 sm:grid-cols-7 gap-2 p-1">
              {questions.map((q, index) => {
                const ans = selectedAnswers[index];
                const isCur = index === currentIndex;
                let tileCls =
                  'bg-[#EFF4FA] dark:bg-[#0F172A] text-[#475569] dark:text-[#94A3B8]';
                if (ans !== undefined) {
                  tileCls =
                    ans === q.correctIndex
                      ? 'bg-[#16A34A] text-white'
                      : 'bg-[#DC2626] text-white';
                }
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      quizAudioPlayer.stopCurrent();
                      setCurrentIndex(index);
                      setShowNavigatorDialog(false);
                    }}
                    className={`min-h-[44px] rounded-lg text-sm font-bold tabular-nums transition-transform hover:scale-105 cursor-pointer ${tileCls} ${
                      isCur ? 'ring-2 ring-[#1E3A8A] dark:ring-[#60A5FA]' : ''
                    }`}
                  >
                    {index + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
