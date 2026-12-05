import { NpcTrivia } from './worldData';
import { SubjectId } from './inventoryData';

export interface Grade1OutdoorChallenge {
  npcId: string;
  locationLabel: string;
  requiredSubject: SubjectId;
  requiredTopicTitle: string;
  /** Student must have studied OR completed at least one of these chapter IDs (or any chapter in requiredSubject if empty). */
  requiredChapterIds: string[];
  visualContext: {
    title: string;
    emojis: string[];
    caption: string;
  };
  challengeTrivia: NpcTrivia;
}

export const GRADE1_OUTDOOR_CHALLENGES: Record<string, Grade1OutdoorChallenge> = {
  'k1-raka': {
    npcId: 'k1-raka',
    locationLabel: 'Desa Huruf & Cerita',
    requiredSubject: 'bahasa-indonesia',
    requiredTopicTitle: 'Mengenal Huruf A–Z (Bab 1 Bahasa Indonesia)',
    requiredChapterIds: ['g1-bi-1'],
    visualContext: {
      title: 'Tantangan Papan Nama Desa',
      emojis: ['🏠', '🌳', '🌉'],
      caption: 'Amati benda-benda di Desa Ceria lalu tebak huruf awalnya!',
    },
    challengeTrivia: {
      question: 'Lihat sekeliling Desa Ceria! Benda "JEMBATAN" yang menyeberangi sungai diawali oleh huruf konsonan...',
      options: ['E', 'J', 'M'],
      correctIndex: 1,
      rewardCoins: 20,
      rewardScore: 120,
      explanation: 'Kata JEMBATAN dimulai dengan huruf konsonan J.',
      hints: [
        'Lihat huruf paling depan dari kata JEMBATAN.',
        'Bunyi pertamanya adalah "Je...", diawali huruf J!',
      ],
    },
  },
  'k1-tari': {
    npcId: 'k1-tari',
    locationLabel: 'Kawasan Sekolah & Jembatan Timur',
    requiredSubject: 'bahasa-indonesia',
    requiredTopicTitle: 'Bunyi Huruf & Suku Kata (Bab 2 Bahasa Indonesia)',
    requiredChapterIds: ['g1-bi-1', 'g1-bi-2'],
    visualContext: {
      title: 'Tantangan Papan Arah Sekolah',
      emojis: ['🏫', '📖', '✏️'],
      caption: 'Rangkai bunyi benda nyata yang ada di halaman sekolah!',
    },
    challengeTrivia: {
      question: 'Di depan pintu Sekolah Nusantara tertulis "KE-LAS". Berapakah jumlah suku kata pada kata "SEKOLAH"?',
      options: ['2 suku kata', '3 suku kata', '4 suku kata'],
      correctIndex: 1,
      rewardCoins: 20,
      rewardScore: 120,
      explanation: 'Kata SEKOLAH terbagi menjadi tiga ketukan suku kata: se - ko - lah.',
      hints: [
        'Tepuk tangan pelan setiap mengucapkan satu bagian kata: se ... ko ... lah.',
        'Ada tiga tepukan bunyi: se, ko, dan lah!',
      ],
    },
  },
  'g1-ow-pak-tani': {
    npcId: 'g1-ow-pak-tani',
    locationLabel: 'Kebun Ajaib Nusantara',
    requiredSubject: 'matematika',
    requiredTopicTitle: 'Penjumlahan & Menghitung Buah (Bab 1–2 Matematika)',
    requiredChapterIds: ['g1-mat-1', 'g1-mat-2', 'g1-mat-3'],
    visualContext: {
      title: 'Tantangan Panen Buah Kebun Ajaib',
      emojis: ['🥭', '🥭', '➕', '🍊', '🍊', '🍊'],
      caption: 'Hitung hasil panen mangga dan jeruk langsung dari pohon kebun!',
    },
    challengeTrivia: {
      question: 'Di keranjang Kebun Ajaib ada 2 buah mangga matang dan Pak Tani memetik 3 buah jeruk segar lagi. Berapa jumlah buah seluruhnya?',
      options: ['4 buah', '5 buah', '6 buah'],
      correctIndex: 1,
      rewardCoins: 25,
      rewardScore: 140,
      explanation: '2 mangga + 3 jeruk = 5 buah segar di keranjang kebun!',
      hints: [
        'Hitung maju mulai dari 2: tambah tiga langkah menjadi 3, 4, ...',
        'Dua ditambah tiga sama dengan lima!',
      ],
    },
  },
  'g1-mat-bu-tari': {
    npcId: 'g1-mat-bu-tari',
    locationLabel: 'Kebun Angka & Matematika',
    requiredSubject: 'matematika',
    requiredTopicTitle: 'Bilangan & Operasi Hitung (Matematika Kelas 1)',
    requiredChapterIds: ['g1-mat-1', 'g1-mat-2'],
    visualContext: {
      title: 'Keranjang Apel Segar & Apel Jatuh',
      emojis: ['🍎', '🍎', '🍎', '🍎', '➖', '🍎'],
      caption: 'Pisahkan apel yang memar dari keranjang panen!',
    },
    challengeTrivia: {
      question: 'Kamu memetik 4 apel merah dari pohon kebun, lalu 1 apel terjatuh ke rumput. Sisa apel di tanganmu tinggal...',
      options: ['2 apel', '3 apel', '5 apel'],
      correctIndex: 1,
      rewardCoins: 20,
      rewardScore: 120,
      explanation: '4 apel dikurangi 1 apel yang jatuh menyisakan 3 apel.',
      hints: [
        'Angkat 4 jarimu lalu tekuk 1 jari.',
        'Jari yang masih berdiri ada 3!',
      ],
    },
  },
  'g1-mat-pak-kubus': {
    npcId: 'g1-mat-pak-kubus',
    locationLabel: 'Taman Bangun Ruang 3D',
    requiredSubject: 'matematika',
    requiredTopicTitle: 'Mengenal Bangun Ruang 3D (Bab 6 Matematika)',
    requiredChapterIds: ['g1-mat-5', 'g1-mat-6'],
    visualContext: {
      title: 'Benda 3D di Taman Matematika',
      emojis: ['🧊', '🥫', '⚽'],
      caption: 'Amati bentuk kotak dadu, kaleng minuman, dan bola di taman!',
    },
    challengeTrivia: {
      question: 'Lihat patung kotak warna hijau yang berdiri di sebelah meja Pak Kubus! Benda rumah tangga yang berbentuk kubus sama sepertinya adalah...',
      options: ['Dadu permainan kotak', 'Kelereng bulat', 'Topi kerucut pesta'],
      correctIndex: 0,
      rewardCoins: 20,
      rewardScore: 120,
      explanation: 'Dadu memiliki 6 sisi persegi yang sama luas, sama persis seperti bangun kubus.',
      hints: [
        'Cari benda yang punya sisi datar berbentuk kotak persegi di semua sisinya.',
        'Benda yang biasa dilempar saat bermain ular tangga itu bernama dadu!',
      ],
    },
  },
  'g1-pg-dina': {
    npcId: 'g1-pg-dina',
    locationLabel: 'Taman Bermain Ceria',
    requiredSubject: 'pancasila',
    requiredTopicTitle: 'Aturan Bermain & Pancasila (Bab 1–2 Pendidikan Pancasila)',
    requiredChapterIds: ['g1-pnc-1', 'g1-pnc-2', 'g1-bi-1'],
    visualContext: {
      title: 'Bermain Rukun di Ayunan & Komidi Putar',
      emojis: ['🎡', '🛝', '🤝'],
      caption: 'Jaga kebersihan taman dan antre dengan gembira bersama teman!',
    },
    challengeTrivia: {
      question: 'Selesai bermain kotak pasir di Taman Bermain, di tanah ada bungkus makanan plastik. Tindakan terbaik agar taman tetap indah adalah...',
      options: ['Membuangnya ke tempat sampah taman', 'Menyembunyikannya di bawah ayunan', 'Membiarkannya tertiup angin'],
      correctIndex: 0,
      rewardCoins: 20,
      rewardScore: 110,
      explanation: 'Membuang sampah di tempat sampah menjaga Taman Bermain Ceria tetap bersih dan aman.',
      hints: [
        'Taman akan nyaman dipakai bersama kalau bersih dari sampah.',
        'Cari tong sampah biru/hijau terdekat dan buang ke sana.',
      ],
    },
  },
  'g1-pg-edo': {
    npcId: 'g1-pg-edo',
    locationLabel: 'Lapangan Bola Taman Bermain',
    requiredSubject: 'pjok',
    requiredTopicTitle: 'Gerak Dasar & Olahraga Aman (Bab 1–2 PJOK)',
    requiredChapterIds: ['g1-pjok-1', 'g1-pjok-2', 'g1-bi-1'],
    visualContext: {
      title: 'Tendang Bola & Lintasan Rintangan',
      emojis: ['⚽', '🥅', '🏃'],
      caption: 'Berolahraga tertib melatih keseimbangan dan kekuatan kaki!',
    },
    challengeTrivia: {
      question: 'Saat meniti Balok Titian di lintasan rintangan Taman Bermain agar badan tidak oleng ke kiri atau kanan, posisi kedua tangan kita sebaiknya...',
      options: ['Direntangkan ke samping dengan tenang', 'Dimasukkan ke dalam saku celana', 'Ditutupkan di depan mata'],
      correctIndex: 0,
      rewardCoins: 20,
      rewardScore: 110,
      explanation: 'Merentangkan kedua tangan ke samping membantu menjaga keseimbangan tubuh saat berjalan di balok titian.',
      hints: [
        'Bayangkan sayap burung atau pesawat terbang menjaga keseimbangan!',
        'Buka lebar kedua lengan ke samping kiri dan kanan.',
      ],
    },
  },
  'g1-ow-nelayan-rio': {
    npcId: 'g1-ow-nelayan-rio',
    locationLabel: 'Pantai Nusantara & Dermaga Kayu',
    requiredSubject: 'matematika',
    requiredTopicTitle: 'Mengenal Bentuk & Benda Sekitar (Matematika / IPAS Kelas 1)',
    requiredChapterIds: ['g1-mat-5', 'g1-mat-6', 'g1-ipas-1'],
    visualContext: {
      title: 'Perahu Layar, Bola & Kerucut Pantai',
      emojis: ['⛵', '🏐', '🐚'],
      caption: 'Amati benda-benda di dermaga kayu dan Plaza Bentuk Pantai!',
    },
    challengeTrivia: {
      question: 'Perhatikan Plaza Bentuk di pantai: ada kubus merah, bola biru, dan kerucut kuning. Manakah benda yang paling mudah menggelinding di atas pasir?',
      options: ['Bola biru', 'Kubus merah', 'Papan dermaga'],
      correctIndex: 0,
      rewardCoins: 25,
      rewardScore: 130,
      explanation: 'Bola memiliki permukaan lengkung penuh tanpa sudut tajam sehingga mudah menggelinding.',
      hints: [
        'Benda yang sisinya melengkung bulat tanpa sudut selalu mudah bergulir.',
        'Pilih bentuk yang biasa dipakai bermain voli pantai: bola biru!',
      ],
    },
  },
  'g1-ipas-rimba': {
    npcId: 'g1-ipas-rimba',
    locationLabel: 'Hutan Misteri & Pos Peneliti',
    requiredSubject: 'ipas',
    requiredTopicTitle: 'Mengenal Hewan, Tumbuhan & Lingkungan (IPAS Kelas 1)',
    requiredChapterIds: ['g1-ipas-1', 'g1-ipas-2', 'g1-ipas-3'],
    visualContext: {
      title: 'Habitat Satwa & Tanaman Hutan',
      emojis: ['🌿', '🦋', '🐺'],
      caption: 'Lindungi tumbuhan hutan dan waspada saat berada dekat satwa liar!',
    },
    challengeTrivia: {
      question: 'Di kebun bibit Hutan Misteri, agar tunas tanaman muda cepat tumbuh subur dan berbunga, apa yang harus kita siramkan setiap hari?',
      options: ['Air bersih secukupnya', 'Pasir pantai kering', 'Batu kerikil'],
      correctIndex: 0,
      rewardCoins: 20,
      rewardScore: 120,
      explanation: 'Akar tumbuhan menyerap air bersih dan mineral dari tanah untuk tumbuh sehat.',
      hints: [
        'Ingat isi ember di dekat kebun bibit hutan!',
        'Tumbuhan perlu disiram air bersih secara teratur.',
      ],
    },
  },
  'g1-ipas-indah': {
    npcId: 'g1-ipas-indah',
    locationLabel: 'Kebun Penelitian Pancaindra',
    requiredSubject: 'ipas',
    requiredTopicTitle: 'Pancaindra & Anggota Tubuh (IPAS Kelas 1)',
    requiredChapterIds: ['g1-ipas-1', 'g1-ipas-2'],
    visualContext: {
      title: 'Mengamati Alam dengan Pancaindra',
      emojis: ['👀', '👃', '👂'],
      caption: 'Gunakan mata, hidung, dan telinga untuk mengenali alam sekitar!',
    },
    challengeTrivia: {
      question: 'Saat berjalan melewati taman bunga melati di hutan, indra tubuh manakah yang kita gunakan untuk mencium aroma harum bunganya?',
      options: ['Hidung', 'Telinga', 'Kulit kaki'],
      correctIndex: 0,
      rewardCoins: 20,
      rewardScore: 120,
      explanation: 'Hidung adalah indra penciuman untuk mencium aroma wangi maupun bau di sekitar.',
      hints: [
        'Anggota tubuh di tengah wajah yang kita pakai menghirup udara segar.',
        'Jawabannya adalah hidung!',
      ],
    },
  },
  'g1-pnc-rt': {
    npcId: 'g1-pnc-rt',
    locationLabel: 'Taman Pancasila & Kebersihan',
    requiredSubject: 'pancasila',
    requiredTopicTitle: 'Simbol Pancasila & Kebersihan Lingkungan (Pendidikan Pancasila)',
    requiredChapterIds: ['g1-pnc-1', 'g1-pnc-2'],
    visualContext: {
      title: 'Gotong Royong Pilah Sampah Warga',
      emojis: ['♻️', '🍂', '🗑️'],
      caption: 'Pisahkan sampah daun organik dan plastik anorganik di taman!',
    },
    challengeTrivia: {
      question: 'Warga bekerja sama membersihkan taman desa agar rapi dan sehat. Kebiasaan bekerja bersama-sama membantu lingkungan disebut...',
      options: ['Gotong royong', 'Bermain sendiri', 'Menunda tugas'],
      correctIndex: 0,
      rewardCoins: 20,
      rewardScore: 120,
      explanation: 'Gotong royong membuat pekerjaan berat terasa ringan dan mempererat persatuan.',
      hints: [
        'Sila ke-3 Pancasila mendorong kerja sama warga.',
        'Istilah khas Indonesia untuk kerja sama warga adalah gotong royong.',
      ],
    },
  },
  'g1-pnc-siti': {
    npcId: 'g1-pnc-siti',
    locationLabel: 'Pos Ramah & Toleransi',
    requiredSubject: 'pancasila',
    requiredTopicTitle: 'Sikap Rukun & Saling Menghormati (Pendidikan Pancasila)',
    requiredChapterIds: ['g1-pnc-1', 'g1-pnc-2'],
    visualContext: {
      title: 'Hidup Rukun di Jalan Desa',
      emojis: ['🏡', '🙏', '😊'],
      caption: 'Sapa tetangga dan hargai teman yang berbeda kesukaan!',
    },
    challengeTrivia: {
      question: 'Temanmu di desa memilih gambar rumah adat yang berbeda dengan daerah asalmu. Sikap rukun yang tepat adalah...',
      options: ['Menghargai dan ikut memuji keindahannya', 'Menertawakan pilihannya', 'Memaksanya memilih sama'],
      correctIndex: 0,
      rewardCoins: 20,
      rewardScore: 120,
      explanation: 'Menghargai perbedaan budaya membuat persahabatan tetap rukun dan damai.',
      hints: [
        'Ingat semboyan Bhinneka Tunggal Ika: berbeda-beda tetap satu.',
        'Sikap baik adalah saling menghargai.',
      ],
    },
  },
  'g1-pjok-bimo': {
    npcId: 'g1-pjok-bimo',
    locationLabel: 'Arena Gerak & Senam',
    requiredSubject: 'pjok',
    requiredTopicTitle: 'Gerak Lokomotor & Non-Lokomotor (PJOK Kelas 1)',
    requiredChapterIds: ['g1-pjok-1', 'g1-pjok-2'],
    visualContext: {
      title: 'Lintasan Lari & Lompat Gawang',
      emojis: ['🏃', '🦘', '💧'],
      caption: 'Lompati rintangan aman dan jaga kebersihan tangan!',
    },
    challengeTrivia: {
      question: 'Setelah berlari dan bermain tanah di lapangan sekolah, kegiatan wajib sebelum menyentuh roti bekalmu adalah...',
      options: ['Mencuci tangan memakai sabun dan air mengalir', 'Langsung makan agar cepat kenyang', 'Mengelap tangan ke baju teman'],
      correctIndex: 0,
      rewardCoins: 20,
      rewardScore: 120,
      explanation: 'Mencuci tangan dengan sabun membersihkan kuman sebelum makan.',
      hints: [
        'Perhatikan keran air bersih di sisi lapangan.',
        'Cuci tangan pakai sabun sebelum makan menjaga perut tetap sehat!',
      ],
    },
  },
  'g1-pjok-dr-putri': {
    npcId: 'g1-pjok-dr-putri',
    locationLabel: 'Pos Kesehatan Sekolah',
    requiredSubject: 'pjok',
    requiredTopicTitle: 'Kebersihan Diri & Hidup Sehat (PJOK Kelas 1)',
    requiredChapterIds: ['g1-pjok-1', 'g1-pjok-2'],
    visualContext: {
      title: 'Menjaga Kebersihan Gigi & Tubuh',
      emojis: ['🪥', '🫧', '😁'],
      caption: 'Kebiasaan bersih membuat siswa Kelas 1 kuat belajar setiap hari!',
    },
    challengeTrivia: {
      question: 'Agar gigi tetap putih bersih dan tidak berlubang setelah makan manis, berapa kali minimal kita menggosok gigi setiap hari?',
      options: ['2 kali sehari (pagi & sebelum tidur)', '1 kali seminggu', 'Hanya saat sakit gigi'],
      correctIndex: 0,
      rewardCoins: 20,
      rewardScore: 120,
      explanation: 'Menggosok gigi setelah sarapan dan sebelum tidur malam menjaga kesehatan gigi.',
      hints: [
        'Lakukan di pagi hari dan malam sebelum tidur.',
        'Minimal 2 kali sehari!',
      ],
    },
  },
  'g1-sb-kak-lala': {
    npcId: 'g1-sb-kak-lala',
    locationLabel: 'Galeri Warna Nusantara',
    requiredSubject: 'seni-budaya',
    requiredTopicTitle: 'Warna Primer & Campuran (Seni Budaya Kelas 1)',
    requiredChapterIds: ['g1-sb-1', 'g1-sb-2'],
    visualContext: {
      title: 'Palet Warna Ajaib Studio Seni',
      emojis: ['🔴', '➕', '🔵', '=', '🟣'],
      caption: 'Campurkan warna merah dan biru di kanvas galeri!',
    },
    challengeTrivia: {
      question: 'Jika cat air warna MERAH dicampur dengan warna KUNING di atas palet lukis, warna baru apakah yang muncul?',
      options: ['Hijau', 'Oranye (Jingga)', 'Ungu'],
      correctIndex: 1,
      rewardCoins: 20,
      rewardScore: 120,
      explanation: 'Merah + Kuning menghasilkan warna Oranye cerah seperti buah jeruk!',
      hints: [
        'Bayangkan warna buah jeruk yang berada di antara merah dan kuning.',
        'Campuran merah dan kuning menjadi Oranye!',
      ],
    },
  },
  'g1-sb-mas-nada': {
    npcId: 'g1-sb-mas-nada',
    locationLabel: 'Panggung Kolintang & Musik',
    requiredSubject: 'seni-budaya',
    requiredTopicTitle: 'Irama & Nada Musik (Seni Budaya Kelas 1)',
    requiredChapterIds: ['g1-sb-1', 'g1-sb-2'],
    visualContext: {
      title: 'Tangga Nada Kolintang & Angklung',
      emojis: ['🎵', '🥁', '🎶'],
      caption: 'Ketuk bilah musik pelangi dari nada rendah ke tinggi!',
    },
    challengeTrivia: {
      question: 'Alat musik tradisional Jawa Barat dari bambu yang dimainkan dengan cara digoyangkan hingga berbunyi merdu adalah...',
      options: ['Angklung', 'Piano listrik', 'Peluit wasit'],
      correctIndex: 0,
      rewardCoins: 20,
      rewardScore: 120,
      explanation: 'Angklung terbuat dari tabung bambu dan berbunyi indah ketika digoyangkan.',
      hints: [
        'Bentuknya susunan bambu bertingkat yang digoyang dengan tangan.',
        'Nama alat musik bambu itu adalah Angklung!',
      ],
    },
  },
  'g1-ing-miss-ena': {
    npcId: 'g1-ing-miss-ena',
    locationLabel: 'Taman Kosakata Bahasa Inggris',
    requiredSubject: 'bahasa-inggris',
    requiredTopicTitle: 'Greetings & Classroom Words (Bahasa Inggris Kelas 1)',
    requiredChapterIds: ['g1-ing-1', 'g1-ing-2'],
    visualContext: {
      title: 'Sapaan Pagi di Gerbang Sekolah',
      emojis: ['☀️', '👋', '🏫'],
      caption: 'Ucapkan sapaan ramah Bahasa Inggris saat bertemu guru!',
    },
    challengeTrivia: {
      question: 'Saat bertemu Ibu Dewi pada pagi hari di halaman sekolah, sapaan Bahasa Inggris yang tepat adalah...',
      options: ['Good morning!', 'Good night!', 'Good bye!'],
      correctIndex: 0,
      rewardCoins: 20,
      rewardScore: 120,
      explanation: '"Good morning" berarti Selamat Pagi dalam Bahasa Inggris.',
      hints: [
        'Morning artinya pagi hari.',
        'Ucapkan "Good morning!" saat bertemu di pagi hari.',
      ],
    },
  },
  'g1-ing-leo': {
    npcId: 'g1-ing-leo',
    locationLabel: 'Meja Kartu Bahasa Inggris',
    requiredSubject: 'bahasa-inggris',
    requiredTopicTitle: 'Numbers & Colors in English (Bahasa Inggris Kelas 1)',
    requiredChapterIds: ['g1-ing-1', 'g1-ing-2'],
    visualContext: {
      title: 'Menghitung Apel & Benda Berwarna',
      emojis: ['🍎', '🍎', '🍎'],
      caption: 'Sebutkan warna dan jumlah benda dalam Bahasa Inggris!',
    },
    challengeTrivia: {
      question: 'Lihat buah apel merah di meja kebun! Dalam Bahasa Inggris, warna MERAH disebut...',
      options: ['Red', 'Blue', 'Green'],
      correctIndex: 0,
      rewardCoins: 20,
      rewardScore: 120,
      explanation: 'Red = Merah, Blue = Biru, Green = Hijau.',
      hints: [
        'Dimulai dengan huruf R, terdiri dari 3 huruf.',
        'Merah dalam Bahasa Inggris adalah Red!',
      ],
    },
  },
};

