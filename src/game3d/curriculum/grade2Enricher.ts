import { LocalRegionId, ReligionId, SubjectId } from '../inventoryData';
import {
  GRADE2_CURATED_MULTI_QUESTIONS,
  GRADE2_MULOK_REGION_PACKS,
  GRADE2_SUBMATERI_BLUEPRINTS,
  getGrade2SubjectMentorInfo,
} from './grade2SubmateriBank';
import { QuestionItem, SubjectChapter, SubmateriUnit } from './types';
import { Grade2SimProgress } from '../grade2State';

export function getGrade2ChapterSemester(ch: SubjectChapter): 1 | 2 {
  if (ch.semester === 1 || ch.semester === 2) return ch.semester;
  const totalSplitMap: Record<SubjectId, number> = {
    'bahasa-indonesia': 4, // Bab 1-4 S1, Bab 5-8 S2
    matematika: 4, // Bab 1-4 S1, Bab 5-8 S2
    ipas: 3, // Bab 1-3 S1, Bab 4-6 S2
    pancasila: 3, // Bab 1-3 S1, Bab 4-6 S2
    pjok: 3, // Bab 1-3 S1, Bab 4-5 S2
    'seni-budaya': 3, // Bab 1-3 S1, Bab 4-5 S2
    'bahasa-inggris': 3, // Bab 1-3 S1, Bab 4-5 S2
    agama: 2, // Bab 1-2 S1, Bab 3-4 S2
    'muatan-lokal': 2, // Bab 1-2 S1, Bab 3-4 S2
  };
  const s1Max = totalSplitMap[ch.subjectId] ?? 2;
  return ch.chapterNumber <= s1Max ? 1 : 2;
}

function getVisualEmojiForSubject(subjectId: SubjectId, stepIdx: number): string {
  const map: Record<SubjectId, [string, string, string]> = {
    'bahasa-indonesia': ['📖', '✍️', '💬'],
    matematika: ['🔢', '🧮', '📏'],
    ipas: ['🌱', '🦋', '🌦️'],
    pancasila: ['🦅', '🤝', '🏡'],
    agama: ['🕌', '🙏', '💖'],
    pjok: ['🏃', '⚽', '🥗'],
    'seni-budaya': ['🎨', '🎵', '🖼️'],
    'bahasa-inggris': ['🗣️', '📘', '✨'],
    'muatan-lokal': ['🏯', '🥁', '🍲'],
  };
  return map[subjectId]?.[stepIdx % 3] ?? '📘';
}

function splitSubjectTopicsFromTitle(title: string): [string, string, string] {
  const clean = title.replace(/^Bab \d+:\s*/i, '').trim();
  const byAmp = clean
    .split(/\s*(?:&|,|dan)\s*/i)
    .map((s) => s.trim())
    .filter((s) => s.length >= 3);

  if (byAmp.length >= 3) {
    return [
      `Mengenal ${byAmp[0]}`,
      `Memahami ${byAmp[1]}`,
      `Penerapan ${byAmp[2]}`,
    ];
  }
  if (byAmp.length === 2) {
    return [
      `Mengenal Konsep ${byAmp[0]}`,
      `Memahami ${byAmp[1]}`,
      `Praktik & Cerita Nyata ${clean}`,
    ];
  }
  return [
    `Mengenal Dasar ${clean}`,
    `Contoh & Penerapan ${clean}`,
    `Latihan Mandiri ${clean}`,
  ];
}

