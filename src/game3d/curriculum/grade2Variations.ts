import { QuestionItem, SubjectChapter } from './types';
import {
  buildGrade2EvaluasiBabQuestions,
  buildGrade2SubmateriForChapter,
  getGrade2ChapterSemester,
} from './grade2Enricher';
import { LocalRegionId } from '../inventoryData';

// Fresh replay question variations & hands-on guided 3D activity checklists for Grade 2 chapters
const GRADE2_VARIATION_MAP: Record<string, QuestionItem[]> = {
  'g2-bi-1': [
    {
      id: 'g2-bi-1-var1',
      prompt: 'Saat temanmu tampak murung karena kalah lomba, kalimat empati yang sopan adalah...',
      options: ['"Jangan sedih ya, tadi kamu sudah berusaha hebat!"', '"Haha salahmu sendiri lambat!"', '"Tidak usah ikut lomba lagi."'],
      correctIndex: 0,
      penjelasan: 'Kalimat penghibur menunjukkan empati dan menjaga perasaan teman.',
      hints: ['Pilih kalimat yang menguatkan hati teman, bukan mengejeknya.', 'Kalimat penyemangat selalu diawali ucapan lembut.'],
      skillTag: 'Mengenal Perasaan & Empati',
    },
    {
      id: 'g2-bi-1-var2',
      prompt: 'Penggunaan tanda titik (.) yang tepat pada kalimat perasaan adalah...',
      options: ['Aku senang bermain bersama teman.', 'Aku senang bermain bersama teman?', 'aku senang bermain bersama teman'],
      correctIndex: 0,
      penjelasan: 'Kalimat berita diakhiri tanda titik dan diawali huruf kapital.',
      hints: ['Cek huruf awal kalimat dan tanda baca penutup di belakangnya.', 'Kalimat berita memakai tanda titik, bukan tanda tanya.'],
      skillTag: 'Kalimat Berita & Huruf Kapital',
    },
  ],
  'g2-bi-2': [
    {
      id: 'g2-bi-2-var1',
      prompt: 'Kalimat ajakan menjaga kesehatan mata saat membaca buku adalah...',
      options: ['Ayo membaca di tempat yang cukup terang!', 'Jangan pernah membuka buku!', 'Bacalah sambil tiduran di ruang gelap!'],
      correctIndex: 0,
      penjelasan: 'Membaca di ruangan terang dan duduk tegak menjaga kesehatan mata.',
      hints: ['Cari kalimat yang diawali kata ajakan "Ayo" dan berisi kebiasaan sehat.', 'Cahaya terang membuat mata tidak cepat lelah.'],
      skillTag: 'Menjaga Kesehatan Mata & Kalimat Ajakan',
    },
  ],
  'g2-bi-3': [
    {
      id: 'g2-bi-3-var1',
      prompt: 'Kata tanya yang tepat untuk menanyakan TEMPAT kejadian suatu cerita adalah...',
      options: ['Di mana', 'Kapan', 'Berapa'],
      correctIndex: 0,
      penjelasan: '"Di mana" menanyakan lokasi atau tempat berlangsungnya peristiwa.',
      hints: ['Ingat singkatan ADIKSIMBA: Apa, DI MANA, Kapan, Siapa, Mengapa, Bagaimana.', 'Lokasi sama artinya dengan tempat.'],
      skillTag: 'Kata Tanya ADIKSIMBA',
    },
  ],
  'g2-bi-4': [
    {
      id: 'g2-bi-4-var1',
      prompt: 'Pada kalimat "Adik menyiram bunga di taman", yang berkedudukan sebagai OBJEK adalah...',
      options: ['bunga', 'Adik', 'menyiram'],
      correctIndex: 0,
      penjelasan: 'Adik (Subjek), menyiram (Predikat), bunga (Objek yang disiram), di taman (Keterangan).',
      hints: ['Tanyakan: apa yang disiram oleh Adik?', 'Objek menerima pekerjaan dari predikat "menyiram".'],
      skillTag: 'Pola Kalimat S-P-O-K',
    },
  ],
  'g2-bi-5': [
    {
      id: 'g2-bi-5-var1',
      prompt: 'Kalimat dengan penggunaan tanda koma (,) yang benar saat merinci lebih dari dua benda adalah...',
      options: ['Ibu membeli wortel, jagung, dan tomat.', 'Ibu membeli, wortel jagung dan, tomat.', 'Ibu, membeli wortel jagung dan tomat.'],
      correctIndex: 0,
      penjelasan: 'Tanda koma memisahkan setiap item rincian sebelum kata "dan".',
      hints: ['Perhatikan letak tanda koma di antara nama-nama sayuran.', 'Ada koma sebelum kata "dan" pada perincian 3 benda.'],
      skillTag: 'Tanda Koma Perincian',
    },
  ],
  'g2-bi-6': [
    {
      id: 'g2-bi-6-var1',
      prompt: 'Perbedaan antara fakta dan opini yang paling tepat adalah...',
      options: ['Fakta benar-benar nyata terjadi, sedangkan opini berupa pendapat pribadi', 'Fakta selalu khayalan', 'Opini tidak bisa diucapkan'],
      correctIndex: 0,
      penjelasan: 'Fakta dapat dibuktikan kebenarannya secara nyata, sedangkan opini adalah pandangan pribadi.',
      hints: ['Contoh fakta: "Matahari terbit di timur". Contoh opini: "Es krim mangga paling enak".', 'Mana yang nyata terbukti vs pendapat pribadi?'],
      skillTag: 'Membedakan Fakta & Opini',
    },
  ],
  'g2-bi-7': [
    {
      id: 'g2-bi-7-var1',
      prompt: 'Kalimat yang menggunakan kata hubung "tetapi" untuk hal berlawanan adalah...',
      options: ['Bima ingin bermain layangan, tetapi hari ini turun hujan.', 'Bima mencuci piring, tetapi adik menyapu.', 'Sari suka apel tetapi suka jeruk.'],
      correctIndex: 0,
      penjelasan: 'Kata hubung "tetapi" menghubungkan dua kejadian yang bertolak belakang.',
      hints: ['Cari kalimat dengan dua keadaan berlawanan (ingin main vs hujan).', 'Biasanya ada koma sebelum kata "tetapi".'],
      skillTag: 'Kata Hubung Pertentangan',
    },
  ],
  'g2-bi-8': [
    {
      id: 'g2-bi-8-var1',
      prompt: 'Saat menulis ringkasan singkat sebuah teks bacaan, langkah yang tepat adalah...',
      options: ['Mengambil gagasan pokok tiap paragraf menjadi kalimat runtut', 'Menyalin halaman buku lain', 'Menghapus semua tokoh cerita'],
      correctIndex: 0,
      penjelasan: 'Ringkasan memuat inti bacaan secara singkat dan urut.',
      hints: ['Ringkasan mengambil ide utama agar isi bacaan tetap jelas.', 'Cari kata kunci "gagasan pokok".'],
      skillTag: 'Menulis Ringkasan Bacaan',
    },
  ],
  'g2-mat-1': [
    {
      id: 'g2-mat-1-var1',
      prompt: 'Bilangan yang berada tepat di antara 68 dan 70 adalah...',
      options: ['69', '67', '71'],
      correctIndex: 0,
      penjelasan: 'Urutan membilang maju setelah 68 adalah 69, lalu 70.',
      hints: ['Hitung maju satu langkah dari 68.', '68, ..., 70. Angka apakah yang hilang?'],
      skillTag: 'Bilangan Cacah s.d. 100',
    },
  ],
  'g2-mat-2': [
    {
      id: 'g2-mat-2-var1',
      prompt: 'Bilangan yang terdiri dari 8 puluhan dan 3 satuan adalah...',
      options: ['83', '38', '803'],
      correctIndex: 0,
      penjelasan: '8 puluhan = 80, ditambah 3 satuan = 83.',
      hints: ['Puluhan ditulis di kiri, satuan di kanan.', '80 + 3 = ...'],
      skillTag: 'Nilai Tempat Puluhan & Satuan',
    },
  ],
  'g2-mat-3': [
    {
      id: 'g2-mat-3-var1',
      prompt: 'Hasil penjumlahan 47 + 25 adalah...',
      options: ['72', '62', '82'],
      correctIndex: 0,
      penjelasan: 'Satuan: 7 + 5 = 12 (tulis 2, simpan 1 puluhan). Puluhan: 1 + 4 + 2 = 7. Jadi 72.',
      hints: ['Jumlahkan satuannya dahulu: 7 + 5 = 12.', 'Jangan lupa menambahkan 1 simpanan ke puluhan: 4 + 2 + 1.'],
      skillTag: 'Penjumlahan Bersusun Menyimpan',
    },
  ],
  'g2-mat-4': [
    {
      id: 'g2-mat-4-var1',
      prompt: 'Di gudang ada 64 karung jagung, lalu 28 karung dikirim ke pasar. Sisa karung adalah...',
      options: ['36 karung', '44 karung', '46 karung'],
      correctIndex: 0,
      penjelasan: '64 - 28: pinjam 1 puluhan menjadi 14 - 8 = 6, lalu 5 - 2 = 3. Sisa 36.',
      hints: ['Satuan 4 tidak cukup dikurangi 8, pinjam 1 puluhan dari 6.', '14 - 8 = 6, puluhan tinggal 5 - 2 = 3.'],
      skillTag: 'Pengurangan Bersusun Meminjam',
    },
  ],
  'g2-mat-5': [
    {
      id: 'g2-mat-5-var1',
      prompt: 'Bentuk penjumlahan berulang dari perkalian 4 x 6 adalah...',
      options: ['6 + 6 + 6 + 6', '4 + 4 + 4', '4 + 6'],
      correctIndex: 0,
      penjelasan: '4 x 6 artinya ada 4 kelompok yang masing-masing berisi 6.',
      hints: ['Angka depan (4) menunjukkan banyaknya penjumlahan.', 'Angka belakang (6) adalah bilangan yang dijumlahkan berulang.'],
      skillTag: 'Konsep Dasar Perkalian',
    },
  ],
  'g2-mat-6': [
    {
      id: 'g2-mat-6-var1',
      prompt: 'Ibu membagi 24 kue ke dalam 4 piring sama banyak. Setiap piring berisi...',
      options: ['6 kue', '5 kue', '8 kue'],
      correctIndex: 0,
      penjelasan: '24 : 4 = 6 karena 4 x 6 = 24.',
      hints: ['Cari bilangan yang jika dikali 4 hasilnya 24.', '4 x 5 = 20, coba 4 x 6!'],
      skillTag: 'Pembagian Adil',
    },
  ],
  'g2-mat-7': [
    {
      id: 'g2-mat-7-var1',
      prompt: 'Panjang pita 2 meter sama dengan berapa sentimeter (cm)?',
      options: ['200 cm', '20 cm', '2.000 cm'],
      correctIndex: 0,
      penjelasan: '1 meter = 100 cm, maka 2 meter = 2 x 100 = 200 cm.',
      hints: ['Ingat tangga panjang: 1 meter = 100 cm.', 'Kalikan 2 dengan 100!'],
      skillTag: 'Konversi Satuan Panjang Baku',
    },
  ],
  'g2-mat-8': [
    {
      id: 'g2-mat-8-var1',
      prompt: 'Bangun ruang kubus memiliki sisi datar berbentuk persegi sebanyak...',
      options: ['6 sisi', '4 sisi', '8 sisi'],
      correctIndex: 0,
      penjelasan: 'Kubus memiliki 6 sisi persegi yang sama luas, 12 rusuk, dan 8 titik sudut.',
      hints: ['Bayangkan dadu: atas, bawah, depan, belakang, kiri, kanan.', 'Hitung total sisi dadu!'],
      skillTag: 'Sifat Bangun Ruang 3D',
    },
  ],
  'g2-pp-1': [
    {
      id: 'g2-pp-1-var1',
      prompt: 'Lambang sila kedua Pancasila "Kemanusiaan yang Adil dan Beradab" adalah...',
      options: ['Rantai emas', 'Pohon beringin', 'Padi dan kapas'],
      correctIndex: 0,
      penjelasan: 'Rantai emas bermakna hubungan saling membantu antarsesama manusia.',
      hints: ['Sila ke-1 Bintang, sila ke-2 berbentuk mata sambung melingkar...', 'Rantai emas melambangkan ikatan persaudaraan!'],
      skillTag: 'Lambang Sila Pancasila',
    },
  ],
  'g2-pp-2': [
    {
      id: 'g2-pp-2-var1',
      prompt: 'Contoh kewajiban siswa di kelas setelah mendapatkan hak belajar dengan nyaman adalah...',
      options: ['Melaksanakan piket kelas sesuai jadwal', 'Mencoret papan tulis', 'Menyembunyikan kapur'],
      correctIndex: 0,
      penjelasan: 'Hak dan kewajiban dijalankan secara seimbang.',
      hints: ['Kewajiban adalah tugas yang harus dilakukan dengan tanggung jawab.', 'Menjaga kebersihan kelas tugas siapa?'],
      skillTag: 'Keseimbangan Hak & Kewajiban',
    },
  ],
  'g2-pp-3': [
    {
      id: 'g2-pp-3-var1',
      prompt: 'Tujuan utama warga kelas melakukan musyawarah pemilihan ketua kelas adalah...',
      options: ['Mencapai kesepakatan bersama yang adil', 'Mencari keributan', 'Memaksa teman mengikuti satu orang'],
      correctIndex: 0,
      penjelasan: 'Musyawarah mengutamakan suara dan kepentingan bersama secara damai.',
      hints: ['Musyawarah sesuai nilai sila ke-4 Pancasila.', 'Semua pihak bermufakat dengan damai!'],
      skillTag: 'Nilai Musyawarah Mufakat',
    },
  ],
  'g2-pjok-3': [
    {
      id: 'g2-pjok-3-var1',
      prompt: 'Saat berdiri dengan satu kaki meniru pesawat terbang, bagian pandangan mata sebaiknya menghadap ke...',
      options: ['Satu titik tetap di depan agar seimbang', 'Berputar cepat kanan-kiri', 'Menutup kedua mata rapat'],
      correctIndex: 0,
      penjelasan: 'Memusatkan pandangan ke depan menjaga pusat keseimbangan tubuh.',
      hints: ['Menutup mata justru membuat tubuh mudah oleng!', 'Lihat lurus ke satu titik tenang di depan.'],
      skillTag: 'Keseimbangan Statis',
    },
  ],
  'g2-sb-3': [
    {
      id: 'g2-sb-3-var1',
      prompt: 'Campuran warna merah dan biru menghasilkan warna sekunder...',
      options: ['Ungu', 'Hijau', 'Kuning'],
      correctIndex: 0,
      penjelasan: 'Merah + Biru = Ungu (violet).',
      hints: ['Hijau dari kuning + biru, oranye dari merah + kuning.', 'Warna anggur atau terong!'],
      skillTag: 'Pencampuran Warna Sekunder',
    },
  ],
  'g2-ing-3': [
    {
      id: 'g2-ing-3-var1',
      prompt: 'Kalimat bahasa Inggris untuk "Kucing tidur di bawah kursi" adalah...',
      options: ['The cat sleeps under the chair', 'The cat sleeps on the roof', 'The cat is in the cup'],
      correctIndex: 0,
      penjelasan: '"Under the chair" artinya di bawah kursi.',
      hints: ['Kata "di bawah" adalah "under".', 'Kursi dalam bahasa Inggris adalah "chair".'],
      skillTag: 'Prepositions in/on/under',
    },
  ],
  'g2-ml-1': [
    {
      id: 'g2-ml-1-var1',
      prompt: 'Ketika berpamitan kepada orang tua sebelum berangkat sekolah, sikap santun sesuai budaya Nusantara adalah...',
      options: ['Mencium tangan dengan ramah dan mengucap salam', 'Pergi diam-diam tanpa pamit', 'Menutup pintu keras-keras'],
      correctIndex: 0,
      penjelasan: 'Berpamitan sambil mencium tangan orang tua adalah adab luhur Nusantara.',
      hints: ['Pilih sikap penuh hormat kepada ayah dan ibu.', 'Mencium tangan dan mengucap salam adalah kebiasaan anak santun.'],
      skillTag: 'Tata Krama Keluarga Nusantara',
    },
  ],
};

