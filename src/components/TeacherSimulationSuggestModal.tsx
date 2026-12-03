import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Lightbulb,
  Send,
  ThumbsUp,
  X,
} from 'lucide-react';
import {
  type TeacherSimulationSuggestionDoc,
  submitSimulationSuggestionToCloud,
  subscribeToSimulationSuggestions,
  upvoteSimulationSuggestionInCloud,
} from '../firebase';

export interface TeacherSimulationSuggestModalProps {
  isOpen: boolean;
  onClose: () => void;
  darkMode?: boolean;
  initialSubject?: string;
  initialClass?: string;
}

const SUBJECT_OPTIONS = [
  'Geography',
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'Computer Science / ICT',
  'Agriculture',
];

const CLASS_OPTIONS = [
  'Form 1',
  'Form 2',
  'Form 3',
  'Form 4',
  'Form 5',
  'Form 6',
];

const VOTED_IDS_STORAGE_KEY = 'elimika_teacher_sim_upvoted_ids_v1';

export const TeacherSimulationSuggestModal: React.FC<TeacherSimulationSuggestModalProps> = ({
  isOpen,
  onClose,
  darkMode = false,
  initialSubject = 'Geography',
  initialClass = 'Form 3',
}) => {
  const [subject, setSubject] = useState<string>(initialSubject);
  const [cls, setCls] = useState<string>(initialClass);
  const [topicTitle, setTopicTitle] = useState<string>('');
  const [abstractConcept, setAbstractConcept] = useState<string>('');
  const [teacherName, setTeacherName] = useState<string>('');
  const [schoolName, setSchoolName] = useState<string>('');
  const [contactInfo, setContactInfo] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedSuccess, setSubmittedSuccess] = useState<boolean>(false);

  const [suggestions, setSuggestions] = useState<TeacherSimulationSuggestionDoc[]>([]);
  const [filterSubject, setFilterSubject] = useState<string>('All');
  const [upvotedIds, setUpvotedIds] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(VOTED_IDS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    if (initialSubject) {
      const matched = SUBJECT_OPTIONS.find(
        (s) => s.toLowerCase() === initialSubject.toLowerCase()
      );
      if (matched) setSubject(matched);
    }
  }, [initialSubject]);

  useEffect(() => {
    if (initialClass && CLASS_OPTIONS.includes(initialClass)) {
      setCls(initialClass);
    }
  }, [initialClass]);

  useEffect(() => {
    if (!isOpen) return;
    const unsub = subscribeToSimulationSuggestions((items) => {
      setSuggestions(items);
    });
    return () => unsub();
  }, [isOpen]);

  const filteredSuggestions = useMemo(() => {
    if (filterSubject === 'All') return suggestions;
    return suggestions.filter(
      (s) => s.subject.toLowerCase() === filterSubject.toLowerCase()
    );
  }, [suggestions, filterSubject]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanTopic = topicTitle.trim();
    const cleanConcept = abstractConcept.trim();
    const cleanTeacher = teacherName.trim();
    const cleanSchool = schoolName.trim();

    if (cleanTopic.length < 3) {
      setErrorMsg('Please enter the missing simulation topic or subtopic (at least 3 characters).');
      return;
    }
    if (cleanConcept.length < 10) {
      setErrorMsg('Please describe what abstract concept or 3D interaction students need to see.');
      return;
    }
    if (cleanTeacher.length < 2) {
      setErrorMsg('Please enter your name (e.g., Mwl. Asha M.).');
      return;
    }

    setSubmitting(true);
    try {
      const created = await submitSimulationSuggestionToCloud({
        subject,
        cls,
        topicTitle: cleanTopic,
        abstractConcept: cleanConcept,
        teacherName: cleanTeacher,
        schoolName: cleanSchool || 'Tanzania Secondary School',
        contactInfo: contactInfo.trim() || undefined,
      });

      setSuggestions((prev) => [
        created,
        ...prev.filter((item) => item.id !== created.id),
      ]);
      setTopicTitle('');
      setAbstractConcept('');
      setSubmittedSuccess(true);
      window.setTimeout(() => setSubmittedSuccess(false), 4000);
    } catch {
      setErrorMsg('Could not save your suggestion. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpvote = async (item: TeacherSimulationSuggestionDoc) => {
    if (upvotedIds[item.id]) return;

    const nextVoted = { ...upvotedIds, [item.id]: true };
    setUpvotedIds(nextVoted);
    try {
      localStorage.setItem(VOTED_IDS_STORAGE_KEY, JSON.stringify(nextVoted));
    } catch {
      // ignore
    }

    const updated = await upvoteSimulationSuggestionInCloud(item);
    setSuggestions((prev) =>
      prev
        .map((s) => (s.id === updated.id ? updated : s))
        .sort((a, b) => b.upvotes - a.upvotes)
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="suggest-sim-modal-title"
    >
      <div
        className={`w-full max-w-5xl rounded-2xl border shadow-2xl overflow-hidden flex flex-col max-h-[92vh] ${
          darkMode
            ? 'bg-[#0c1220] border-slate-800 text-slate-100'
            : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        {/* Top Modal Header */}
        <div
          className={`px-5 py-4 border-b flex items-center justify-between gap-3 shrink-0 ${
            darkMode ? 'bg-[#101829] border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0">
              <Lightbulb className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="suggest-sim-modal-title"
                className="text-base sm:text-lg font-extrabold tracking-tight truncate"
              >
                Teacher 3D Simulation Request Board
              </h2>
              <p
                className={`text-xs truncate ${
                  darkMode ? 'text-slate-400' : 'text-slate-600'
                }`}
              >
                Tell us which abstract topic is hard to teach on the chalkboard so we can build it in interactive 3D
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close suggestion modal"
            className={`w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer transition-colors shrink-0 ${
              darkMode
                ? 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Two-Column Body: Left Form + Right Teacher Community Board */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12">
          {/* LEFT: Suggestion Form */}
          <form
            onSubmit={(e) => void handleSubmit(e)}
            className={`lg:col-span-6 p-5 sm:p-6 space-y-4 border-b lg:border-b-0 lg:border-r ${
              darkMode ? 'border-slate-800' : 'border-slate-200'
            }`}
          >
            <div>
              <h3 className="text-sm font-extrabold">
                Suggest a Missing 3D Simulation
              </h3>
              <p
                className={`text-xs mt-0.5 ${
                  darkMode ? 'text-slate-400' : 'text-slate-600'
                }`}
              >
                Aligned with the Tanzania Institute of Education (TIE) syllabus &amp; NECTA practicals
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">
                  Subject
                </label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border text-xs font-bold focus:outline-none focus:border-teal-500 ${
                    darkMode
                      ? 'bg-slate-900 border-slate-700 text-white'
                      : 'bg-slate-50 border-slate-300 text-slate-900'
                  }`}
                >
                  {SUBJECT_OPTIONS.map((subj) => (
                    <option key={subj} value={subj}>
                      {subj}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">
                  Class / Form Level
                </label>
                <select
                  value={cls}
                  onChange={(e) => setCls(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border text-xs font-bold focus:outline-none focus:border-teal-500 ${
                    darkMode
                      ? 'bg-slate-900 border-slate-700 text-white'
                      : 'bg-slate-50 border-slate-300 text-slate-900'
                  }`}
                >
                  {CLASS_OPTIONS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">
                Missing Topic or Subtopic Title <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                maxLength={200}
                value={topicTitle}
                onChange={(e) => setTopicTitle(e.target.value)}
                placeholder="e.g., 3D Karst Limestone Cavern (Stalactites, Stalagmites & Pillars)"
                className={`w-full px-3.5 py-2 rounded-xl border text-xs focus:outline-none focus:border-teal-500 ${
                  darkMode
                    ? 'bg-slate-900 border-slate-700 text-white placeholder-slate-500'
                    : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
                }`}
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">
                What Abstract Concept Should Students See &amp; Control in 3D?{' '}
                <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={4}
                required
                maxLength={1500}
                value={abstractConcept}
                onChange={(e) => setAbstractConcept(e.target.value)}
                placeholder="Describe what is difficult for students to picture from a flat 2D textbook diagram, and what sliders or 3D parts they should interact with..."
                className={`w-full px-3.5 py-2 rounded-xl border text-xs leading-relaxed focus:outline-none focus:border-teal-500 ${
                  darkMode
                    ? 'bg-slate-900 border-slate-700 text-white placeholder-slate-500'
                    : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
                }`}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">
                  Teacher Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={teacherName}
                  onChange={(e) => setTeacherName(e.target.value)}
                  placeholder="e.g., Mwl. Josephat M."
                  className={`w-full px-3.5 py-2 rounded-xl border text-xs focus:outline-none focus:border-teal-500 ${
                    darkMode
                      ? 'bg-slate-900 border-slate-700 text-white placeholder-slate-500'
                      : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
                  }`}
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">
                  School Name
                </label>
                <input
                  type="text"
                  maxLength={160}
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  placeholder="e.g., Tabora Boys Secondary"
                  className={`w-full px-3.5 py-2 rounded-xl border text-xs focus:outline-none focus:border-teal-500 ${
                    darkMode
                      ? 'bg-slate-900 border-slate-700 text-white placeholder-slate-500'
                      : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
                  }`}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">
                Optional Phone / WhatsApp or Email (for feedback when built)
              </label>
              <input
                type="text"
                maxLength={160}
                value={contactInfo}
                onChange={(e) => setContactInfo(e.target.value)}
                placeholder="Optional contact"
                className={`w-full px-3.5 py-2 rounded-xl border text-xs focus:outline-none focus:border-teal-500 ${
                  darkMode
                    ? 'bg-slate-900 border-slate-700 text-white placeholder-slate-500'
                    : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
                }`}
              />
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-500 dark:text-rose-300 text-xs font-semibold">
                {errorMsg}
              </div>
            )}

            {submittedSuccess && (
              <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  Asante Mwalimu! Your 3D simulation suggestion has been added to the request board.
                </span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-10 rounded-xl bg-teal-600 hover:bg-teal-500 disabled:opacity-60 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Send className="w-4 h-4" />
              <span>
                {submitting ? 'Submitting Suggestion...' : 'Submit Missing Simulation'}
              </span>
            </button>
          </form>

          {/* RIGHT: Requested Simulations & Teacher Upvotes */}
          <div className="lg:col-span-6 p-5 sm:p-6 flex flex-col space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-extrabold">
                  Requested by Teachers ({filteredSuggestions.length})
                </h3>
                <p
                  className={`text-xs ${
                    darkMode ? 'text-slate-400' : 'text-slate-600'
                  }`}
                >
                  Vote on topics you also want prioritized next
                </p>
              </div>

              <select
                aria-label="Filter requested simulations by subject"
                value={filterSubject}
                onChange={(e) => setFilterSubject(e.target.value)}
                className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${
                  darkMode
                    ? 'bg-slate-900 border-slate-700 text-slate-200'
                    : 'bg-slate-50 border-slate-300 text-slate-800'
                }`}
              >
                <option value="All">All Subjects</option>
                {SUBJECT_OPTIONS.map((subj) => (
                  <option key={subj} value={subj}>
                    {subj}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-3 max-h-[430px] overflow-y-auto pr-1">
              {filteredSuggestions.map((item) => {
                const hasVoted = Boolean(upvotedIds[item.id]);
                return (
                  <div
                    key={item.id}
                    className={`rounded-xl border p-3.5 space-y-2 transition-colors ${
                      darkMode
                        ? 'bg-slate-900/70 border-slate-800'
                        : 'bg-slate-50/80 border-slate-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                          <span className="text-teal-600 dark:text-teal-400">
                            {item.subject} · {item.cls}
                          </span>
                          <span
                            className={`text-[10px] font-bold ${
                              item.status === 'planned'
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {item.status === 'planned' ? 'Planned for 3D Build' : 'Teacher Suggestion'}
                          </span>
                        </div>
                        <h4 className="text-xs sm:text-sm font-extrabold mt-0.5 leading-snug">
                          {item.topicTitle}
                        </h4>
                      </div>

                      <button
                        type="button"
                        onClick={() => void handleUpvote(item)}
                        disabled={hasVoted}
                        title={
                          hasVoted
                            ? 'You already supported this simulation'
                            : 'Upvote this simulation request'
                        }
                        className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors ${
                          hasVoted
                            ? 'bg-teal-600/20 border-teal-500/50 text-teal-600 dark:text-teal-300'
                            : darkMode
                            ? 'bg-slate-800 border-slate-700 text-slate-200 hover:border-teal-500'
                            : 'bg-white border-slate-300 text-slate-800 hover:border-teal-500'
                        }`}
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        <span className="font-mono tabular-nums">{item.upvotes}</span>
                      </button>
                    </div>

                    <p
                      className={`text-xs leading-relaxed ${
                        darkMode ? 'text-slate-300' : 'text-slate-600'
                      }`}
                    >
                      {item.abstractConcept}
                    </p>

                    <div
                      className={`text-[11px] flex items-center justify-between pt-1 border-t ${
                        darkMode
                          ? 'border-slate-800 text-slate-400'
                          : 'border-slate-200/80 text-slate-500'
                      }`}
                    >
                      <span>
                        Suggested by <strong>{item.teacherName}</strong>
                        {item.schoolName ? ` · ${item.schoolName}` : ''}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherSimulationSuggestModal;