export interface OutdoorChallengeGateResult {
  challenge: Grade1OutdoorChallenge | null;
  unlocked: boolean;
  reason?: string;
}

/**
 * Evaluates whether a Grade 1 student has learned prerequisite classroom material
 * before taking an outdoor NPC challenge.
 * Strictly returns unlocked=false with guidance back to Ibu Dewi if unstudied.
 */
export function evaluateGrade1OutdoorChallenge(
  npcId: string,
  studiedChapters: string[],
  completedChapters: string[]
): OutdoorChallengeGateResult {
  let challenge: Grade1OutdoorChallenge | null =
    GRADE1_OUTDOOR_CHALLENGES[npcId] ?? null;

  if (!challenge && npcId.startsWith('g1-agm-')) {
    challenge = {
      npcId,
      locationLabel: 'Taman Kerohanian & Akhlak Mulia',
      requiredSubject: 'agama',
      requiredTopicTitle: 'Doa & Budi Pekerti (Pendidikan Agama Kelas 1)',
      requiredChapterIds: [],
      visualContext: {
        title: 'Sopan Santun & Kasih Sayang',
        emojis: ['🤲', '💛', '🕊️'],
        caption: 'Berdoa dan berbuat baik di setiap tempat!',
      },
      challengeTrivia: {
        question: 'Sebelum makan siang bersama keluarga di meja rumah, sikap terpuji yang selalu kita lakukan adalah...',
        options: ['Berdoa mengucap syukur terlebih dahulu', 'Berebut lauk dengan adik', 'Berlari sambil mengunyah'],
        correctIndex: 0,
        rewardCoins: 20,
        rewardScore: 120,
        explanation: 'Berdoa sebelum makan adalah bentuk rasa syukur kepada Tuhan Yang Maha Esa.',
        hints: [
          'Ingat kebiasaan baik sebelum menyentuh makanan.',
          'Selalu mulai dengan berdoa mengucap syukur.',
        ],
      },
    };
  } else if (!challenge && npcId.startsWith('g1-mulok-')) {
    challenge = {
      npcId,
      locationLabel: 'Kampung Budaya Nusantara',
      requiredSubject: 'muatan-lokal',
      requiredTopicTitle: 'Rumah Adat & Bahasa Daerah (Muatan Lokal Kelas 1)',
      requiredChapterIds: [],
      visualContext: {
        title: 'Rumah Adat & Kuliner Daerah',
        emojis: ['🏡', '🍲', '🎋'],
        caption: 'Kenali budaya daerah Nusantara dengan bangga!',
      },
      challengeTrivia: {
        question: 'Saat bertamu ke rumah adat tetangga atau bertemu orang yang lebih tua di kampung budaya, kita harus...',
        options: ['Mengucapkan salam dengan ramah dan sopan', 'Masuk tanpa permisi', 'Berteriak di halaman rumah'],
        correctIndex: 0,
        rewardCoins: 20,
        rewardScore: 120,
        explanation: 'Mengucapkan salam dengan sopan adalah budaya luhur seluruh daerah di Nusantara.',
        hints: [
          'Ingat tata krama saat bertemu orang lain.',
          'Selalu ucapkan salam dengan ramah dan senyum.',
        ],
      },
    };
  }

  if (!challenge) {
    return { challenge: null, unlocked: true };
  }

  const learnedSet = new Set<string>([...studiedChapters, ...completedChapters]);

  // Subject prefix matching so studying any chapter of that subject OR any listed prerequisite chapter counts
  const subjectPrefixMap: Record<SubjectId, string> = {
    'bahasa-indonesia': 'g1-bi-',
    matematika: 'g1-mat-',
    pancasila: 'g1-pnc-',
    ipas: 'g1-ipas-',
    pjok: 'g1-pjok-',
    'seni-budaya': 'g1-sb-',
    'bahasa-inggris': 'g1-ing-',
    agama: 'g1-agm-',
    'muatan-lokal': 'g1-mulok-',
  };
  const subjPrefix = subjectPrefixMap[challenge.requiredSubject];
  const hasAnyForSubject = Array.from(learnedSet).some((id) =>
    id.startsWith(subjPrefix)
  );
  const hasExplicitReq = challenge.requiredChapterIds.some((id) =>
    learnedSet.has(id)
  );

  const unlocked = hasAnyForSubject || hasExplicitReq;

  return {
    challenge,
    unlocked,
    reason: unlocked
      ? undefined
      : `Kamu belum mempelajari materi "${challenge.requiredTopicTitle}" di kelas. Temui Ibu Dewi di Sekolah Nusantara dulu ya agar siap menjawab tantangan ini!`,
  };
}