function deriveSubjectSpecificExtras(ch: SubjectChapter): QuestionItem[] {
  const extras: QuestionItem[] = [];
  const cleanTitle = ch.title.replace(/^Bab \d+:\s*/i, '').trim();

  // Derive True/False item from the chapter's first core lesson statement
  const coreFact = ch.materiLengkap[0] ?? `Mempelajari ${cleanTitle} membantu kita lebih terampil.`;
  extras.push({
    id: `${ch.id}-gen-tf1`,
    qKind: 'benar-salah',
    prompt: `Pernyataan Benar atau Salah tentang ${cleanTitle}: "${coreFact}"`,
    options: ['Benar', 'Salah', 'Tidak tahu'],
    correctIndex: 0,
    penjelasan: `BENAR. Penjelasan tersebut merupakan konsep inti pada materi ${cleanTitle}.`,
    hints: ['Baca ulang materi penjelasan guru di tahap 1.', 'Apakah isi kalimat ini sesuai dengan pelajaran bab ini?'],
    skillTag: cleanTitle.slice(0, 30),
  });

  // Derive True/False #2 using common misconception
  extras.push({
    id: `${ch.id}-gen-tf2`,
    qKind: 'benar-salah',
    prompt: `Pernyataan: Saat belajar ${cleanTitle}, anak Kelas 2 tidak perlu membaca petunjuk atau contoh nyata sebelum mencoba soal.`,
    options: ['Benar', 'Salah', 'Bebas saja'],
    correctIndex: 1,
    penjelasan: 'SALAH. Membaca penjelasan dan contoh nyata lebih dulu membuat kita memahami cara menjawab soal dengan tepat.',
    hints: ['Ingat urutan belajar di kelas: Materi -> Contoh -> Latihan.', 'Apakah baik langsung menebak tanpa paham materi?'],
    skillTag: 'Kebiasaan Belajar Kelas 2',
  });

  // Derive Pilih-Tindakan grounded in contohSehariHari or tantanganPetualangan
  const ex1 = ch.contohSehariHari[0] ?? `Menerapkan ${cleanTitle} bersama teman dengan tertib.`;
  extras.push({
    id: `${ch.id}-gen-act1`,
    qKind: 'pilih-tindakan',
    prompt: `Situasi Nyata (${cleanTitle}): Bagaimana sikap dan tindakan terbaik anak Kelas 2 saat berada di ${ch.tantanganPetualangan.title}?`,
    options: [
      `Mencoba langkah nyata: ${ex1}`,
      'Mengabaikan arahan guru dan teman di desa',
      'Berlari terburu-buru tanpa memperhatikan aturan',
    ],
    correctIndex: 0,
    penjelasan: `Tindakan paling tepat dan teladan adalah mempraktikkan langsung contoh nyata: ${ex1}`,
    hints: ['Pilih tindakan yang paling sopan, hati-hati, dan sesuai contoh pelajaran.', 'Perhatikan nama tempat tantangan pada bab ini.'],
    skillTag: `Penerapan ${cleanTitle.slice(0, 24)}`,
  });

  // Derive Matching item from subject learning facts
  if (ch.tujuanPembelajaran.length >= 2) {
    extras.push({
      id: `${ch.id}-gen-match1`,
      qKind: 'mencocokkan',
      prompt: `Cocokkan bagian materi ${cleanTitle} berikut agar menjadi pasangan yang bermakna!`,
      options: ['Pasangkan kartu dengan benar', '', ''],
      correctIndex: 0,
      penjelasan: 'Mencocokkan tujuan, contoh nyata, dan misi membantu mengingat hubungan konsep pelajaran.',
      skillTag: cleanTitle.slice(0, 28),
      matchingPairs: [
        {
          id: `${ch.id}-mp1`,
          left: 'Materi Pokok',
          right: (ch.tujuanPembelajaran[0] ?? cleanTitle).slice(0, 48),
        },
        {
          id: `${ch.id}-mp2`,
          left: 'Contoh di Desa',
          right: (ch.contohSehariHari[0] ?? 'Belajar bersama teman').slice(0, 48),
        },
        {
          id: `${ch.id}-mp3`,
          left: 'Lokasi Tantangan',
          right: ch.tantanganPetualangan.title.slice(0, 48),
        },
      ],
    });
  }

  // Subject-tailored authentic numeric / sentence / story items
  if (ch.subjectId === 'matematika') {
    const chNum = ch.chapterNumber;
    const sampleNums: Record<number, { q: string; ans: number; eq: string; unit?: string }> = {
      1: { q: 'Di kebun ada 2 kotak berisi 10 mangga dan 8 mangga lepas. Berapa jumlah semua mangga?', ans: 28, eq: '20 + 8 = ...', unit: 'mangga' },
      2: { q: 'Bilangan yang terbentuk dari 6 puluhan dan 4 satuan adalah...', ans: 64, eq: '60 + 4 = ...' },
      3: { q: 'Hitung hasil penjumlahan: 35 + 27 = ...', ans: 62, eq: '35 + 27 = ...' },
      4: { q: 'Hitung hasil pengurangan: 52 - 19 = ...', ans: 33, eq: '52 - 19 = ...' },
      5: { q: 'Ada 4 rak buku, setiap rak berisi 5 buku. Total semua buku adalah (4 × 5) = ...', ans: 20, eq: '5 + 5 + 5 + 5 = ...', unit: 'buku' },
      6: { q: '24 permen dibagi sama rata untuk 6 anak. Setiap anak menerima ... permen.', ans: 4, eq: '24 : 6 = ...', unit: 'permen' },
      7: { q: 'Panjang pita merah 1 meter ditambah 35 cm sama dengan ... cm.', ans: 135, eq: '100 cm + 35 cm = ...', unit: 'cm' },
      8: { q: 'Sebuah balok memiliki berapa sisi? Ketik jumlah sisinya!', ans: 6, eq: 'Jumlah sisi balok = ...', unit: 'sisi' },
    };
    const spec = sampleNums[chNum] ?? sampleNums[1];
    extras.push({
      id: `${ch.id}-gen-num1`,
      qKind: 'isian-angka',
      prompt: spec.q,
      options: [String(spec.ans), String(spec.ans + 2), String(Math.max(1, spec.ans - 2))],
      correctIndex: 0,
      numericAnswer: spec.ans,
      numericUnit: spec.unit,
      penjelasan: `Jawaban yang tepat adalah ${spec.ans}${spec.unit ? ` ${spec.unit}` : ''}. (${spec.eq.replace('...', String(spec.ans))})`,
      visualAid: {
        scene: 'count-items',
        caption: `Latihan Hitung ${cleanTitle}`,
        equationText: spec.eq,
      },
      skillTag: cleanTitle.slice(0, 28),
    });
  } else if (ch.subjectId === 'bahasa-indonesia') {
    const words =
      ch.chapterNumber <= 2
        ? ['Ibu', 'Dewi', 'membaca', 'cerita', 'di', 'kelas.']
        : ch.chapterNumber <= 4
        ? ['Siti', 'menyiram', 'bunga', 'mawar', 'setiap', 'pagi.']
        : ch.chapterNumber <= 6
        ? ['Di', 'mana', 'letak', 'perpustakaan', 'Desa', 'Ceria?']
        : ['Hutan', 'hijau', 'membuat', 'udara', 'desa', 'sejuk.'];
    extras.push({
      id: `${ch.id}-gen-sent1`,
      qKind: 'susun-kalimat',
      prompt: 'Susun kata acak berikut menjadi kalimat Bahasa Indonesia yang tepat!',
      options: ['Susun kata dengan benar', '', ''],
      correctIndex: 0,
      wordBank: words,
      penjelasan: `Kalimat yang benar dan rapi adalah: "${words.join(' ')}"`,
      skillTag: 'Menyusun Kalimat Efektif',
    });
  } else if (ch.subjectId === 'bahasa-inggris') {
    const engWords =
      ch.chapterNumber <= 2
        ? ['I', 'like', 'sweet', 'red', 'apples.']
        : ['The', 'book', 'is', 'on', 'the', 'table.'];
    extras.push({
      id: `${ch.id}-gen-engsent`,
      qKind: 'susun-kalimat',
      prompt: 'Arrange these English words into a correct sentence!',
      options: ['Arrange words', '', ''],
      correctIndex: 0,
      wordBank: engWords,
      penjelasan: `Correct sentence: "${engWords.join(' ')}"`,
      skillTag: 'English Sentence Order',
    });
  } else if (ch.subjectId === 'pancasila' || ch.subjectId === 'agama') {
    extras.push({
      id: `${ch.id}-gen-story1`,
      qKind: 'cerita',
      prompt: `Kisah Desa Ceria: Saat teman lupa membawa pensil ketika ulangan, sikap terpuji sesuai pelajaran "${cleanTitle}" adalah...`,
      options: [
        'Meminjamkan pensil cadangan dengan tulus dan ramah',
        'Membiarkannya kebingungan sendirian',
        'Menertawakannya di depan kelas',
      ],
      correctIndex: 0,
      penjelasan: 'Berbagi dan menolong teman yang membutuhkan mencerminkan akhlak mulia dan nilai Pancasila.',
      visualAid: {
        scene: 'story-scene',
        caption: 'Kisah Sikap Terpuji di Sekolah Desa Ceria',
        items: [
          { label: 'Saling Membantu', emoji: '🤝', color: '#DBEAFE' },
          { label: 'Belajar Rukun', emoji: '🌟', color: '#FEF3C7' },
        ],
      },
      skillTag: 'Sikap Teladan Harian',
    });
  }

  return extras;
}

