import type { CharacterAnimState } from './characterAnimation';
import type { ReligionId, SubjectId } from './inventoryData';
import type { Grade1PlaygroundGameId } from './grade1SubjectWorlds';
import type { NpcDefinition } from './worldData';

export type NpcChoiceAction =
  | 'coop-seesaw'
  | 'coop-swing'
  | 'coop-slide'
  | 'coop-group-game'
  | 'open-classroom-lesson'
  | 'open-classroom-tool'
  | 'open-trivia'
  | 'give-hint'
  | 'accept'
  | 'defer'
  | 'decline'
  | 'close';

export type ClassroomToolKind =
  | 'book'
  | 'raise-hand'
  | 'pray'
  | 'ask'
  | 'note'
  | 'listen';

export interface NpcDialogueChoice {
  id: string;
  label: string;
  reply: string;
  action: NpcChoiceAction;
  npcAnim: CharacterAnimState;
  heroAnim?: CharacterAnimState;
  classroomTool?: ClassroomToolKind;
  miniGameId?: Grade1PlaygroundGameId;
  tone?: 'primary' | 'play' | 'quiz' | 'neutral';
}

export interface NpcConversationMemory {
  talkCount: number;
  lastChoiceAction?: NpcChoiceAction;
  coopCompleted?: boolean;
  lastCoopRide?: 'seesaw' | 'swing' | 'slide' | 'group';
  awaitingClosingRemark?: boolean;
}

export interface NpcDialogueContext {
  subjectId: SubjectId;
  chapterTitle?: string;
  interiorId?: string | null;
  religion?: ReligionId;
  activeSeatContext?: string | null;
}

export interface NpcDialogueConfig {
  titleTag: string;
  openingLine: string;
  postCoopClosingLine?: string;
  choices: NpcDialogueChoice[];
}

export interface ReligionPrayerInfo {
  religion: ReligionId;
  title: string;
  greeting: string;
  prayerText: string;
  closingWord: string;
}

export const RELIGION_PRAYERS: Record<ReligionId, ReligionPrayerInfo> = {
  islam: {
    religion: 'islam',
    title: 'Doa Sebelum Belajar (Islam)',
    greeting: 'Bismillahirrahmanirrahim',
    prayerText:
      'Ya Allah, tambahkanlah aku ilmu yang bermanfaat dan berilah aku pemahaman yang baik, agar aku menjadi anak yang jujur, santun, dan rajin menolong.',
    closingWord: 'Aamiin ya Rabbal Alamin',
  },
  kristen: {
    religion: 'kristen',
    title: 'Doa Sebelum Belajar (Kristen)',
    greeting: 'Tuhan Yesus yang Maha Baik,',
    prayerText:
      'Terima kasih atas hari yang indah ini. Berkatilah kami agar bisa belajar dengan gembira, saling mengasihi teman, dan taat kepada guru serta orang tua.',
    closingWord: 'Amin',
  },
  katolik: {
    religion: 'katolik',
    title: 'Doa Sebelum Belajar (Katolik)',
    greeting: 'Dalam nama Bapa dan Putra dan Roh Kudus,',
    prayerText:
      'Allah Bapa yang penuh kasih, terangilah pikiran kami saat belajar hari ini. Bimbinglah kami supaya selalu rendah hati, tekun, dan membawa sukacita bagi sesama.',
    closingWord: 'Amin',
  },
  hindu: {
    religion: 'hindu',
    title: 'Doa Sebelum Belajar (Hindu)',
    greeting: 'Om Swastyastu · Om Saraswati Namostute',
    prayerText:
      'Ya Tuhan Yang Maha Esa dalam manifestasi Dewi Saraswati, anugerahkanlah kecerdasan, ketenangan hati, dan budi pekerti yang luhur dalam belajar hari ini.',
    closingWord: 'Om Santih Santih Santih Om',
  },
  buddha: {
    religion: 'buddha',
    title: 'Doa Sebelum Belajar (Buddha)',
    greeting: 'Namo Sanghyang Adi Buddhaya · Namo Buddhaya',
    prayerText:
      'Semoga semua makhluk hidup berbahagia. Bimbinglah pikiran kami agar jernih, penuh welas asih, sabar mendengarkan guru, dan selalu berbuat kebaikan.',
    closingWord: 'Sadhu, Sadhu, Sadhu',
  },
  khonghucu: {
    religion: 'khonghucu',
    title: 'Doa Sebelum Belajar (Khonghucu)',
    greeting: 'Wei De Dong Tian · Salam Kebajikan',
    prayerText:
      'Tian Yang Maha Esa, bimbinglah kami untuk tekun belajar, menghormati orang tua dan guru, serta menumbuhkan kebajikan di setiap langkah kami.',
    closingWord: 'Shan Zai',
  },
};

