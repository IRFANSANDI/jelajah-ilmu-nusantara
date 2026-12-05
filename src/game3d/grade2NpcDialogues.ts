import { LocalRegionId, ReligionId, SubjectId } from './inventoryData';
import { GRADE2_MULOK_REGION_PACKS } from './curriculum/grade2SubmateriBank';
import { Grade2LabKind } from './grade2SubjectWorlds';

export interface Grade2NpcChoice {
  id: string;
  label: string;
  npcReply: string;
  actionKind?: 'open-hub' | 'open-lab' | 'complete-chat-mission' | 'open-market';
  actionLabel?: string;
  rewardCoins?: number;
  missionId?: string;
  starMilestoneId?: string;
}

export interface Grade2NpcDialogueProfile {
  npcId: string;
  name: string;
  role: string;
  location: string;
  subjectId: SubjectId;
  labKind: Grade2LabKind;
  proximityGreeting: string;
  introLine: string;
  choices: Grade2NpcChoice[];
}

export function getGrade2NpcDialogue(
  npcId: string,
  npcName: string,
  npcRole: string,
  religion: ReligionId = 'islam',
  localRegion: LocalRegionId = 'jawa'
): Grade2NpcDialogueProfile {
  const nameLower = npcName.toLowerCase();
  const idLower = npcId.toLowerCase();
  const roleLower = npcRole.toLowerCase();
  const mulok = GRADE2_MULOK_REGION_PACKS[localRegion];

  if (idLower.includes('sari') || nameLower.includes('sari') || roleLower.includes('ipas') || roleLower.includes('sains')) {
    return {
      npcId,
      name: npcName,
      role: npcRole || 'Guru IPAS & Pengelola Taman Sains',
      location: 'Taman Sains & Alam Desa Ceria',
      subjectId: 'ipas',
      labKind: 'g2-ipas-lab',
      proximityGreeting: 'Halo petualang sains! Ayo amati daun, cuaca, dan tong pilah sampah di Taman Sains IPAS!',
      introLine: 'Selamat datang di Taman Sains IPAS Kelas 2! Kita bisa belajar tentang pancaindra, hewan, tumbuhan, wujud benda, cuaca, dan menjaga kebersihan desa.',
      choices: [
        {
          id: 'sari-explain',
          label: 'Apa fungsi akar dan daun pada tumbuhan, Bu?',
          npcReply: 'Akar menyerap air dari tanah agar tumbuhan kokoh, sedangkan daun hijau memasak makanan dengan bantuan sinar matahari!',
        },
        {
          id: 'sari-mission',
          label: 'Aku siap belajar & mengerjakan misi IPAS!',
          npcReply: 'Hebat! Ayo buka Materi & Submateri IPAS atau masuk ke Lab Sains Kelas 2 untuk praktik nyata.',
          actionKind: 'open-hub',
          actionLabel: 'Buka Materi & Latihan IPAS',
        },
        {
          id: 'sari-lab',
          label: 'Coba simulasi Pancaindra & Pilah Sampah!',
          npcReply: 'Ayo praktik langsung mencocokkan pancaindra, tumbuhan, dan memilah sampah organik-anorganik!',
          actionKind: 'open-lab',
          actionLabel: 'Buka Lab Sains & Alam',
        },
      ],
    };
  }

  if (idLower.includes('dokter') || nameLower.includes('rina') || roleLower.includes('dokter')) {
    return {
      npcId,
      name: npcName,
      role: npcRole || 'Dokter Pos Kesehatan Desa',
      location: 'Pos Kesehatan Desa Ceria',
      subjectId: 'ipas',
      labKind: 'g2-ipas-lab',
      proximityGreeting: 'Selamat pagi anak sehat! Sudah cuci tangan dan sarapan bergizi hari ini?',
      introLine: 'Di Pos Kesehatan, anak Kelas 2 belajar merawat pancaindra, menjaga kebersihan tubuh, serta mengukur tinggi dan berat badan dalam cm dan kg.',
      choices: [
        {
          id: 'rina-eyes',
          label: 'Bagaimana cara merawat mata saat membaca?',
          npcReply: 'Bacalah di tempat terang dengan jarak sekitar 30 cm dan duduk tegak ya, jangan membaca sambil tiduran!',
        },
        {
          id: 'rina-clean',
          label: 'Aku sudah rajin cuci tangan sebelum makan!',
          npcReply: 'Bagus sekali! Mencuci tangan pakai sabun membunuh kuman. Ini Bintang Sahabat Sehat untuk kebiasaan baikmu!',
          actionKind: 'complete-chat-mission',
          actionLabel: 'Catat Misi Kebiasaan Sehat',
          rewardCoins: 10,
          missionId: 'npc-dokter-rina-sehat',
          starMilestoneId: 'star-g2-npc-sehat',
        },
        {
          id: 'rina-learn',
          label: 'Buka pelajaran IPAS Tubuh & Kesehatan!',
          npcReply: 'Ayo pelajari bagian tubuh, pancaindra, dan kebiasaan sehat di Modul IPAS Kelas 2!',
          actionKind: 'open-hub',
          actionLabel: 'Buka Bab 1 IPAS',
        },
      ],
    };
  }

  if (idLower.includes('tono') || nameLower.includes('tono') || roleLower.includes('petani')) {
    return {
      npcId,
      name: npcName,
      role: npcRole || 'Petani Sawah & Peternak Desa',
      location: 'Sawah & Peternakan Desa Ceria',
      subjectId: 'matematika',
      labKind: 'g2-math-ops',
      proximityGreeting: 'Halo sahabat cilik! Ayo panen wortel dan hitung per sepuluh bersama Pak Tono!',
      introLine: 'Di Sawah dan Peternakan Desa Ceria, kita belajar nilai tempat puluhan-satuan dari hasil panen dan perkalian dari jumlah telur di tiap kandang!',
      choices: [
        {
          id: 'tono-puluhan',
          label: 'Bagaimana cara menghitung puluhan & satuan, Pak?',
          npcReply: 'Setiap 10 sayur diikat menjadi 1 ikat PULUHAN. Sisa yang kurang dari 10 disebut SATUAN. Jadi 3 ikat dan 4 lepas = 34!',
        },
        {
          id: 'tono-kali',
          label: 'Bagaimana menghitung telur di 4 sarang?',
          npcReply: 'Jika 4 sarang masing-masing berisi 3 telur, kita hitung penjumlahan berulang: 3 + 3 + 3 + 3 = 4 × 3 = 12 telur!',
        },
        {
          id: 'tono-hub',
          label: 'Ayo buka pelajaran Matematika Kelas 2!',
          npcReply: 'Siap! Mari pelajari submateri dan latihan hitung Matematika Desa Ceria.',
          actionKind: 'open-hub',
          actionLabel: 'Buka Materi Matematika',
        },
      ],
    };
  }

  if (idLower.includes('ratna') || nameLower.includes('ratna') || roleLower.includes('pustakawan')) {
    return {
      npcId,
      name: npcName,
      role: npcRole || 'Pustakawan Bahasa Indonesia',
      location: 'Balai & Perpustakaan Desa',
      subjectId: 'bahasa-indonesia',
      labKind: 'g2-indo-spok',
      proximityGreeting: 'Hai pembaca rajin! Mau membaca cerita fabel atau menyusun kalimat S-P-O-K?',
      introLine: 'Di Perpustakaan Desa, kita berlatih membaca cerita pendek, menemukan informasi penting, kata tanya ADIKSIMBA, dan membedakan fakta serta opini.',
      choices: [
        {
          id: 'ratna-spok',
          label: 'Apa itu kalimat berpola S-P-O-K?',
          npcReply: 'Subjek (pelaku), Predikat (kegiatan), Objek (yang dikenai kegiatan), Keterangan (tempat/waktu). Contoh: "Raka membaca buku di taman."',
        },
        {
          id: 'ratna-fakta',
          label: 'Apa bedanya fakta dan opini, Bu?',
          npcReply: 'Fakta nyata terbukti (contoh: Matahari terbit di timur), sedangkan opini adalah pendapat pribadi (contoh: Es buah paling enak).',
        },
        {
          id: 'ratna-lab',
          label: 'Buka Lab Susun Kalimat & Pelajaran Bahasa!',
          npcReply: 'Ayo susun kartu kalimat S-P-O-K atau lanjutkan submateri Bahasa Indonesia Kelas 2!',
          actionKind: 'open-hub',
          actionLabel: 'Buka Pelajaran B. Indonesia',
        },
      ],
    };
  }

  if (idLower.includes('dewi') || nameLower.includes('dewi') || roleLower.includes('guru sekolah')) {
    return {
      npcId,
      name: npcName,
      role: npcRole || 'Wali Kelas 2 Sekolah Desa',
      location: 'Sekolah Desa Ceria No. 95',
      subjectId: 'bahasa-indonesia',
      labKind: 'g2-indo-spok',
      proximityGreeting: 'Selamat pagi murid kelas 2! Duduklah dengan rapi, mari kita mulai pelajaran hari ini.',
      introLine: 'Selamat datang di Kelas 2 Sekolah Desa Ceria! Ibu Dewi siap membimbingmu memahami materi tahap demi tahap, contoh nyata, dan latihan seru.',
      choices: [
        {
          id: 'dewi-class',
          label: 'Ibu guru, ayo mulai pelajaran Kelas 2!',
          npcReply: 'Tentu nak! Buka Panel Pembelajaran Kelas 2 dan pilih mata pelajaran serta submateri yang ingin kamu pelajari.',
          actionKind: 'open-hub',
          actionLabel: 'Mulai Belajar di Kelas 2',
        },
        {
          id: 'dewi-tip',
          label: 'Bagaimana agar nilai evaluasiku bagus?',
          npcReply: 'Pelajari Materi dan Contoh Nyata terlebih dahulu sebelum masuk ke Latihan Soal. Jika ada soal yang salah, baca penjelasannya dengan tenang!',
        },
        {
          id: 'dewi-polite',
          label: 'Aku siap belajar dengan tertib dan ramah!',
          npcReply: 'Ibu guru bangga padamu! Anak yang tertib, jujur, dan suka bertanya selalu mudah menguasai ilmu.',
        },
      ],
    };
  }

  if (idLower.includes('clara') || nameLower.includes('clara') && (roleLower.includes('english') || idLower.includes('eng'))) {
    return {
      npcId,
      name: npcName,
      role: npcRole || 'English Village Teacher',
      location: 'English Village Desa Ceria',
      subjectId: 'bahasa-inggris',
      labKind: 'g2-english-cards',
      proximityGreeting: 'Good morning, Explorer! How are you today? Let us practice English together!',
      introLine: 'Welcome to English Village Grade 2! Here we practice animals, fruits, family, numbers 11–20, rooms (in/on/under), and polite words!',
      choices: [
        {
          id: 'clara-hello',
          label: 'I am fine, thank you! Teach me polite words!',
          npcReply: 'Wonderful! Remember: say "Please" when asking, "Thank you" when helped, and "I am sorry" if you make a mistake.',
        },
        {
          id: 'clara-cards',
          label: 'Open English Sound Cards & Practice!',
          npcReply: 'Let us listen to clear English pronunciation and match words in the English Village Lab!',
          actionKind: 'open-lab',
          actionLabel: 'Buka Kartu Suara English',
        },
        {
          id: 'clara-hub',
          label: 'Open Grade 2 English Lessons!',
          npcReply: 'Great choice! Let us explore Bab 1 to Bab 5 of Grade 2 English.',
          actionKind: 'open-hub',
          actionLabel: 'Buka Materi B. Inggris',
        },
      ],
    };
  }

  if (idLower.includes('bagus') || nameLower.includes('bagus') || roleLower.includes('pjok') || roleLower.includes('olahraga')) {
    return {
      npcId,
      name: npcName,
      role: npcRole || 'Pelatih PJOK & Kesehatan',
      location: 'Lapangan Olahraga PJOK',
      subjectId: 'pjok',
      labKind: 'g2-pjok-senam',
      proximityGreeting: 'Semangat pagi! Jangan lupa pemanasan sebelum melompati gawang dan meniti balok!',
      introLine: 'Di Lapangan PJOK Kelas 2, kamu berlatih gerak non-lokomotor, manipulatif bola, keseimbangan, kelincahan tradisional, dan gizi Isi Piringku.',
      choices: [
        {
          id: 'bagus-warmup',
          label: 'Mengapa kita perlu pemanasan sebelum olahraga?',
          npcReply: 'Pemanasan melenturkan otot dan sendi supaya badan siap bergerak aktif dan tidak mudah cedera atau kram!',
        },
        {
          id: 'bagus-lab',
          label: 'Buka Coach Senam & Menu Isi Piringku!',
          npcReply: 'Ayo susun menu bergizi seimbang dan ikuti panduan gerakan senam lantai yang aman!',
          actionKind: 'open-lab',
          actionLabel: 'Buka Coach Senam & Gizi',
        },
        {
          id: 'bagus-hub',
          label: 'Buka Materi & Latihan PJOK Kelas 2!',
          npcReply: 'Sip! Pelajari seluruh Bab PJOK Semester 1 dan 2 bersama Pelatih Bagus.',
          actionKind: 'open-hub',
          actionLabel: 'Buka Pelajaran PJOK',
        },
      ],
    };
  }

  if (idLower.includes('laras') || nameLower.includes('laras') || roleLower.includes('seni')) {
    return {
      npcId,
      name: npcName,
      role: npcRole || 'Seniman Sanggar Karya',
      location: 'Sanggar Seni & Panggung Harmoni',
      subjectId: 'seni-budaya',
      labKind: 'g2-seni-kolase',
      proximityGreeting: 'Halo seniman cilik! Mau mencampur warna sekunder atau bermain nada Do-Re-Mi?',
      introLine: 'Di Sanggar Seni, kita berkarya kolase bahan alam, mengenal warna primer dan sekunder, menggambar imajinatif, dan membedakan karya 2D vs 3D.',
      choices: [
        {
          id: 'laras-color',
          label: 'Apa saja hasil campuran warna primer, Kak?',
          npcReply: 'Merah + Kuning menjadi Oranye, Kuning + Biru menjadi Hijau, dan Merah + Biru menjadi Ungu!',
        },
        {
          id: 'laras-studio',
          label: 'Buka Studio Lukis & Musik Kelas 2!',
          npcReply: 'Ayo berkreasi warna, gambar di kanvas, dan bunyikan melodi Do-Re-Mi!',
          actionKind: 'open-lab',
          actionLabel: 'Buka Studio Seni & Musik',
        },
        {
          id: 'laras-hub',
          label: 'Pelajari Bab Seni Budaya Kelas 2!',
          npcReply: 'Mari jelajahi materi Seni Rupa, Tari, dan Musik Kelas 2!',
          actionKind: 'open-hub',
          actionLabel: 'Buka Materi Seni Budaya',
        },
      ],
    };
  }

  if (idLower.includes('raras') || nameLower.includes('raras') || roleLower.includes('budaya daerah') || roleLower.includes('sesepuh')) {
    return {
      npcId,
      name: npcName,
      role: npcRole || 'Sesepuh Budaya Nusantara',
      location: 'Pendopo Budaya Nusantara',
      subjectId: 'muatan-lokal',
      labKind: 'g2-mulok-culture',
      proximityGreeting: `Sugeng rawuh cucuku! Ayo kenali adat ${mulok.regionName}: ${mulok.traditionalHouse} & ${mulok.traditionalGame}!`,
      introLine: `Di Pendopo Budaya Nusantara, kita melestarikan bahasa santun daerah, rumah adat, permainan rakyat seperti ${mulok.traditionalGame}, dan kuliner ${mulok.signatureFood}.`,
      choices: [
        {
          id: 'raras-greet',
          label: `Bagaimana sapaan sopan khas daerah ${mulok.regionName}?`,
          npcReply: `Kita menggunakan ${mulok.greetingPolite}. Berbicara halus kepada orang tua dan sesama menunjukkan budi pekerti luhur.`,
        },
        {
          id: 'raras-lab',
          label: 'Buka Peta Budaya & Permainan Congklak!',
          npcReply: 'Mari lihat ragam budaya Nusantara dan coba aktivitas interaktif Muatan Lokal!',
          actionKind: 'open-lab',
          actionLabel: 'Buka Peta Budaya Daerah',
        },
        {
          id: 'raras-hub',
          label: 'Buka Materi Muatan Lokal Kelas 2!',
          npcReply: 'Bagus! Pelajari warisan leluhur Nusantara dengan bangga!',
          actionKind: 'open-hub',
          actionLabel: 'Buka Pelajaran Muatan Lokal',
        },
      ],
    };
  }

  if (
    roleLower.includes('agama') ||
    roleLower.includes('pai') ||
    idLower.includes('agama') ||
    nameLower.includes('ustadz') ||
    nameLower.includes('yohanes') ||
    nameLower.includes('pinandita') ||
    nameLower.includes('bodhi') ||
    nameLower.includes('ws.') ||
    nameLower.includes('suster')
  ) {
    return {
      npcId,
      name: npcName,
      role: npcRole || 'Guru Agama & Budi Pekerti',
      location: 'Rumah Ibadah Desa Ceria',
      subjectId: 'agama',
      labKind: 'g2-agama-practice',
      proximityGreeting: `Salam damai anak baik (${religion.toUpperCase()})! Ayo biasakan berdoa, bersyukur, dan berbuat jujur setiap hari.`,
      introLine: 'Di Rumah Ibadah Desa Ceria yang tenang dan penuh kedamaian, kita belajar doa harian, menghormati orang tua serta guru, dan hidup rukun dengan semua teman.',
      choices: [
        {
          id: 'agama-value',
          label: 'Mengapa kita harus jujur dan menghormati teman berbeda?',
          npcReply: 'Kejujuran menumbuhkan kepercayaan, sedangkan saling menghargai perbedaan menjaga Desa Ceria tetap damai dan rukun!',
        },
        {
          id: 'agama-lab',
          label: 'Praktik Doa & Akhlak Mulia!',
          npcReply: 'Ayo duduk tenang dan latih kebiasaan baik sebelum memulai dan mengakhiri kegiatan.',
          actionKind: 'open-lab',
          actionLabel: 'Buka Praktik Doa & Akhlak',
        },
        {
          id: 'agama-hub',
          label: 'Buka Pelajaran Pendidikan Agama Kelas 2!',
          npcReply: 'Mari pelajari Bab Semester 1 dan Semester 2 sesuai agamamu!',
          actionKind: 'open-hub',
          actionLabel: 'Buka Pelajaran Agama',
        },
      ],
    };
  }

  if (idLower.includes('teman') || roleLower.includes('teman') || roleLower.includes('sahabat')) {
    return {
      npcId,
      name: npcName,
      role: npcRole || 'Teman Sekelas & Bermain',
      location: 'Taman & Sekolah Desa Ceria',
      subjectId: 'pancasila',
      labKind: 'g2-pancasila-musyawarah',
      proximityGreeting: 'Hai teman! Sudah siap belajar bersama atau bermain misi seru di Taman Bermain Ceria?',
      introLine: 'Halo! Aku senang sekali punya teman sekelas yang ramah seperti kamu. Kita bisa saling membantu saat belajar atau bermain bergantian di taman!',
      choices: [
        {
          id: 'friend-ready',
          label: 'Iya, aku sudah siap belajar bersama!',
          npcReply: 'Asyik! Ayo kita selesaikan satu Submateri di Sekolah lalu lanjut mencoba misi seru di Taman Bermain!',
          actionKind: 'open-hub',
          actionLabel: 'Belajar Bersama di Kelas',
        },
        {
          id: 'friend-read',
          label: 'Aku masih ingin membaca buku dulu.',
          npcReply: 'Boleh banget! Membaca buku cerita di Perpustakaan bikin pengetahuan kita bertambah luas.',
        },
        {
          id: 'friend-play',
          label: 'Nanti kita main bergantian dan kerja sama ya!',
          npcReply: 'Setuju! Bermain adil, antre di ayunan, dan saling menyemangati bikin semua anak bahagia.',
        },
      ],
    };
  }

  // Default / Pak Lurah Danu / Pak Lurah Arman / Pancasila & Market helpers
  return {
    npcId,
    name: npcName,
    role: npcRole || 'Pembina Desa & Musyawarah Pancasila',
    location: 'Balai Musyawarah Desa Ceria',
    subjectId: 'pancasila',
    labKind: 'g2-pancasila-musyawarah',
    proximityGreeting: 'Selamat datang di Desa Ceria! Mari jaga kerukunan, patuhi aturan, dan bermusyawarah dengan rukun!',
    introLine: 'Desa Ceria berjalan tertib karena warga melaksanakan hak dan kewajiban, bermusyawarah saat memilih kegiatan, dan bergotong royong.',
    choices: [
      {
        id: 'lurah-pancasila',
        label: 'Apa contoh musyawarah anak Kelas 2, Pak?',
        npcReply: 'Contohnya bermusyawarah menentukan jadwal piket kelas, memilih permainan bersama, atau berdiskusi lokasi kerja bakti desa!',
      },
      {
        id: 'lurah-musyawarah',
        label: 'Buka Simulasi Musyawarah & Hak-Kewajiban!',
        npcReply: 'Ayo coba praktik musyawarah mufakat dan memilah hak serta kewajiban warga desa!',
        actionKind: 'open-lab',
        actionLabel: 'Buka Lab Pancasila',
      },
      {
        id: 'lurah-hub',
        label: 'Buka Semua Pelajaran Kelas 2!',
        npcReply: 'Silakan pilih satu dari 9 mata pelajaran Kelas 2 untuk mulai belajar!',
        actionKind: 'open-hub',
        actionLabel: 'Buka Panel Belajar Kelas 2',
      },
    ],
  };
}