export function buildGrade2SubmateriForChapter(
  ch: SubjectChapter,
  localRegion: LocalRegionId = 'jawa'
): SubmateriUnit[] {
  const blueprints = GRADE2_SUBMATERI_BLUEPRINTS[ch.id];
  const mentor = getGrade2SubjectMentorInfo(ch.subjectId);
  const [subTitle1, subTitle2, subTitle3] = splitSubjectTopicsFromTitle(ch.title);

  // Merge base questions + variations + curated multi-format + synthesized extras
  const curatedMulti = GRADE2_CURATED_MULTI_QUESTIONS[ch.id] ?? [];
  const baseVars = ch.variationQuestions ?? [];
  const derivedExtras = deriveSubjectSpecificExtras(ch);

  const mulokPack = GRADE2_MULOK_REGION_PACKS[localRegion];
  const mulokExtras: QuestionItem[] =
    ch.subjectId === 'muatan-lokal'
      ? [
          {
            id: `${ch.id}-mulok-reg-${localRegion}-1`,
            qKind: 'pilihan-ganda',
            prompt: `Untuk daerah pilihanmu (${mulokPack.regionName}), sapaan atau unggah-ungguh santun yang khas adalah...`,
            options: [
              mulokPack.greetingPolite,
              'Berteriak keras saat lewat di depan orang tua',
              'Tidak menyapa siapa pun di desa',
            ],
            correctIndex: 0,
            penjelasan: `Di budaya ${mulokPack.regionName}, sikap santun ditunjukkan lewat ${mulokPack.greetingPolite}.`,
            visualAid: {
              scene: 'culture',
              caption: `Warisan Budaya Daerah ${mulokPack.regionName}`,
              items: [
                { label: mulokPack.traditionalHouse, emoji: '🏯' },
                { label: mulokPack.artInstrument, emoji: '🥁' },
                { label: mulokPack.signatureFood, emoji: '🍲' },
              ],
            },
            skillTag: `Budaya ${mulokPack.regionName}`,
          },
          {
            id: `${ch.id}-mulok-reg-${localRegion}-2`,
            qKind: 'mencocokkan',
            prompt: `Cocokkan warisan budaya daerah ${mulokPack.regionName} berikut dengan jenisnya!`,
            options: ['Pasangkan budaya daerah', '', ''],
            correctIndex: 0,
            penjelasan: `Rumah adat ${mulokPack.regionName}: ${mulokPack.traditionalHouse}; Kuliner: ${mulokPack.signatureFood}; Permainan: ${mulokPack.traditionalGame}.`,
            skillTag: `Mengenal Budaya ${mulokPack.regionName}`,
            matchingPairs: [
              { id: 'mr1', left: 'Rumah Adat', right: mulokPack.traditionalHouse },
              { id: 'mr2', left: 'Makanan Khas', right: mulokPack.signatureFood },
              { id: 'mr3', left: 'Permainan Rakyat', right: mulokPack.traditionalGame },
            ],
          },
        ]
      : [];

  // Deduplicate combined pool cleanly
  const masterPoolRaw: QuestionItem[] = [
    ...ch.questions,
    ...curatedMulti,
    ...mulokExtras,
    ...baseVars,
    ...derivedExtras,
  ];
  const seenIds = new Set<string>();
  const masterPool: QuestionItem[] = [];
  for (const item of masterPoolRaw) {
    if (!seenIds.has(item.id)) {
      seenIds.add(item.id);
      masterPool.push(item);
    }
  }

  // Ensure each of the 3 submateri receives 8 distinct questions (re-keying cross-submateri reinforcement cleanly if pool < 16)
  const buildUnitQuestions = (unitIdx: number): QuestionItem[] => {
    const selected: QuestionItem[] = [];
    const total = masterPool.length;
    const targetCount = Math.min(9, Math.max(6, Math.ceil(total * 0.75)));
    // Prioritize items assigned to this slice first, then varied reinforcement
    const startOffset = (unitIdx * 3) % Math.max(1, total);
    for (let k = 0; k < targetCount && k < total; k++) {
      const q = masterPool[(startOffset + k) % total];
      selected.push({
        ...q,
        id: `${ch.id}-sub${unitIdx + 1}-${q.id}`,
        pointsValue: q.pointsValue ?? 10,
      });
    }
    return selected;
  };

  const makeUnit = (idx: 0 | 1 | 2): SubmateriUnit => {
    const bp = blueprints?.[idx];
    const fallbackTitle = idx === 0 ? subTitle1 : idx === 1 ? subTitle2 : subTitle3;
    const cleanChTitle = ch.title.replace(/^Bab \d+:\s*/i, '').trim();
    const regionNote =
      ch.subjectId === 'muatan-lokal'
        ? ` Konteks Daerah ${mulokPack.regionName}: pelajari ${mulokPack.traditionalHouse}, ${mulokPack.artInstrument}, dan ${mulokPack.signatureFood}.`
        : '';

    const bodyMain =
      bp?.focusBody ??
      `${ch.materiLengkap[idx % Math.max(1, ch.materiLengkap.length)] ?? cleanChTitle}${regionNote}`;

    const step1 = {
      title: `Pengenalan ${bp?.title ?? fallbackTitle}`,
      body: bodyMain,
      highlight: ch.tujuanPembelajaran[idx % Math.max(1, ch.tujuanPembelajaran.length)] ?? `Pahami inti ${fallbackTitle}.`,
      visualEmoji: getVisualEmojiForSubject(ch.subjectId, idx),
    };
    const step2 = {
      title: 'Cara Mudah Memahami',
      body:
        ch.materiLengkap[(idx + 1) % Math.max(1, ch.materiLengkap.length)] ??
        `Amati contoh benda nyata di Desa Ceria saat belajar ${fallbackTitle}.`,
      highlight: ch.visualCaption,
      visualEmoji: getVisualEmojiForSubject(ch.subjectId, idx + 1),
    };
    const step3 = {
      title: 'Siap Mencoba Bersama Guru',
      body:
        ch.aktivitas?.[idx % Math.max(1, ch.aktivitas.length)] ??
        `Ikuti contoh penerapan ${fallbackTitle} lalu selesaikan tantangan bersama ${mentor.npcName}!`,
      highlight: `Mentor: ${mentor.npcName} (${mentor.locationLabel})`,
      visualEmoji: '🌟',
    };

    const ex1 = {
      title: `Contoh Nyata 1: ${bp?.title ?? fallbackTitle}`,
      story:
        bp?.exampleStory ??
        ch.contohSehariHari[idx % Math.max(1, ch.contohSehariHari.length)] ??
        `Warga Desa Ceria mempraktikkan ${fallbackTitle} dalam kehidupan sehari-hari.`,
      visualDemo:
        bp?.exampleVisual ??
        `${getVisualEmojiForSubject(ch.subjectId, idx)} ${ch.visualCaption}`,
      conclusion:
        bp?.exampleConclusion ??
        `Dengan berlatih ${fallbackTitle}, kita menjadi anak kelas 2 yang lebih terampil!`,
    };
    const ex2 = {
      title: 'Contoh Nyata 2: Petualangan di Desa Ceria',
      story:
        ch.contohSehariHari[(idx + 1) % Math.max(1, ch.contohSehariHari.length)] ??
        `Saat berkunjung ke ${ch.tantanganPetualangan.title}, kita langsung melihat penerapan materi ini.`,
      visualDemo: `🏡 ${mentor.locationLabel} -> ${ch.tantanganPetualangan.target3dObject}`,
      conclusion: `Sekarang kamu siap mencoba misi interaktif dan latihan soal!`,
    };

    return {
      id: `${ch.id}-sub-${idx + 1}`,
      babId: ch.id,
      order: idx + 1,
      title: bp?.title ?? fallbackTitle,
      tujuanPembelajaran: [
        ch.tujuanPembelajaran[idx % Math.max(1, ch.tujuanPembelajaran.length)] ??
          `Memahami konsep ${fallbackTitle} secara bertahap.`,
      ],
      materiSteps: [step1, step2, step3],
      contohNyata: [ex1, ex2],
      interactiveMission: {
        title: `Misi ${bp?.title ?? fallbackTitle}`,
        npcName: bp?.npcName ?? mentor.npcName,
        npcRole: bp?.npcRole ?? mentor.npcRole,
        locationLabel: bp?.locationLabel ?? mentor.locationLabel,
        instruction: bp?.missionInstruction ?? ch.tantanganPetualangan.instruction,
        rewardCoins: 15 + idx * 5,
        milestoneId: `mission-${ch.id}-sub-${idx + 1}`,
      },
      practiceQuestions: buildUnitQuestions(idx),
    };
  };

  return [makeUnit(0), makeUnit(1), makeUnit(2)];
}

