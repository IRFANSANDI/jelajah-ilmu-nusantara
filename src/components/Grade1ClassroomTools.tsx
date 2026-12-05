import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Hand,
  HelpCircle,
  NotebookPen,
  RotateCcw,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { SubjectChapter } from '../game3d/curriculum/types';
import type { ReligionId, SubjectId } from '../game3d/inventoryData';
import {
  type ClassroomToolKind,
  getReligionPrayerData,
} from '../game3d/grade1NpcDialogues';

const NOTES_STORAGE_KEY = 'jelajah_ilmu_grade1_notes_v1';

export interface Grade1SavedNote {
  id: string;
  chapterId: string;
  chapterTitle: string;
  text: string;
  updatedAt: number;
}

function loadSavedNotes(): Grade1SavedNote[] {
  try {
    const raw = window.localStorage.getItem(NOTES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveNotesList(notes: Grade1SavedNote[]) {
  try {
    window.localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
  } catch {
    // Ignore storage quota issues safely
  }
}

interface Grade1ClassroomToolsProps {
  mode: ClassroomToolKind;
  chapter: SubjectChapter;
  subjectId: SubjectId;
  subjectName: string;
  playerName: string;
  religion: ReligionId;
  onReward?: (coins: number, score: number, message: string) => void;
  onClose: () => void;
}

export function Grade1ClassroomTools({
  mode,
  chapter,
  subjectName,
  playerName,
  religion,
  onReward,
  onClose,
}: Grade1ClassroomToolsProps) {
  const safePlayerName = playerName.trim() || 'Petualang Cilik';
  const prayerInfo = useMemo(() => getReligionPrayerData(religion), [religion]);

  // ── 1. Baca Buku State ──
  const bookPages = useMemo(() => {
    const pages: Array<{ heading: string; body: string; tip?: string }> = [
      {
        heading: `Mengenal ${chapter.title}`,
        body:
          chapter.tujuanPembelajaran?.[0] ||
          `Hari ini kita akan mempelajari materi seru ${subjectName}: ${chapter.title}.`,
        tip: chapter.visualCaption,
      },
    ];
    chapter.materiLengkap.forEach((m, idx) => {
      pages.push({
        heading: `Inti Pelajaran ${idx + 1}`,
        body: m,
        tip: chapter.contohSehariHari[idx] ? `Contoh: ${chapter.contohSehariHari[idx]}` : undefined,
      });
    });
    if (chapter.contohSehariHari.length > chapter.materiLengkap.length) {
      pages.push({
        heading: 'Contoh dalam Kehidupan Sehari-hari',
        body: chapter.contohSehariHari[chapter.contohSehariHari.length - 1],
      });
    }
    return pages;
  }, [chapter, subjectName]);
  const [bookPage, setBookPage] = useState(0);
  const [bookFinishedRewarded, setBookFinishedRewarded] = useState(false);

  // ── 2. Angkat Tangan Quick Check State ──
  const activeQuestion = chapter.questions[0] ?? null;
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answeredCorrectly, setAnsweredCorrectly] = useState(false);

  // ── 3. Bertanya Ibu Guru State ──
  const curiosityList = useMemo(() => {
    const firstMateri = chapter.materiLengkap[0] || `Kita belajar ${chapter.title} langkah demi langkah.`;
    const firstContoh =
      chapter.contohSehariHari[0] || `Kamu bisa mempraktikkannya langsung di rumah maupun di sekolah.`;
    const secondMateri =
      chapter.materiLengkap[1] ||
      chapter.tujuanPembelajaran?.[0] ||
      `Latihan rutin membuatmu semakin lancar memahami ${subjectName}.`;
    return [
      {
        q: `Bu Dewi, apa inti dari pelajaran "${chapter.title}" hari ini?`,
        a: `Pertanyaan bagus, ${safePlayerName}! ${firstMateri}`,
      },
      {
        q: `Bagaimana contoh nyata "${chapter.title}" di kehidupan sehari-hari?`,
        a: `Contoh mudahnya begini ya: ${firstContoh}`,
      },
      {
        q: `Supaya cepat bisa ${subjectName}, apa yang harus aku lakukan?`,
        a: `Sering membaca, berani bertanya, dan coba ingat ini ya: ${secondMateri}`,
      },
    ];
  }, [chapter, safePlayerName, subjectName]);
  const [selectedQuestionIdx, setSelectedQuestionIdx] = useState<number | null>(null);

  // ── 4. Buku Catatan State ──
  const [allNotes, setAllNotes] = useState<Grade1SavedNote[]>(() => loadSavedNotes());
  const existingChapterNote = useMemo(
    () => allNotes.find((n) => n.chapterId === chapter.id),
    [allNotes, chapter.id]
  );
  const [noteDraft, setNoteDraft] = useState<string>(() => existingChapterNote?.text ?? '');
  const [noteSavedBanner, setNoteSavedBanner] = useState(false);

  // ── 5. Mendengarkan Guru + Speech Synthesis State ──
  const lectureSteps = useMemo(() => {
    const steps: Array<{ label: string; text: string }> = [
      {
        label: 'Pembukaan Ibu Dewi',
        text: `Halo ${safePlayerName}! Mari kita simak bersama pelajaran ${subjectName} tentang ${chapter.title}.`,
      },
    ];
    chapter.materiLengkap.forEach((m, idx) => {
      steps.push({
        label: `Penjelasan ${idx + 1}`,
        text: m,
      });
    });
    if (chapter.contohSehariHari[0]) {
      steps.push({
        label: 'Contoh Sehari-hari',
        text: `Sebagai contoh di kehidupan kita: ${chapter.contohSehariHari[0]}`,
      });
    }
    return steps;
  }, [chapter, safePlayerName, subjectName]);
  const [lectureIdx, setLectureIdx] = useState(0);
  const [voiceEnabled, setVoiceEnabled] = useState(true);

  const speakIndonesian = useCallback(
    (text: string) => {
      if (!voiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
        return;
      }
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'id-ID';
        utter.rate = 0.94;
        utter.pitch = 1.08;
        const voices = window.speechSynthesis.getVoices();
        const idVoice = voices.find((v) => v.lang.toLowerCase().startsWith('id'));
        if (idVoice) utter.voice = idVoice;
        window.speechSynthesis.speak(utter);
      } catch {
        // Ignore browser TTS unavailability gracefully
      }
    },
    [voiceEnabled]
  );

  useEffect(() => {
    if (mode === 'listen' && lectureSteps[lectureIdx]) {
      speakIndonesian(lectureSteps[lectureIdx].text);
    } else if (mode === 'pray') {
      speakIndonesian(`${prayerInfo.greeting}. ${prayerInfo.prayerText} ${prayerInfo.closingWord}.`);
    }
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [mode, lectureIdx, lectureSteps, prayerInfo, speakIndonesian]);

  const handleClose = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    onClose();
  }, [onClose]);

  const handleSaveNote = () => {
    const trimmed = noteDraft.trim();
    if (!trimmed) return;
    const nextNotes = allNotes.filter((n) => n.chapterId !== chapter.id);
    const created: Grade1SavedNote = {
      id: `note-${chapter.id}`,
      chapterId: chapter.id,
      chapterTitle: chapter.title,
      text: trimmed,
      updatedAt: Date.now(),
    };
    const updated = [created, ...nextNotes];
    setAllNotes(updated);
    saveNotesList(updated);
    setNoteSavedBanner(true);
    onReward?.(5, 20, 'Catatan belajar tersimpan rapi di Bukumu!');
    window.setTimeout(() => setNoteSavedBanner(false), 2200);
  };

  const handleInsertSummary = () => {
    const autoText = [
      `Ringkasan ${chapter.title}:`,
      chapter.materiLengkap[0] ?? '',
      chapter.contohSehariHari[0] ? `Contoh: ${chapter.contohSehariHari[0]}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    setNoteDraft((prev) => (prev.trim() ? `${prev.trim()}\n\n${autoText}` : autoText));
  };

  const handleDeleteNote = (id: string) => {
    const updated = allNotes.filter((n) => n.id !== id);
    setAllNotes(updated);
    saveNotesList(updated);
    if (id === `note-${chapter.id}`) {
      setNoteDraft('');
    }
  };

  const headerMeta = (() => {
    switch (mode) {
      case 'book':
        return { title: 'Buku Bacaan Kelas 1', badge: subjectName, icon: <BookOpen className="w-5 h-5 text-sky-600" />, border: 'border-sky-300' };
      case 'raise-hand':
        return { title: 'Angkat Tangan & Jawab', badge: 'Ibu Dewi Memanggilmu', icon: <Hand className="w-5 h-5 text-amber-600" />, border: 'border-amber-300' };
      case 'pray':
        return { title: prayerInfo.title, badge: 'Sikap Santun & Khusyuk', icon: <Sparkles className="w-5 h-5 text-emerald-600" />, border: 'border-emerald-300' };
      case 'ask':
        return { title: 'Bertanya kepada Ibu Dewi', badge: chapter.title, icon: <HelpCircle className="w-5 h-5 text-indigo-600" />, border: 'border-indigo-300' };
      case 'note':
        return { title: 'Buku Catatan Kelas 1', badge: chapter.title, icon: <NotebookPen className="w-5 h-5 text-violet-600" />, border: 'border-violet-300' };
      case 'listen':
      default:
        return { title: 'Mendengarkan Ibu Dewi', badge: chapter.title, icon: <Volume2 className="w-5 h-5 text-rose-600" />, border: 'border-rose-300' };
    }
  })();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 sm:p-5">
      <div className={`w-full max-w-xl bg-white rounded-3xl border-4 ${headerMeta.border} shadow-2xl overflow-hidden text-slate-900`}>
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 bg-slate-50 border-b border-slate-200">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-white border border-slate-200 flex items-center justify-center shrink-0">
              {headerMeta.icon}
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500 truncate">
                {headerMeta.badge}
              </div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 truncate">
                {headerMeta.title}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Tutup"
            className="min-w-[44px] min-h-[44px] rounded-2xl bg-slate-200 hover:bg-slate-300 text-slate-800 flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 max-h-[75vh] overflow-y-auto space-y-4">
          {/* 1. BACA BUKU */}
          {mode === 'book' && (
            <>
              <div className="flex items-center justify-between text-xs font-bold text-sky-700 bg-sky-50 border border-sky-200 rounded-xl px-3 py-2">
                <span>Halaman {bookPage + 1} dari {bookPages.length}</span>
                <span>{chapter.title}</span>
              </div>
              <div className="bg-amber-50/70 border-2 border-amber-200 rounded-2xl p-4 sm:p-5 space-y-3">
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                  {bookPages[bookPage]?.heading}
                </h3>
                <p className="text-sm sm:text-base leading-relaxed text-slate-800 font-medium">
                  {bookPages[bookPage]?.body}
                </p>
                {bookPages[bookPage]?.tip && (
                  <div className="bg-white border border-amber-200 rounded-xl p-3 text-xs sm:text-sm text-amber-900 font-semibold">
                    {bookPages[bookPage].tip}
                  </div>
                )}
              </div>
              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  disabled={bookPage === 0}
                  onClick={() => setBookPage((p) => Math.max(0, p - 1))}
                  className="min-h-[44px] px-4 rounded-xl border-2 border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 text-sm font-bold text-slate-700"
                >
                  Sebelumnya
                </button>
                {bookPage < bookPages.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      const next = bookPage + 1;
                      setBookPage(next);
                      if (next === bookPages.length - 1 && !bookFinishedRewarded) {
                        setBookFinishedRewarded(true);
                        onReward?.(5, 20, 'Hebat! Kamu membaca buku materi sampai halaman terakhir!');
                      }
                    }}
                    className="min-h-[44px] px-5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-extrabold"
                  >
                    Berikutnya
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      if (!bookFinishedRewarded) {
                        setBookFinishedRewarded(true);
                        onReward?.(5, 20, 'Hebat! Kamu membaca buku materi sampai selesai!');
                      }
                      handleClose();
                    }}
                    className="min-h-[44px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-extrabold"
                  >
                    Selesai Membaca
                  </button>
                )}
              </div>
            </>
          )}

          {/* 2. ANGKAT TANGAN */}
          {mode === 'raise-hand' && (
            <>
              <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-4 text-sm text-amber-950 font-semibold">
                Ibu Dewi: &ldquo;Wah, {safePlayerName} angkat tangan dengan sopan! Ayo coba jawab pertanyaan ini ya:&rdquo;
              </div>
              {activeQuestion ? (
                <div className="space-y-3">
                  <p className="text-base font-extrabold text-slate-900">
                    {activeQuestion.prompt}
                  </p>
                  <div className="space-y-2">
                    {activeQuestion.options.map((opt, idx) => {
                      const chosen = selectedAnswer === idx;
                      const isRight = idx === activeQuestion.correctIndex;
                      let btnCls = 'bg-slate-50 hover:bg-amber-50 border-slate-200 text-slate-900';
                      if (chosen) {
                        btnCls = isRight
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                          : 'bg-rose-50 border-rose-400 text-rose-950';
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            setSelectedAnswer(idx);
                            if (isRight && !answeredCorrectly) {
                              setAnsweredCorrectly(true);
                              onReward?.(10, 40, `Ibu Dewi memuji ${safePlayerName}: "Pintar sekali!"`);
                            }
                          }}
                          className={`w-full min-h-[48px] text-left px-4 py-2.5 rounded-2xl border-2 text-sm font-bold transition-colors ${btnCls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {selectedAnswer !== null && (
                    <div
                      className={`p-3 rounded-xl text-sm font-semibold border ${
                        selectedAnswer === activeQuestion.correctIndex
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                          : 'bg-rose-50 border-rose-300 text-rose-900'
                      }`}
                    >
                      {selectedAnswer === activeQuestion.correctIndex
                        ? `Benar sekali! ${activeQuestion.penjelasan}`
                        : 'Belum tepat, tidak apa-apa! Coba pilih jawaban lainnya ya.'}
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-sm text-slate-700">
                  Ibu Dewi tersenyum bangga melihat keberanianmu mengangkat tangan!
                </p>
              )}
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={handleClose}
                  className="min-h-[44px] px-5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-sm font-extrabold"
                >
                  Tutup &amp; Lanjut Belajar
                </button>
              </div>
            </>
          )}

          {/* 3. BERDOA */}
          {mode === 'pray' && (
            <>
              <div className="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-extrabold text-emerald-900">
                    {prayerInfo.greeting}
                  </span>
                  <button
                    type="button"
                    onClick={() => setVoiceEnabled((v) => !v)}
                    className="min-h-[38px] px-3 rounded-xl bg-white border border-emerald-300 text-emerald-800 text-xs font-bold flex items-center gap-1.5"
                  >
                    {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                    {voiceEnabled ? 'Suara ON' : 'Suara OFF'}
                  </button>
                </div>
                <p className="text-base leading-relaxed font-semibold text-slate-800">
                  {prayerInfo.prayerText}
                </p>
                <div className="text-sm font-extrabold text-emerald-800 pt-1">
                  — {prayerInfo.closingWord} —
                </div>
              </div>
              <div className="flex justify-between gap-2">
                <button
                  type="button"
                  onClick={() =>
                    speakIndonesian(`${prayerInfo.greeting}. ${prayerInfo.prayerText} ${prayerInfo.closingWord}.`)
                  }
                  className="min-h-[44px] px-4 rounded-xl border-2 border-emerald-200 bg-white hover:bg-emerald-50 text-emerald-800 text-sm font-bold flex items-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" /> Baca Ulang
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onReward?.(3, 15, 'Doa selesai dengan khusyuk. Selamat belajar!');
                    handleClose();
                  }}
                  className="min-h-[44px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-extrabold flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" /> Selesai Berdoa
                </button>
              </div>
            </>
          )}

          {/* 4. BERTANYA */}
          {mode === 'ask' && (
            <>
              <p className="text-sm font-semibold text-slate-700">
                Pilih pertanyaan yang ingin kamu tanyakan kepada Ibu Dewi:
              </p>
              <div className="space-y-2">
                {curiosityList.map((item, idx) => (
                  <button
                    key={item.q}
                    type="button"
                    onClick={() => setSelectedQuestionIdx(idx)}
                    className={`w-full min-h-[46px] text-left px-4 py-2.5 rounded-2xl border-2 text-sm font-bold transition-colors ${
                      selectedQuestionIdx === idx
                        ? 'bg-indigo-50 border-indigo-500 text-indigo-950'
                        : 'bg-slate-50 hover:bg-indigo-50/60 border-slate-200 text-slate-900'
                    }`}
                  >
                    {item.q}
                  </button>
                ))}
              </div>
              {selectedQuestionIdx !== null && (
                <div className="bg-indigo-50 border-2 border-indigo-200 rounded-2xl p-4 space-y-1.5">
                  <div className="text-xs font-extrabold uppercase tracking-wide text-indigo-700">
                    Jawaban Ibu Dewi
                  </div>
                  <p className="text-sm sm:text-base font-medium text-slate-900 leading-relaxed">
                    {curiosityList[selectedQuestionIdx].a}
                  </p>
                </div>
              )}
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={handleClose}
                  className="min-h-[44px] px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-extrabold"
                >
                  Terima Kasih, Bu Dewi
                </button>
              </div>
            </>
          )}

          {/* 5. MENCATAT */}
          {mode === 'note' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-600">
                  Tulis poin penting pelajaran agar mudah diingat:
                </span>
                <button
                  type="button"
                  onClick={handleInsertSummary}
                  className="min-h-[38px] px-3 rounded-xl bg-violet-100 hover:bg-violet-200 text-violet-900 text-xs font-extrabold"
                >
                  + Ringkasan Otomatis
                </button>
              </div>
              <textarea
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                rows={4}
                placeholder={`Tulis catatan ${chapter.title} di sini...`}
                className="w-full rounded-2xl border-2 border-violet-200 bg-violet-50/40 p-3 text-sm font-medium text-slate-900 focus:outline-none focus:border-violet-500"
              />
              {noteSavedBanner && (
                <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-xl px-3 py-2 text-xs font-extrabold">
                  Catatan tersimpan permanen di Buku Catatanmu!
                </div>
              )}
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleSaveNote}
                  disabled={!noteDraft.trim()}
                  className="min-h-[44px] px-5 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-40 text-white text-sm font-extrabold"
                >
                  Simpan Catatan
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="min-h-[44px] px-4 rounded-xl border-2 border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-bold"
                >
                  Tutup
                </button>
              </div>
              {allNotes.length > 0 && (
                <div className="pt-2 border-t border-slate-200 space-y-2">
                  <div className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
                    Catatan Tersimpan ({allNotes.length})
                  </div>
                  <div className="space-y-2 max-h-36 overflow-y-auto">
                    {allNotes.map((note) => (
                      <div
                        key={note.id}
                        className="flex items-start justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-extrabold text-slate-800 truncate">{note.chapterTitle}</div>
                          <div className="text-slate-600 whitespace-pre-line line-clamp-2">{note.text}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteNote(note.id)}
                          aria-label="Hapus catatan"
                          className="min-w-[34px] min-h-[34px] rounded-lg bg-white hover:bg-rose-50 text-slate-500 hover:text-rose-600 border border-slate-200 flex items-center justify-center shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {/* 6. MENDENGARKAN GURU */}
          {mode === 'listen' && (
            <>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-1.5">
                  Langkah {lectureIdx + 1} / {lectureSteps.length} · {lectureSteps[lectureIdx]?.label}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const next = !voiceEnabled;
                    setVoiceEnabled(next);
                    if (!next && typeof window !== 'undefined' && 'speechSynthesis' in window) {
                      window.speechSynthesis.cancel();
                    }
                  }}
                  className="min-h-[40px] px-3 rounded-xl border border-rose-200 bg-rose-50 text-rose-900 text-xs font-extrabold flex items-center gap-1.5"
                >
                  {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                  {voiceEnabled ? 'Suara ON' : 'Suara OFF'}
                </button>
              </div>
              <div className="bg-rose-50/70 border-2 border-rose-200 rounded-2xl p-4 sm:p-5">
                <div className="text-xs font-extrabold text-rose-700 mb-1">Ibu Dewi menjelaskan:</div>
                <p className="text-base leading-relaxed font-medium text-slate-900">
                  &ldquo;{lectureSteps[lectureIdx]?.text}&rdquo;
                </p>
              </div>
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => speakIndonesian(lectureSteps[lectureIdx]?.text ?? '')}
                  className="min-h-[44px] px-4 rounded-xl border-2 border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-bold flex items-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" /> Ulangi
                </button>
                {lectureIdx < lectureSteps.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setLectureIdx((i) => Math.min(lectureSteps.length - 1, i + 1))}
                    className="min-h-[44px] px-5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-extrabold"
                  >
                    Lanjutkan
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      onReward?.(8, 30, 'Keren! Kamu mendengarkan penjelasan Ibu Dewi sampai selesai!');
                      handleClose();
                    }}
                    className="min-h-[44px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-extrabold"
                  >
                    Selesai Mendengarkan
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