export function getReligionPrayerData(religion: ReligionId = 'islam'): ReligionPrayerInfo {
  return RELIGION_PRAYERS[religion] ?? RELIGION_PRAYERS.islam;
}

const SUBJECT_NAMES: Record<SubjectId, string> = {
  agama: 'Pendidikan Agama',
  pancasila: 'Pendidikan Pancasila',
  'bahasa-indonesia': 'Bahasa Indonesia',
  matematika: 'Matematika',
  ipas: 'IPAS / Pengenalan Alam',
  pjok: 'PJOK',
  'seni-budaya': 'Seni Budaya',
  'bahasa-inggris': 'Bahasa Inggris',
  'muatan-lokal': 'Muatan Lokal',
};

export function getGrade1NpcDialogue(
  npc: NpcDefinition,
  memory: NpcConversationMemory | undefined,
  ctx: NpcDialogueContext
): NpcDialogueConfig {
  const visits = memory?.talkCount ?? 0;
  const isReturning = visits > 0;
  const subjectName = SUBJECT_NAMES[ctx.subjectId] ?? 'Kelas 1';
  const chapterText = ctx.chapterTitle ? ` (${ctx.chapterTitle})` : '';

  // Special closing remark immediately after finishing co-op play
  if (memory?.awaitingClosingRemark && memory.lastCoopRide) {
    if (npc.id === 'g1-pg-budi') {
      return {
        titleTag: `${npc.name} · Sahabat Jungkat-Jungkit`,
        openingLine:
          'Wah, seru sekali main jungkat-jungkit berdua tadi! Terima kasih sudah mau bermain bergantian denganku!',
        postCoopClosingLine:
          'Kalau mau main jungkat-jungkit lagi atau mencoba ayunan bersama Nadia, bilang saja ya!',
        choices: [
          {
            id: 'budi-play-again',
            label: 'Ayo main jungkat-jungkit lagi!',
            reply: 'Hore! Ayo duduk lagi di kursi sebelah kiri, aku siap di sebelah kanan!',
            action: 'coop-seesaw',
            npcAnim: 'celebrating',
            heroAnim: 'nodding',
            tone: 'play',
          },
          {
            id: 'budi-quiz',
            label: 'Tanya soal keseimbangan yuk!',
            reply: 'Boleh! Coba jawab pertanyaan seru tentang permainan seimbang ini!',
            action: 'open-trivia',
            npcAnim: 'talking',
            heroAnim: 'listening',
            tone: 'quiz',
          },
          {
            id: 'budi-bye',
            label: 'Sama-sama, aku mau jalan-jalan dulu!',
            reply: 'Oke! Hati-hati bermain di taman ya, sampai jumpa lagi!',
            action: 'close',
            npcAnim: 'greet',
            heroAnim: 'greet',
            tone: 'neutral',
          },
        ],
      };
    }
    if (npc.id === 'g1-pg-nadia') {
      return {
        titleTag: `${npc.name} · Sahabat Ayunan`,
        openingLine:
          'Wih, ayunanmu tinggi dan rapi sekali tadi! Terima kasih ya sudah bermain bersama dengan tertib!',
        choices: [
          {
            id: 'nadia-again',
            label: 'Ayun sekali lagi yuk, Nadia!',
            reply: 'Siap! Duduk yang pegangan erat ya, aku dorong pelan!',
            action: 'coop-swing',
            npcAnim: 'clapping',
            heroAnim: 'nodding',
            tone: 'play',
          },
          {
            id: 'nadia-quiz',
            label: 'Jawab kuis ayunan!',
            reply: 'Yuk! Ini pertanyaan ringan tentang sikap baik di taman bermain.',
            action: 'open-trivia',
            npcAnim: 'talking',
            heroAnim: 'listening',
            tone: 'quiz',
          },
          {
            id: 'nadia-close',
            label: 'Terima kasih Nadia, sampai nanti!',
            reply: 'Sama-sama! Jangan lupa minum air putih kalau capek ya!',
            action: 'close',
            npcAnim: 'greet',
            heroAnim: 'greet',
            tone: 'neutral',
          },
        ],
      };
    }
    if (npc.id === 'g1-pg-tono') {
      return {
        titleTag: `${npc.name} · Kapten Perosotan`,
        openingLine:
          'Wuuuss! Meluncurmu keren banget, tidak dorong-dorongan saat naik tangga! Jempol buat kamu!',
        choices: [
          {
            id: 'tono-again',
            label: 'Lomba meluncur lagi yuk!',
            reply: 'Ayo! Naik tangganya satu per satu dengan hati-hati ya!',
            action: 'coop-slide',
            npcAnim: 'celebrating',
            heroAnim: 'nodding',
            tone: 'play',
          },
          {
            id: 'tono-quiz',
            label: 'Beri aku kuis taman bermain!',
            reply: 'Mantap! Yuk uji pengetahuanmu tentang aturan antre!',
            action: 'open-trivia',
            npcAnim: 'talking',
            heroAnim: 'listening',
            tone: 'quiz',
          },
          {
            id: 'tono-close',
            label: 'Dadah Tono!',
            reply: 'Dadah! Nanti main perosotan bareng lagi ya!',
            action: 'close',
            npcAnim: 'greet',
            heroAnim: 'greet',
            tone: 'neutral',
          },
        ],
      };
    }
  }

  // Dedicated rich branching dialogues per NPC ID
  switch (npc.id) {
    case 'int-npc-guru':
      return {
        titleTag: `${npc.name} · Wali Kelas 1`,
        openingLine: isReturning
          ? `Halo lagi, anak hebat! Ada yang ingin kita pelajari bersama di materi ${subjectName}${chapterText}?`
          : `Selamat datang di Kelas 1! Ibu Dewi siap menemanimu belajar ${subjectName}${chapterText} dengan gembira. Mau mulai dari mana hari ini?`,
        choices: [
          {
            id: 'guru-papan',
            label: 'Buka Papan Tulis & Penjelasan Materi',
            reply: 'Baik nak! Mari duduk rapi atau langsung perhatikan materi di papan tulis depan kelas ya!',
            action: 'open-classroom-lesson',
            npcAnim: 'pointing',
            heroAnim: 'listening',
            tone: 'primary',
          },
          {
            id: 'guru-listen',
            label: 'Dengarkan Ibu Guru menjelaskan',
            reply: 'Dengarkan baik-baik ya, Ibu akan jelaskan pelan-pelan langkah demi langkah.',
            action: 'open-classroom-tool',
            classroomTool: 'listen',
            npcAnim: 'talking',
            heroAnim: 'listening',
            tone: 'primary',
          },
          {
            id: 'guru-pray',
            label: 'Pimpin doa sebelum belajar',
            reply: 'Bagus sekali! Mari menundukkan kepala sejenak dan berdoa sesuai keyakinan kita.',
            action: 'open-classroom-tool',
            classroomTool: 'pray',
            npcAnim: 'praying',
            heroAnim: 'praying',
            tone: 'play',
          },
          {
            id: 'guru-ask',
            label: 'Aku mau bertanya tentang pelajaran',
            reply: 'Tentu boleh! Anak yang suka bertanya pasti cepat pintar. Apa yang ingin kamu tanyakan?',
            action: 'open-classroom-tool',
            classroomTool: 'ask',
            npcAnim: 'nodding',
            heroAnim: 'raising-hand',
            tone: 'quiz',
          },
        ],
      };

    case 'int-npc-teman-rani':
      return {
        titleTag: `${npc.name} · Teman Sebangku`,
        openingLine: isReturning
          ? 'Hai lagi! Catatanku sudah hampir penuh nih. Kamu sudah membaca buku materi hari ini?'
          : 'Hai! Aku Rani, teman sekelasmu. Aku paling suka membaca buku bergambar dan mencatat huruf rapi!',
        choices: [
          {
            id: 'rani-book',
            label: 'Ayo baca buku pelajaran bersama!',
            reply: 'Asyik! Aku buka halaman pertamanya ya, mari kita baca bersama-sama!',
            action: 'open-classroom-tool',
            classroomTool: 'book',
            npcAnim: 'reading',
            heroAnim: 'reading',
            tone: 'primary',
          },
          {
            id: 'rani-note',
            label: 'Lihat & tulis di Buku Catatan yuk!',
            reply: 'Ide bagus! Menulis catatan membuat kita lebih mudah ingat pelajaran.',
            action: 'open-classroom-tool',
            classroomTool: 'note',
            npcAnim: 'writing',
            heroAnim: 'writing',
            tone: 'play',
          },
          {
            id: 'rani-hint',
            label: 'Minta tips belajar Kelas 1',
            reply: 'Tips dariku: kalau belum paham, tekan tombol Angkat Tangan atau Bertanya ke Ibu Dewi!',
            action: 'give-hint',
            npcAnim: 'clapping',
            heroAnim: 'nodding',
            tone: 'neutral',
          },
        ],
      };

    case 'int-npc-teman-dimas':
      return {
        titleTag: `${npc.name} · Teman Kelas 1`,
        openingLine: isReturning
          ? 'Hei sobat! Siap menjawab pertanyaan Ibu Dewi dengan semangat?'
          : 'Halo! Aku Dimas! Aku suka sekali angkat tangan kalau Ibu guru memberi tebak-tebakan seru!',
        choices: [
          {
            id: 'dimas-raise',
            label: 'Latihan Angkat Tangan & Jawab Ibu Guru',
            reply: 'Keren! Ayo angkat tangan tinggi-tinggi dengan sopan, nanti Ibu Dewi memanggil kita!',
            action: 'open-classroom-tool',
            classroomTool: 'raise-hand',
            npcAnim: 'raising-hand',
            heroAnim: 'raising-hand',
            tone: 'primary',
          },
          {
            id: 'dimas-quiz',
            label: 'Main tebak-tebakan singkat yuk!',
            reply: 'Gas! Coba jawab tebak-tebakan dariku ini ya!',
            action: 'open-trivia',
            npcAnim: 'talking',
            heroAnim: 'listening',
            tone: 'quiz',
          },
          {
            id: 'dimas-later',
            label: 'Nanti lagi ya Dimas!',
            reply: 'Siap! Kalau bosan duduk, ayo nanti main ke Taman Bermain di luar sekolah!',
            action: 'defer',
            npcAnim: 'greet',
            heroAnim: 'greet',
            tone: 'neutral',
          },
        ],
      };

    case 'g1-pg-budi':
      return {
        titleTag: `${npc.name} · Teman Taman Bermain`,
        openingLine: isReturning
          ? memory?.coopCompleted
            ? 'Hei teman mainku! Jungkat-jungkitnya masih menunggu kita lho, mau berjungkat lagi?'
            : 'Hai lagi! Sudah siap duduk di sebelah kiri jungkat-jungkit bersamaku?'
          : 'Hai! Aku Budi. Main jungkat-jungkit sendirian tidak seru! Maukah kamu bermain jungkat-jungkit bersamaku?',
        choices: [
          {
            id: 'budi-coop',
            label: 'Ya, ayo main jungkat-jungkit bersama!',
            reply: 'Yey! Ayo duduk di kursi seberangku. Kita naik dan turun bersama ya!',
            action: 'coop-seesaw',
            npcAnim: 'celebrating',
            heroAnim: 'nodding',
            tone: 'play',
          },
          {
            id: 'budi-later',
            label: 'Nanti dulu ya, aku mau lihat-lihat taman',
            reply: 'Baik, tidak apa-apa! Aku tunggu di dekat jungkat-jungkit kalau kamu sudah siap.',
            action: 'defer',
            npcAnim: 'nodding',
            heroAnim: 'greet',
            tone: 'neutral',
          },
          {
            id: 'budi-quiz',
            label: 'Mengobrol tentang cara main yang adil',
            reply: 'Bermain jungkat-jungkit itu harus seimbang dan tidak langsung melompat turun mendadak supaya teman tidak jatuh!',
            action: 'open-trivia',
            npcAnim: 'talking',
            heroAnim: 'listening',
            tone: 'quiz',
          },
        ],
      };

    case 'g1-pg-nadia':
      return {
        titleTag: `${npc.name} · Teman Ayunan`,
        openingLine: isReturning
          ? 'Hai lagi! Angin di ayunan pelangi sejuk sekali, mau mengayun bersama sekarang?'
          : 'Halo teman! Aku Nadia. Ayunan Pelangi ini nyaman banget! Mau aku dorong pelan saat kamu naik ayunan?',
        choices: [
          {
            id: 'nadia-coop',
            label: 'Mau! Ayo main ayunan bersama!',
            reply: 'Hore! Duduk yang mantap di ayunan, aku bantu ayunkan dari samping sambil bertepuk tangan!',
            action: 'coop-swing',
            npcAnim: 'clapping',
            heroAnim: 'nodding',
            tone: 'play',
          },
          {
            id: 'nadia-quiz',
            label: 'Tanya kuis aturan ayunan',
            reply: 'Boleh! Coba jawab pertanyaan seru tentang antre di ayunan.',
            action: 'open-trivia',
            npcAnim: 'talking',
            heroAnim: 'listening',
            tone: 'quiz',
          },
          {
            id: 'nadia-decline',
            label: 'Nanti saja ya Nadia',
            reply: 'Oke! Kalau ingin mencoba ayunan nanti, panggil aku lagi ya!',
            action: 'decline',
            npcAnim: 'greet',
            heroAnim: 'greet',
            tone: 'neutral',
          },
        ],
      };

    case 'g1-pg-tono':
      return {
        titleTag: `${npc.name} · Teman Perosotan`,
        openingLine: isReturning
          ? 'Siap naik tangga perosotan lagi? Ingat, naik pelan satu per satu!'
          : 'Halo! Aku Tono! Perosotan Pelangi ini seru sekali. Mau memanjat tangga dan meluncur bersama?',
        choices: [
          {
            id: 'tono-coop',
            label: 'Ayo naik tangga & meluncur!',
            reply: 'Sip! Satu... dua... tiga! Naik tangganya pelan dan meluncur dengan ceria!',
            action: 'coop-slide',
            npcAnim: 'celebrating',
            heroAnim: 'nodding',
            tone: 'play',
          },
          {
            id: 'tono-quiz',
            label: 'Jawab kuis antre perosotan',
            reply: 'Bagus! Yuk jawab pertanyaan tentang tertib antre!',
            action: 'open-trivia',
            npcAnim: 'talking',
            heroAnim: 'listening',
            tone: 'quiz',
          },
          {
            id: 'tono-later',
            label: 'Aku jalan-jalan dulu ya Tono',
            reply: 'Oke siap! Jangan lupa mampir lagi ya!',
            action: 'defer',
            npcAnim: 'greet',
            heroAnim: 'greet',
            tone: 'neutral',
          },
        ],
      };

    case 'g1-pg-lina':
      return {
        titleTag: `${npc.name} · Teman Area Balok & Bentuk`,
        openingLine: isReturning
          ? 'Hai! Aku Lina! Mau bermain tebak Bentuk & Warna bersamaku lagi?'
          : 'Hai teman baru! Aku Lina. Di dekat sini ada Karpet Bentuk & Warna serta balok rintangan. Ayo bermain sambil belajar!',
        choices: [
          {
            id: 'lina-pad',
            label: 'Main Tebak Bentuk & Warna bersama Lina!',
            reply: 'Hore! Ayo kita pilih bentuk dan warna yang tepat di Karpet Ajaib!',
            action: 'coop-group-game',
            miniGameId: 'color-shape',
            npcAnim: 'clapping',
            heroAnim: 'nodding',
            tone: 'play',
          },
          {
            id: 'lina-quiz',
            label: 'Jawab tebak bentuk dari Lina',
            reply: 'Siap! Dengarkan pertanyaanku baik-baik ya!',
            action: 'open-trivia',
            npcAnim: 'talking',
            heroAnim: 'listening',
            tone: 'quiz',
          },
          {
            id: 'lina-close',
            label: 'Nanti aku coba ya, Lina!',
            reply: 'Oke! Aku jaga area balok di sini kalau kamu mau main!',
            action: 'defer',
            npcAnim: 'greet',
            heroAnim: 'greet',
            tone: 'neutral',
          },
        ],
      };

    case 'g1-pg-dina':
      return {
        titleTag: `${npc.name} · Penggemar Komidi Putar`,
        openingLine: isReturning
          ? 'Hai lagi! Komidi putarnya berputar pelan dan ceria, sudah mencobanya atau mau kuis taman?'
          : 'Putar-putar ceria! Kalau naik komidi putar bersama teman, kita harus berpegangan erat agar aman.',
        choices: [
          {
            id: 'dina-quiz',
            label: 'Ayo jawab kuis keselamatan taman!',
            reply: 'Sip! Pertanyaan ini gampang kalau kamu teliti!',
            action: 'open-trivia',
            npcAnim: 'talking',
            heroAnim: 'listening',
            tone: 'quiz',
          },
          {
            id: 'dina-tip',
            label: 'Tanya cara naik komidi putar',
            reply: 'Dekati komidi putar lalu tekan tombol Aksi (E) untuk naik, dan tekan Turun/Lompat jika sudah puas berputar!',
            action: 'give-hint',
            npcAnim: 'pointing',
            heroAnim: 'nodding',
            tone: 'primary',
          },
          {
            id: 'dina-bye',
            label: 'Terima kasih Dina!',
            reply: 'Sama-sama! Selamat bermain ya!',
            action: 'close',
            npcAnim: 'greet',
            heroAnim: 'greet',
            tone: 'neutral',
          },
        ],
      };

    case 'g1-pg-edo':
      return {
        titleTag: `${npc.name} · Kapten Bola Mini`,
        openingLine: isReturning
          ? 'Hei kapten! Mau tendang bola mini lagi atau ikut tantangan olahraga bareng aku?'
          : 'Gol! Bola merah-putih di tengah lapangan bisa kamu tendang atau kita main oper-operan seru!',
        choices: [
          {
            id: 'edo-ball',
            label: 'Main Tantangan Tendang Bola!',
            reply: 'Mantap! Ayo coba tantangan tendang bola atau oper bola ke gawang!',
            action: 'coop-group-game',
            miniGameId: 'motoric',
            npcAnim: 'celebrating',
            heroAnim: 'nodding',
            tone: 'play',
          },
          {
            id: 'edo-quiz',
            label: 'Jawab kuis olahraga dari Edo',
            reply: 'Ayo! Ini tentang permainan bersama teman.',
            action: 'open-trivia',
            npcAnim: 'talking',
            heroAnim: 'listening',
            tone: 'quiz',
          },
          {
            id: 'edo-bye',
            label: 'Nanti kita main bola lagi ya!',
            reply: 'Oke kapten! Lapangan ini selalu terbuka buatmu!',
            action: 'defer',
            npcAnim: 'greet',
            heroAnim: 'greet',
            tone: 'neutral',
          },
        ],
      };

    case 'int-npc-ibu':
      return {
        titleTag: `${npc.name} · Ibu Tercinta`,
        openingLine: isReturning
          ? 'Nak, sudah merapikan tas sekolah dan membaca doa hari ini?'
          : 'Selamat datang di Rumah Ceria, Nak! Jangan lupa jaga kerapian kamar, sarapan sehat, dan rajin belajar ya!',
        choices: [
          {
            id: 'ibu-pray',
            label: 'Berdoa bersama Ibu sebelum berangkat',
            reply: 'Anak pintar! Mari berdoa agar langkahmu hari ini selalu dimudahkan.',
            action: 'open-classroom-tool',
            classroomTool: 'pray',
            npcAnim: 'praying',
            heroAnim: 'praying',
            tone: 'play',
          },
          {
            id: 'ibu-quiz',
            label: 'Jawab pertanyaan sopan santun di rumah',
            reply: 'Yuk! Ibu mau lihat apakah kamu ingat aturan baik di rumah.',
            action: 'open-trivia',
            npcAnim: 'talking',
            heroAnim: 'listening',
            tone: 'quiz',
          },
          {
            id: 'ibu-bye',
            label: 'Pamit berangkat belajar ya Bu!',
            reply: 'Hati-hati di jalan ya Nak, salam untuk Ibu Guru dan teman-teman!',
            action: 'close',
            npcAnim: 'greet',
            heroAnim: 'greet',
            tone: 'neutral',
          },
        ],
      };

    case 'int-npc-pustakawan':
      return {
        titleTag: `${npc.name} · Pustakawan Perpustakaan`,
        openingLine: isReturning
          ? 'Selamat datang kembali di Perpustakaan Ajaib! Buku mana yang ingin kamu baca lagi hari ini?'
          : 'Ssst, selamat datang di Perpustakaan Ajaib! Banyak buku cerita, huruf vokal, dan angka seru menunggu dibaca.',
        choices: [
          {
            id: 'pust-book',
            label: 'Buka Buku Bacaan Kelas 1',
            reply: 'Silakan duduk manis dan baca buku pilihanmu halaman demi halaman!',
            action: 'open-classroom-tool',
            classroomTool: 'book',
            npcAnim: 'reading',
            heroAnim: 'reading',
            tone: 'primary',
          },
          {
            id: 'pust-quiz',
            label: 'Ikut Kuis Membaca Perpustakaan',
            reply: 'Mari kita uji ketelitian membacamu!',
            action: 'open-trivia',
            npcAnim: 'talking',
            heroAnim: 'listening',
            tone: 'quiz',
          },
          {
            id: 'pust-close',
            label: 'Aku mau lihat rak buku dulu',
            reply: 'Silakan! Kembalikan buku ke tempatnya setelah selesai membaca ya.',
            action: 'close',
            npcAnim: 'nodding',
            heroAnim: 'greet',
            tone: 'neutral',
          },
        ],
      };

    case 'int-npc-ustadz':
    case 'int-npc-yohanes':
      return {
        titleTag: `${npc.name} · ${npc.role}`,
        openingLine: isReturning
          ? 'Damai sejahtera selalu untukmu! Mau berdoa sejenak atau menjawab kuis kebaikan?'
          : npc.greeting,
        choices: [
          {
            id: `${npc.id}-pray`,
            label: 'Berdoa dengan khusyuk bersama',
            reply: 'Mari kita panjatkan doa dengan hati yang tenang dan penuh syukur.',
            action: 'open-classroom-tool',
            classroomTool: 'pray',
            npcAnim: 'praying',
            heroAnim: 'praying',
            tone: 'play',
          },
          {
            id: `${npc.id}-quiz`,
            label: 'Jawab kuis akhlak & budi pekerti',
            reply: 'Bagus sekali! Jawablah dengan jujur sesuai perbuatan terpuji.',
            action: 'open-trivia',
            npcAnim: 'talking',
            heroAnim: 'listening',
            tone: 'quiz',
          },
          {
            id: `${npc.id}-close`,
            label: 'Pamit dengan salam hormat',
            reply: 'Semoga hari belajarmu penuh berkah dan kebaikan!',
            action: 'close',
            npcAnim: 'greet',
            heroAnim: 'greet',
            tone: 'neutral',
          },
        ],
      };

    case 'int-npc-pedagang':
      return {
        titleTag: `${npc.name} · Warung & Koperasi`,
        openingLine: isReturning
          ? 'Mau belajar berhitung harga buah dan koin lagi?'
          : npc.greeting,
        choices: [
          {
            id: 'pedagang-note',
            label: 'Catat daftar harga buah di buku',
            reply: 'Wah, pintar berhitung! Tulis catatan harga supaya tidak salah menjumlahkan!',
            action: 'open-classroom-tool',
            classroomTool: 'note',
            npcAnim: 'writing',
            heroAnim: 'writing',
            tone: 'primary',
          },
          {
            id: 'pedagang-quiz',
            label: 'Tebak hitung belanja koin',
            reply: 'Siap! Coba hitung belanjaan di koperasi ini ya!',
            action: 'open-trivia',
            npcAnim: 'talking',
            heroAnim: 'listening',
            tone: 'quiz',
          },
          {
            id: 'pedagang-bye',
            label: 'Terima kasih, aku lanjut keliling dulu',
            reply: 'Sama-sama nak! Pilih makanan yang bergizi ya!',
            action: 'close',
            npcAnim: 'greet',
            heroAnim: 'greet',
            tone: 'neutral',
          },
        ],
      };

    case 'int-npc-prof-nabil':
    case 'int-npc-profesor':
    case 'int-npc-kak-rimba':
      return {
        titleTag: `${npc.name} · ${npc.role}`,
        openingLine: isReturning
          ? 'Selamat datang kembali, ilmuwan cilik! Siap mengamati alam & makhluk hidup?'
          : npc.greeting,
        choices: [
          {
            id: `${npc.id}-book`,
            label: 'Baca buku ensiklopedia alam',
            reply: 'Mari buka bukunya dan temukan fakta seru tentang tumbuhan dan hewan!',
            action: 'open-classroom-tool',
            classroomTool: 'book',
            npcAnim: 'observing',
            heroAnim: 'reading',
            tone: 'primary',
          },
          {
            id: `${npc.id}-quiz`,
            label: 'Ikut Kuis Pengamatan Alam',
            reply: 'Ayo buktikan ketajaman pengamatanmu!',
            action: 'open-trivia',
            npcAnim: 'talking',
            heroAnim: 'listening',
            tone: 'quiz',
          },
          {
            id: `${npc.id}-bye`,
            label: 'Nanti aku mampir lab lagi!',
            reply: 'Jangan lupa jaga kelestarian tanaman dan satwa di sekitar kita ya!',
            action: 'close',
            npcAnim: 'greet',
            heroAnim: 'greet',
            tone: 'neutral',
          },
        ],
      };

    case 'int-npc-ibu-ani':
    case 'int-npc-kak-lala-pantai':
      return {
        titleTag: `${npc.name} · ${npc.role}`,
        openingLine: isReturning
          ? 'Wah, senangnya bertemu lagi! Ayo berkarya dan bercerita bersama!'
          : npc.greeting,
        choices: [
          {
            id: `${npc.id}-note`,
            label: 'Tulis ide cerita & warna indah',
            reply: 'Bagus! Tuangkan kata dan imajinasimu di buku catatan!',
            action: 'open-classroom-tool',
            classroomTool: 'note',
            npcAnim: 'clapping',
            heroAnim: 'writing',
            tone: 'play',
          },
          {
            id: `${npc.id}-quiz`,
            label: 'Jawab kuis ceria',
            reply: 'Yuk kita jawab bersama dengan penuh semangat!',
            action: 'open-trivia',
            npcAnim: 'talking',
            heroAnim: 'listening',
            tone: 'quiz',
          },
          {
            id: `${npc.id}-bye`,
            label: 'Sampai jumpa lagi!',
            reply: 'Sampai jumpa! Teruslah berkarya dan tersenyum ceria!',
            action: 'close',
            npcAnim: 'greet',
            heroAnim: 'greet',
            tone: 'neutral',
          },
        ],
      };

    case 'g1-ow-pak-tani':
      return {
        titleTag: `${npc.name} · Petani Kebun Ajaib`,
        openingLine: isReturning
          ? 'Halo nak! Kebun apel dan sayuran butuh dirawat setiap hari agar subur!'
          : npc.greeting,
        choices: [
          {
            id: 'tani-hint',
            label: 'Bagaimana cara membantu di kebun?',
            reply: 'Petik buah matang atau sirami bibit tanaman di Kebun Ajaib, lalu antarkan keranjangnya dengan hati-hati!',
            action: 'give-hint',
            npcAnim: 'pointing',
            heroAnim: 'nodding',
            tone: 'primary',
          },
          {
            id: 'tani-quiz',
            label: 'Jawab kuis merawat tanaman',
            reply: 'Mantap! Coba jawab pertanyaan Pak Tani tentang kebutuhan tumbuhan!',
            action: 'open-trivia',
            npcAnim: 'talking',
            heroAnim: 'listening',
            tone: 'quiz',
          },
          {
            id: 'tani-bye',
            label: 'Aku mau menjelajahi bukit kebun!',
            reply: 'Hati-hati menaiki tangga dek pandang kebun ya, pemandangannya indah sekali dari atas!',
            action: 'close',
            npcAnim: 'greet',
            heroAnim: 'greet',
            tone: 'neutral',
          },
        ],
      };

    case 'g1-ow-nelayan-rio':
      return {
        titleTag: `${npc.name} · Penjaga Pantai Ceria`,
        openingLine: isReturning
          ? 'Ahoy kapten cilik! Batu karang tepi pantai juga seru untuk dipanjat dengan hati-hati lho!'
          : npc.greeting,
        choices: [
          {
            id: 'rio-hint',
            label: 'Apa saja keseruan di Pantai Ceria?',
            reply: 'Kamu bisa mencari kerang warna-warni, menaiki batu karang bertingkat, dan menghitung ikan di dermaga!',
            action: 'give-hint',
            npcAnim: 'pointing',
            heroAnim: 'nodding',
            tone: 'primary',
          },
          {
            id: 'rio-quiz',
            label: 'Jawab kuis pantai Nusantara',
            reply: 'Siap! Dengarkan pertanyaan seputar laut dan pantai dari Bang Rio!',
            action: 'open-trivia',
            npcAnim: 'talking',
            heroAnim: 'listening',
            tone: 'quiz',
          },
          {
            id: 'rio-bye',
            label: 'Terima kasih Bang Rio!',
            reply: 'Sama-sama nak! Jangan lupa jaga kebersihan pantai kita ya!',
            action: 'close',
            npcAnim: 'greet',
            heroAnim: 'greet',
            tone: 'neutral',
          },
        ],
      };

    case 'k1-raka':
    case 'k1-tari':
      return {
        titleTag: `${npc.name} · ${npc.role}`,
        openingLine: isReturning
          ? `Hai lagi petualang! Misi ${subjectName}${chapterText} siap diselesaikan!`
          : npc.greeting,
        choices: [
          {
            id: `${npc.id}-hint`,
            label: 'Tanya cara menyusun kata & misi desa',
            reply: npc.story || 'Kumpulkan balok suku kata dan bawa ke Rumah Huruf atau Sekolah Nusantara!',
            action: 'give-hint',
            npcAnim: 'pointing',
            heroAnim: 'nodding',
            tone: 'primary',
          },
          {
            id: `${npc.id}-quiz`,
            label: 'Tantang aku dengan Kuis Kelas 1!',
            reply: `Hebat! Ayo jawab pertanyaan spesial dari ${npc.name}!`,
            action: 'open-trivia',
            npcAnim: 'clapping',
            heroAnim: 'listening',
            tone: 'quiz',
          },
          {
            id: `${npc.id}-bye`,
            label: 'Siap, aku lanjut berpetualang!',
            reply: 'Semangat! Kunjungi juga Taman Bermain Ceria untuk bertemu Budi, Nadia, dan Tono!',
            action: 'close',
            npcAnim: 'greet',
            heroAnim: 'greet',
            tone: 'neutral',
          },
        ],
      };

    default: {
      const hintReply =
        npc.trivia?.hints?.[0] ||
        npc.story ||
        `Terus jelajahi jalur utama dunia ${subjectName} untuk menemukan pos belajar dan sahabat baru!`;
      return {
        titleTag: `${npc.name} · ${npc.role}`,
        openingLine: isReturning
          ? `Halo lagi! Senang bertemu kembali. Sudah siap melanjutkan petualangan ${subjectName}?`
          : npc.greeting,
        choices: [
          {
            id: `${npc.id}-story`,
            label: 'Dengarkan cerita & petunjuk misi',
            reply: npc.story || hintReply,
            action: 'give-hint',
            npcAnim: 'talking',
            heroAnim: 'listening',
            tone: 'primary',
          },
          ...(npc.trivia
            ? [
                {
                  id: `${npc.id}-trivia`,
                  label: 'Jawab Kuis Seru Berhadiah Koin!',
                  reply: `Bagus sekali! Ayo jawab pertanyaan dari ${npc.name} ini ya!`,
                  action: 'open-trivia' as const,
                  npcAnim: 'clapping' as CharacterAnimState,
                  heroAnim: 'nodding' as CharacterAnimState,
                  tone: 'quiz' as const,
                },
              ]
            : []),
          {
            id: `${npc.id}-bye`,
            label: 'Terima kasih! Aku mau menjelajah lagi',
            reply: `Sama-sama! Semangat terus belajar di ${subjectName}, petualang hebat!`,
            action: 'close',
            npcAnim: 'greet',
            heroAnim: 'greet',
            tone: 'neutral',
          },
        ],
      };
    }
  }
}