export function buildGrade2EvaluasiBabQuestions(
  ch: SubjectChapter,
  submateri: SubmateriUnit[],
  localRegion: LocalRegionId = 'jawa'
): QuestionItem[] {
  const curated = GRADE2_CURATED_MULTI_QUESTIONS[ch.id] ?? [];
  const derived = deriveSubjectSpecificExtras(ch);
  const subQs = submateri.flatMap((s) => s.practiceQuestions);
  const combinedRaw: QuestionItem[] = [
    ...ch.questions,
    ...curated,
    ...(ch.variationQuestions ?? []),
    ...derived,
    ...subQs,
  ];

  // Filter to unique prompts so Evaluasi Bab has up to 20 fresh distinct assessment items
  const uniqueByPrompt: QuestionItem[] = [];
  const seenPrompt = new Set<string>();
  for (const q of combinedRaw) {
    const key = q.prompt.trim().toLowerCase();
    if (!seenPrompt.has(key)) {
      seenPrompt.add(key);
      uniqueByPrompt.push({
        ...q,
        id: `eval-${ch.id}-${uniqueByPrompt.length + 1}`,
        pointsValue: q.pointsValue ?? 12,
      });
    }
    if (uniqueByPrompt.length >= 20) break;
  }

  // If chapter originally had fewer unique prompts, generate contextual Grade 2 reinforcement scenarios
  // covering the chapter's real tujuanPembelajaran, materiLengkap, contohSehariHari & aktivitas
  const mulokPack = GRADE2_MULOK_REGION_PACKS[localRegion];
  const cleanTitle = ch.title.replace(/^Bab \d+:\s*/i, '').trim();
  let fillerIdx = 0;
  while (uniqueByPrompt.length < 18 && fillerIdx < 24) {
    const base = ch.questions[fillerIdx % Math.max(1, ch.questions.length)];
    const ex =
      ch.contohSehariHari[fillerIdx % Math.max(1, ch.contohSehariHari.length)] ??
      `Mempraktikkan ${cleanTitle} di Desa Ceria`;
    const mat =
      ch.materiLengkap[fillerIdx % Math.max(1, ch.materiLengkap.length)] ??
      `Mempelajari ${cleanTitle} bersama guru.`;
    const tuj =
      ch.tujuanPembelajaran[fillerIdx % Math.max(1, ch.tujuanPembelajaran.length)] ??
      `Menguasai ${cleanTitle}.`;
    const mode = fillerIdx % 4;
    const tagNum = fillerIdx + 1;

    let promptVariant = '';
    let ans = '';
    let wrong1 = 'Mengabaikan arahan guru dan langsung bermain tanpa aturan';
    let wrong2 =
      ch.subjectId === 'muatan-lokal'
        ? `Melupakan budaya ${mulokPack.regionName}`
        : 'Memilih jawaban asal-asalan tanpa membaca soal';
    let qKind: QuestionItem['qKind'] = 'pilihan-ganda';
    let options: [string, string, string];
    let correctIndex = 0;

    if (mode === 0) {
      promptVariant = `Evaluasi Nyata #${tagNum} (${cleanTitle}): Mengapa contoh "${ex}" baik dilakukan anak Kelas 2?`;
      ans = `Membantu memahami dan membiasakan ${cleanTitle.toLowerCase()} secara nyata`;
      options = [ans, wrong1, wrong2];
    } else if (mode === 1) {
      qKind = 'benar-salah';
      promptVariant = `Benar atau Salah #${tagNum} (${cleanTitle}): "${mat}"`;
      ans = 'Benar';
      options = ['Benar', 'Salah', 'Tidak perlu dipelajari'];
    } else if (mode === 2) {
      qKind = 'pilih-tindakan';
      promptVariant = `Tindakan Tepat #${tagNum} (${cleanTitle}): Agar tujuan "${tuj}" tercapai, apa yang harus dilakukan?`;
      ans = `Berlatih bertahap: memahami materi, melihat contoh, lalu mencoba soal`;
      options = [ans, wrong1, wrong2];
    } else {
      qKind = 'cerita';
      promptVariant = `Studi Kasus #${tagNum} (${cleanTitle}): Di ${ch.tantanganPetualangan.title}, temanmu bertanya tentang "${base?.skillTag ?? cleanTitle}". Jawaban paling tepat adalah...`;
      ans = base?.options[base.correctIndex] ?? `Menerapkan ${cleanTitle} dengan tertib`;
      options = [ans, wrong1, wrong2];
    }

    if (!seenPrompt.has(promptVariant.toLowerCase())) {
      seenPrompt.add(promptVariant.toLowerCase());
      uniqueByPrompt.push({
        id: `eval-${ch.id}-${uniqueByPrompt.length + 1}`,
        qKind,
        prompt: promptVariant,
        options,
        correctIndex,
        penjelasan: `${base?.penjelasan ?? mat} Contoh nyata: ${ex}`,
        skillTag: base?.skillTag ?? cleanTitle,
        pointsValue: 12,
      });
    }
    fillerIdx++;
  }

  return uniqueByPrompt;
}

