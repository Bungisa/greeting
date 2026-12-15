import type { ExtractedTextbookExerciseSeed } from './extractedTextbookExerciseBank.ts';

export interface LazyDiagramSpec {
  title: string;
  svgHtml: string;
  caption?: string;
}

type DiagramLookupFn = (
  questionText: string,
  topic?: string,
  subTopic?: string
) => LazyDiagramSpec | null;

let cachedBank: ExtractedTextbookExerciseSeed[] = [];
let cachedMathF1DiagramFn: DiagramLookupFn | null = null;
let cachedMathF4DiagramFn: DiagramLookupFn | null = null;
let cachedAdvMathF6DiagramFn: DiagramLookupFn | null = null;
let cachedMathStd5DiagramFn: DiagramLookupFn | null = null;
let loadPromise: Promise<ExtractedTextbookExerciseSeed[]> | null = null;

/**
 * Returns the currently loaded textbook exercise bank synchronously.
 * Empty in the browser until `loadTextbookBank()` resolves so initial page load skips the ~2 MB bank chunk.
 */
export function getLoadedTextbookBank(): ExtractedTextbookExerciseSeed[] {
  return cachedBank;
}

/**
 * Allows server.ts (which already holds FULL_EXTRACTED_TEXTBOOK_BANK in memory)
 * to populate the cache synchronously without an extra dynamic import.
 */
export function setLoadedTextbookBank(bank: ExtractedTextbookExerciseSeed[]): void {
  if (Array.isArray(bank) && bank.length > 0) {
    cachedBank = bank;
  }
}

export function isTextbookBankLoaded(): boolean {
  return cachedBank.length > 0;
}

export function getLoadedMathF1DiagramSvg(
  questionText: string,
  topic?: string,
  subTopic?: string
): LazyDiagramSpec | null {
  return cachedMathF1DiagramFn ? cachedMathF1DiagramFn(questionText, topic, subTopic) : null;
}

export function getLoadedMathF4DiagramSvg(
  questionText: string,
  topic?: string,
  subTopic?: string
): LazyDiagramSpec | null {
  return cachedMathF4DiagramFn ? cachedMathF4DiagramFn(questionText, topic, subTopic) : null;
}

export function getLoadedAdvMathF6DiagramSvg(
  questionText: string,
  topic?: string,
  subTopic?: string
): LazyDiagramSpec | null {
  return cachedAdvMathF6DiagramFn ? cachedAdvMathF6DiagramFn(questionText, topic, subTopic) : null;
}

export function getLoadedMathStd5DiagramSvg(
  questionText: string,
  topic?: string,
  subTopic?: string
): LazyDiagramSpec | null {
  return cachedMathStd5DiagramFn ? cachedMathStd5DiagramFn(questionText, topic, subTopic) : null;
}

/**
 * Dynamically imports the large textbook exercise bank only when needed
 * (Quiz, Exam Builder, Moha AI, or Textbook Bank tools).
 */
export function loadTextbookBank(): Promise<ExtractedTextbookExerciseSeed[]> {
  if (cachedBank.length > 0) return Promise.resolve(cachedBank);
  if (!loadPromise) {
    loadPromise = Promise.all([
      import('./extractedTextbookExerciseBank.ts'),
      import('./mathF1Bank.ts'),
      import('./mathF4Bank.ts'),
      import('./advMathF6Bank.ts'),
      import('./mathStd5Bank.ts'),
    ])
      .then(([bankMod, mathF1Mod, mathF4Mod, advMathF6Mod, mathStd5Mod]) => {
        cachedBank = bankMod.FULL_EXTRACTED_TEXTBOOK_BANK;
        cachedMathF1DiagramFn = mathF1Mod.getMathF1DiagramSvg;
        cachedMathF4DiagramFn = mathF4Mod.getMathF4DiagramSvg;
        cachedAdvMathF6DiagramFn = advMathF6Mod.getAdvMathF6DiagramSvg;
        cachedMathStd5DiagramFn = mathStd5Mod.getMathStd5DiagramSvg;
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('elimika-question-bank-updated'));
        }
        return cachedBank;
      })
      .catch((err) => {
        loadPromise = null;
        console.warn('Textbook question bank lazy load failed:', err);
        return cachedBank;
      });
  }
  return loadPromise;
}