const GRADE2_ACTIVITY_MAP: Record<string, string[]> = {
  'g2-bi-1': [
    'Masuk ke Rumah No. 15 atau Sekolah Desa Ceria No. 95 melalui pintu depan.',
    'Buka Lab Bahasa Kelas 2 dan pilih kartu ungkapan empati & perasaan.',
    'Susun 2 kalimat berita sederhana lengkap dengan huruf kapital dan titik.',
  ],
  'g2-bi-2': [
    'Duduk di bangku Sekolah Desa Ceria dan praktikkan pose Baca Buku.',
    'Temukan stasiun Kesehatan Mata & Kebiasaan Membaca di Perpustakaan/Balai Desa.',
    'Selesaikan minimal 1 latihan kalimat ajakan hidup sehat di Lab Bahasa.',
  ],
  'g2-bi-3': [
    'Kunjungi Perpustakaan & Balai Desa di sebelah Sekolah Desa Ceria.',
    'Latih kata tanya ADIKSIMBA (Apa, Di mana, Kapan, Siapa, Mengapa, Bagaimana).',
    'Susun kalimat tanya lengkap dengan tanda tanya (?) di Lab Bahasa.',
  ],
  'g2-bi-4': [
    'Susun kartu Subjek - Predikat - Objek - Keterangan (S-P-O-K) di Lab Bahasa.',
    'Duduk di kursi belajar dan praktikkan pose Menulis di Meja.',
    'Diskusikan cerita keluarga harmonis bersama Ibu Dewi atau Guru Sekolah.',
  ],
  'g2-bi-5': [
    'Kunjungi Pasar Penjumlahan untuk mengamati daftar belanja sayuran.',
    'Buka Lab Bahasa untuk menempatkan tanda koma (,) sebelum kata "dan".',
    'Tulis daftar 3 sayuran desa dengan ejaan baku yang benar.',
  ],
  'g2-bi-6': [
    'Temui Kepala Desa atau Pustakawan untuk membaca berita Desa Ceria.',
    'Kelompokkan kartu kalimat mana yang termasuk FAKTA dan mana yang OPINI.',
    'Presentasikan kesimpulanmu dengan mengangkat tangan di kelas.',
  ],
  'g2-bi-7': [
    'Jelajahi papan kata hubung di Balai Musyawarah & Perpustakaan.',
    'Rangkai dua klausa menggunakan kata hubung "tetapi" dan "atau".',
    'Jawab pertanyaan guru mengenai kebersihan lingkungan sungai desa.',
  ],
  'g2-bi-8': [
    'Baca teks ringkas tentang Keragaman Budaya Nusantara di Balai Desa.',
    'Susun gagasan pokok menjadi ringkasan paragraf di Lab Bahasa Kelas 2.',
    'Masuk ke Sekolah/Balai Desa dan ikuti evaluasi akhir Bahasa Indonesia.',
  ],
  'g2-mat-1': [
    'Jelajahi Desa Bilangan dan cek nomor pada Rumah No. 15, 42, 68, dan Sekolah No. 95.',
    'Bandingkan bilangan dua angka di Lab Matematika Kelas 2.',
  ],
  'g2-mat-2': [
    'Tanam & panen sayuran di Kebun Nilai Tempat (Wortel, Jagung, Kubis, Tomat).',
    'Cek Meja Nilai Tempat untuk mengelompokkan hasil panen menjadi puluhan dan satuan.',
  ],
  'g2-mat-3': [
    'Kunjungi Pasar Penjumlahan dan jual panen atau beli pakan & kue di modal Pasar.',
    'Hitung penjumlahan bersusun menyimpan menggunakan blok puluhan di Lab Matematika.',
  ],
  'g2-mat-4': [
    'Masuk/cek Gudang Pengurangan dan kelola stok hasil panen desa.',
    'Praktikkan pengurangan meminjam dengan alat bantu kubus puluhan-satuan.',
  ],
  'g2-mat-5': [
    'Ambil tumpukan rumput gratis lalu beri makan Sapi, Kambing, dan Ayam di Peternakan.',
    'Hitung jumlah kelompok dikali isi per kandang sebagai konsep perkalian.',
  ],
  'g2-mat-6': [
    'Kunjungi Dapur Pembagian dan bagikan kue desa secara adil ke setiap meja.',
    'Latih pembagian sebagai pengurangan berulang di Lab Matematika.',
  ],
  'g2-mat-7': [
    'Ukur panjang Kayu (cm), berat Beras (kg), dan panjang Bambu (m) di Bengkel Pengukuran.',
    'Konversikan meter ke sentimeter di Lab Pengukuran.',
  ],
  'g2-mat-8': [
    'Inspeksi Kubus, Balok, dan Limas Segiempat di Taman Geometri Utara.',
    'Hitung jumlah sisi, rusuk, dan titik sudut tiap bangun ruang di Lab Geometri.',
  ],
  'g2-pp-1': [
    'Masuk ke Sekolah Desa Ceria dan amati perisai Garuda Pancasila.',
    'Pasangkan ke-5 sila dan simbol Pancasila di Lab Pancasila Kelas 2.',
  ],
  'g2-pp-2': [
    'Buka Lab Pancasila & Pilah Hak vs Kewajiban di rumah dan sekolah.',
    'Praktikkan antre tertib dan duduk sopan di bangku sekolah atau masjid/gereja.',
  ],
  'g2-pp-3': [
    'Duduk bersama di Balai Musyawarah Desa Ceria.',
    'Simulasikan pemungutan suara / mufakat pemilihan kegiatan gotong royong.',
  ],
  'g2-pp-4': [
    'Terapkan sikap jujur & tertib aturan desa saat bertransaksi di Pasar Desa.',
  ],
  'g2-pp-5': [
    'Kunjungi Rumah Ibadah terisolasi sesuai agamamu & Sanggar Budaya Desa.',
    'Hargai perbedaan teman di kelas dengan tepuk tangan penyemangat.',
  ],
  'g2-pp-6': [
    'Bantu kegiatan gotong royong membersihkan lingkungan Desa Ceria.',
    'Selesaikan evaluasi akhir Pendidikan Pancasila Kelas 2.',
  ],
  'g2-pjok-1': [
    'Kunjungi Lapangan Olahraga PJOK di timur laut Desa Ceria.',
    'Latih gerak mengayun lengan non-lokomotor & lempar tangkap bola di Lab PJOK.',
  ],
  'g2-pjok-2': [
    'Lakukan gerak sikap kapal terbang & senam lantai di atas matras 3D.',
    'Jaga kebersihan area bermain dari genangan dan sampah.',
  ],
  'g2-pjok-3': [
    'Jalani latihan langkah berirama dan meniti papan keseimbangan 3D.',
    'Gunakan tombol pose atletik saat melakukan peregangan pagi.',
  ],
  'g2-pjok-4': [
    'Mainkan rintangan lari zig-zag dan lompat engklek di Lapangan Desa.',
  ],
  'g2-pjok-5': [
    'Susun menu Isi Piringku Bergizi Seimbang di Lab Kesehatan PJOK Kelas 2.',
  ],
  'g2-sb-1': [
    'Kunjungi Sanggar Seni & Budaya Desa Ceria di utara.',
    'Buat kolase bahan alam & mainkan alat musik ritmis di Lab Seni Kelas 2.',
  ],
  'g2-sb-2': [
    'Ikuti irama tari keseharian Nusantara bersama teman di Sanggar Seni.',
  ],
  'g2-sb-3': [
    'Campur warna primer menjadi oranye, hijau, dan ungu di Studio Lukis Kelas 2.',
    'Pajang lukisan imajinatifmu langsung ke kanvas pameran 3D!',
  ],
  'g2-sb-4': [
    'Injak atau tekan bilah musik Do-Re-Mi di Sanggar Seni untuk memainkan melodi.',
  ],
  'g2-sb-5': [
    'Bedakan karya 2 dimensi dan 3 dimensi di Pameran Karya Desa Ceria.',
  ],
  'g2-ing-1': [
    'Dengarkan pengucapan "Cow, Goat, Chicken, Apple, Carrot" langsung di Dunia 3D.',
  ],
  'g2-ing-2': [
    'Hafalkan anggota keluarga & angka 11–20 lewat Kartu Suara Bahasa Inggris.',
  ],
  'g2-ing-3': [
    'Masuk ke Rumah No. 15 dan praktikkan posisi benda in / on / under.',
  ],
  'g2-ing-4': [
    'Susun jadwal hari Monday–Sunday dan rutinitas pagimu di Lab Bahasa Inggris.',
  ],
  'g2-ml-1': [
    'Pilih daerah asalmu di switcher Muatan Lokal dan dengarkan sapaan santun daerah.',
  ],
  'g2-ml-2': [
    'Amati miniatur Rumah Adat 3D dan motif batik di Sanggar Adat Nusantara.',
  ],
  'g2-ml-3': [
    'Mainkan instrumen bambu / gamelan pentatonis dan tembang dolanan di Sanggar.',
  ],
  'g2-ml-4': [
    'Kenali kuliner khas daerah dan pesan moral cerita rakyat Nusantara.',
  ],
};

export function enrichGrade2Chapter(
  ch: SubjectChapter,
  localRegion: LocalRegionId = 'jawa'
): SubjectChapter {
  if (ch.grade !== 2) return ch;
  const vars = GRADE2_VARIATION_MAP[ch.id];
  const acts = GRADE2_ACTIVITY_MAP[ch.id];
  const baseActs = ch.aktivitas && ch.aktivitas.length > 0 ? ch.aktivitas : acts;
  const enrichedBase: SubjectChapter = {
    ...ch,
    semester: getGrade2ChapterSemester(ch),
    ...(baseActs ? { aktivitas: baseActs } : {}),
    ...(vars && vars.length > 0 ? { variationQuestions: vars } : {}),
  };
  const submateri =
    ch.submateri && ch.submateri.length > 0
      ? ch.submateri
      : buildGrade2SubmateriForChapter(enrichedBase, localRegion);
  const evaluasiBabQuestions =
    ch.evaluasiBabQuestions && ch.evaluasiBabQuestions.length > 0
      ? ch.evaluasiBabQuestions
      : buildGrade2EvaluasiBabQuestions(enrichedBase, submateri, localRegion);

  return {
    ...enrichedBase,
    submateri,
    evaluasiBabQuestions,
  };
}