export type Grade2ExamKind = 'pts1' | 'pas1' | 'pts2' | 'pat2';

export interface Grade2TimelineItem {
  kind: 'bab' | 'exam';
  semester: 1 | 2;
  id: string;
  title: string;
  subtitle: string;
  chapter?: SubjectChapter;
  examKind?: Grade2ExamKind;
}

export function getGrade2SubjectTimeline(
  chapters: SubjectChapter[],
  subjectId: SubjectId
): Grade2TimelineItem[] {
  const s1 = chapters.filter((c) => getGrade2ChapterSemester(c) === 1);
  const s2 = chapters.filter((c) => getGrade2ChapterSemester(c) === 2);

  const s1MidIdx = Math.max(1, Math.ceil(s1.length / 2));
  const s2MidIdx = Math.max(1, Math.ceil(s2.length / 2));

  const timeline: Grade2TimelineItem[] = [];

  s1.forEach((ch, idx) => {
    timeline.push({
      kind: 'bab',
      semester: 1,
      id: ch.id,
      title: ch.title,
      subtitle: `${ch.submateri?.length ?? 3} Submateri + Evaluasi Bab`,
      chapter: ch,
    });
    if (idx === s1MidIdx - 1) {
      timeline.push({
        kind: 'exam',
        semester: 1,
        id: `exam-g2-${subjectId}-pts1`,
        title: 'PTS / UTS Semester 1',
        subtitle: `Penilaian Tengah Semester 1 (${s1.slice(0, s1MidIdx).map((c) => `Bab ${c.chapterNumber}`).join('–')})`,
        examKind: 'pts1',
      });
    }
  });

  if (s1.length > 0) {
    timeline.push({
      kind: 'exam',
      semester: 1,
      id: `exam-g2-${subjectId}-pas1`,
      title: 'PAS / UAS Semester 1',
      subtitle: `Penilaian Akhir Semester 1 (${s1.map((c) => `Bab ${c.chapterNumber}`).join(', ')})`,
      examKind: 'pas1',
    });
  }

  s2.forEach((ch, idx) => {
    timeline.push({
      kind: 'bab',
      semester: 2,
      id: ch.id,
      title: ch.title,
      subtitle: `${ch.submateri?.length ?? 3} Submateri + Evaluasi Bab`,
      chapter: ch,
    });
    if (idx === s2MidIdx - 1) {
      timeline.push({
        kind: 'exam',
        semester: 2,
        id: `exam-g2-${subjectId}-pts2`,
        title: 'PTS / UTS Semester 2',
        subtitle: `Penilaian Tengah Semester 2 (${s2.slice(0, s2MidIdx).map((c) => `Bab ${c.chapterNumber}`).join('–')})`,
        examKind: 'pts2',
      });
    }
  });

  if (s2.length > 0) {
    timeline.push({
      kind: 'exam',
      semester: 2,
      id: `exam-g2-${subjectId}-pat2`,
      title: 'PAT / UAS Akhir Tahun',
      subtitle: 'Penilaian Akhir Tahun Semester 2 + Kelulusan Mapel',
      examKind: 'pat2',
    });
  }

  return timeline;
}

export function getGrade2SemesterExamQuestions(
  chapters: SubjectChapter[],
  examKind: Grade2ExamKind,
  religion: ReligionId = 'islam',
  localRegion: LocalRegionId = 'jawa'
): QuestionItem[] {
  const s1 = chapters.filter((c) => getGrade2ChapterSemester(c) === 1);
  const s2 = chapters.filter((c) => getGrade2ChapterSemester(c) === 2);
  const s1MidIdx = Math.max(1, Math.ceil(s1.length / 2));
  const s2MidIdx = Math.max(1, Math.ceil(s2.length / 2));

  let sourceBabs: SubjectChapter[] = [];
  let targetCount = 20;

  if (examKind === 'pts1') {
    sourceBabs = s1.slice(0, s1MidIdx);
    targetCount = 20;
  } else if (examKind === 'pas1') {
    sourceBabs = s1;
    targetCount = 24;
  } else if (examKind === 'pts2') {
    sourceBabs = s2.slice(0, s2MidIdx);
    targetCount = 20;
  } else {
    // PAT covers Semester 2 thoroughly plus cumulative S1 highlights
    sourceBabs = [...s2, ...s1];
    targetCount = 25;
  }

  const pool: QuestionItem[] = [];
  const seenPrompt = new Set<string>();
  const addFromBab = (ch: SubjectChapter) => {
    const submateri = ch.submateri ?? buildGrade2SubmateriForChapter(ch, localRegion);
    const evalPool =
      ch.evaluasiBabQuestions ?? buildGrade2EvaluasiBabQuestions(ch, submateri, localRegion);
    for (const q of evalPool) {
      const k = q.prompt.trim().toLowerCase();
      if (!seenPrompt.has(k)) {
        seenPrompt.add(k);
        pool.push({
          ...q,
          id: `sem-${examKind}-${religion}-${ch.id}-${pool.length + 1}`,
          pointsValue: 15,
        });
      }
    }
  };

  // Interleave questions round-robin across source Babs for balanced topic distribution
  const babPools = sourceBabs.map((ch) => {
    const submateri = ch.submateri ?? buildGrade2SubmateriForChapter(ch, localRegion);
    return ch.evaluasiBabQuestions ?? buildGrade2EvaluasiBabQuestions(ch, submateri, localRegion);
  });

  let round = 0;
  while (pool.length < targetCount && round < 25) {
    let pushedThisRound = false;
    for (let b = 0; b < sourceBabs.length; b++) {
      const q = babPools[b]?.[round];
      if (!q) continue;
      const k = q.prompt.trim().toLowerCase();
      if (!seenPrompt.has(k)) {
        seenPrompt.add(k);
        pool.push({
          ...q,
          id: `sem-${examKind}-${religion}-${sourceBabs[b].id}-${pool.length + 1}`,
          pointsValue: 15,
        });
        pushedThisRound = true;
        if (pool.length >= targetCount) break;
      }
    }
    if (!pushedThisRound) break;
    round++;
  }

  // Fallback: top up from sibling semester Babs or practice questions if a 1-Bab half-semester had <20 unique prompts
  if (pool.length < targetCount) {
    for (const ch of chapters) {
      if (pool.length >= targetCount) break;
      addFromBab(ch);
    }
  }

  let extraStep = 1;
  while (pool.length < targetCount && sourceBabs[0]) {
    const ch = sourceBabs[(extraStep - 1) % sourceBabs.length];
    const cleanTitle = ch.title.replace(/^Bab \d+:\s*/i, '').trim();
    const ex =
      ch.contohSehariHari[extraStep % Math.max(1, ch.contohSehariHari.length)] ??
      `Belajar ${cleanTitle} bersama guru`;
    const prompt = `Soal Ujian Semester #${extraStep} (${cleanTitle}): Bagaimana cara menerapkan "${ex}" di kehidupan sehari-hari?`;
    if (!seenPrompt.has(prompt.toLowerCase())) {
      seenPrompt.add(prompt.toLowerCase());
      pool.push({
        id: `sem-${examKind}-${religion}-${ch.id}-pad-${extraStep}`,
        qKind: 'pilih-tindakan',
        prompt,
        options: [
          `Mempraktikkannya dengan tertib dan penuh tanggung jawab`,
          `Menunda-nunda dan tidak memperhatikan contoh guru`,
          `Memilih jawaban acak tanpa membaca soal`,
        ],
        correctIndex: 0,
        penjelasan: `Contoh nyata "${ex}" membantu kita menguasai ${cleanTitle}.`,
        skillTag: cleanTitle,
        pointsValue: 15,
      });
    }
    extraStep++;
  }

  return pool.slice(0, targetCount);
}

export function isGrade2BabCompleted(
  ch: SubjectChapter,
  sim: Grade2SimProgress,
  legacyCompletedChapters: string[]
): boolean {
  if (legacyCompletedChapters.includes(ch.id)) return true;
  const evalRec = sim.evaluations[`eval-${ch.id}`];
  return Boolean(evalRec?.passed);
}

export function isGrade2TimelineNodeUnlocked(
  timeline: Grade2TimelineItem[],
  nodeIndex: number,
  sim: Grade2SimProgress,
  legacyCompletedChapters: string[]
): boolean {
  if (nodeIndex <= 0) return true;
  const prev = timeline[nodeIndex - 1];
  if (!prev) return true;
  if (prev.kind === 'bab' && prev.chapter) {
    return isGrade2BabCompleted(prev.chapter, sim, legacyCompletedChapters);
  }
  if (prev.kind === 'exam') {
    return Boolean(sim.evaluations[prev.id]?.passed);
  }
  return true;
}
