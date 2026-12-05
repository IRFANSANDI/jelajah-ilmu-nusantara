import { SubjectChapter } from './curriculum/types';
import { WorldTheme3D } from './curriculumData';
import { LocalRegionId, ReligionId, SubjectId } from './inventoryData';
import { getRoadCenterZ } from './terrain';
import { NpcDefinition, NpcRoleStyle } from './worldData';
import { Grade1RegionId } from './grade1SubjectWorlds';

export type Grade2LabKind =
  | 'g2-indo-spok'
  | 'g2-math-ops'
  | 'g2-math-geometry'
  | 'g2-ipas-lab'
  | 'g2-pancasila-musyawarah'
  | 'g2-pjok-senam'
  | 'g2-seni-kolase'
  | 'g2-english-cards'
  | 'g2-agama-practice'
  | 'g2-mulok-culture'
  | 'g2-combined-exam';

export interface Grade2OpenWorldRegionMeta {
  id: string;
  name: string;
  subtitle: string;
  accentHex: string;
  spawnX: number;
  spawnZ: number;
  yaw: number;
  radius: number;
  relatedSubjects: SubjectId[];
}

export const GRADE2_OPEN_WORLD_REGIONS: Grade2OpenWorldRegionMeta[] = [
  {
    id: 'desa-bilangan',
    name: 'Desa Bilangan & Sekolah',
    subtitle: 'Rumah 1–100, Sekolah No. 95 & Balai Desa',
    accentHex: '#059669',
    spawnX: -114.0,
    spawnZ: getRoadCenterZ(-114.0, 2),
    yaw: Math.PI * 0.5,
    radius: 18,
    relatedSubjects: ['matematika', 'bahasa-indonesia', 'pancasila'],
  },
  {
    id: 'kebun-nilai-tempat',
    name: 'Kebun Nilai Tempat',
    subtitle: 'Tanam Panen & Puluhan–Satuan',
    accentHex: '#16A34A',
    spawnX: -82.0,
    spawnZ: getRoadCenterZ(-82.0, 2),
    yaw: Math.PI * 0.5,
    radius: 16,
    relatedSubjects: ['matematika', 'pjok'],
  },
  {
    id: 'pasar-penjumlahan',
    name: 'Pasar Desa Penjumlahan',
    subtitle: 'Jual Panen & Tambah Susun',
    accentHex: '#EA580C',
    spawnX: -50.0,
    spawnZ: getRoadCenterZ(-50.0, 2),
    yaw: Math.PI * 0.5,
    radius: 15,
    relatedSubjects: ['matematika', 'bahasa-indonesia', 'pancasila'],
  },
  {
    id: 'taman-sains-ipas',
    name: 'Taman Sains & Alam IPAS',
    subtitle: 'Pancaindra, Tumbuhan, Hewan, Cuaca & Pilah Sampah',
    accentHex: '#10B981',
    spawnX: -30.0,
    spawnZ: getRoadCenterZ(-30.0, 2),
    yaw: Math.PI,
    radius: 15,
    relatedSubjects: ['ipas', 'matematika'],
  },
  {
    id: 'gudang-pengurangan',
    name: 'Gudang & Peternakan Desa',
    subtitle: 'Pengurangan Stok & Perkalian Ternak',
    accentHex: '#B45309',
    spawnX: -4.0,
    spawnZ: getRoadCenterZ(-4.0, 2),
    yaw: Math.PI * 0.5,
    radius: 16,
    relatedSubjects: ['matematika', 'bahasa-inggris'],
  },
  {
    id: 'dapur-bengkel-desa',
    name: 'Dapur & Bengkel Ukur',
    subtitle: 'Pembagian Adil & Satuan Baku (m/cm/kg)',
    accentHex: '#0284C7',
    spawnX: 68.0,
    spawnZ: getRoadCenterZ(68.0, 2),
    yaw: Math.PI * 0.5,
    radius: 16,
    relatedSubjects: ['matematika', 'pjok'],
  },
  {
    id: 'taman-geometri-sanggar',
    name: 'Taman Geometri & Sanggar Adat',
    subtitle: 'Bangun Ruang 3D, Kolase & Rumah Adat',
    accentHex: '#7C3AED',
    spawnX: 116.0,
    spawnZ: getRoadCenterZ(116.0, 2),
    yaw: Math.PI * 0.5,
    radius: 18,
    relatedSubjects: ['matematika', 'seni-budaya', 'muatan-lokal'],
  },
  {
    id: 'rumah-ibadah-lapangan',
    name: 'Rumah Ibadah & Lapangan PJOK',
    subtitle: 'Ibadah Terisolasi, Senam & Kelincahan',
    accentHex: '#0D9488',
    spawnX: 92.0,
    spawnZ: getRoadCenterZ(92.0, 2),
    yaw: Math.PI * 0.5,
    radius: 16,
    relatedSubjects: ['agama', 'pjok', 'pancasila'],
  },
];

export function findGrade2RegionAt(x: number, z: number): Grade2OpenWorldRegionMeta {
  let closest = GRADE2_OPEN_WORLD_REGIONS[0];
  let bestDist = Infinity;
  for (const reg of GRADE2_OPEN_WORLD_REGIONS) {
    const d = Math.hypot(x - reg.spawnX, z - reg.spawnZ);
    if (d < reg.radius && d < bestDist) {
      bestDist = d;
      closest = reg;
    }
  }
  if (bestDist === Infinity) {
    for (const reg of GRADE2_OPEN_WORLD_REGIONS) {
      const d = Math.hypot(x - reg.spawnX, z - reg.spawnZ);
      if (d < bestDist) {
        bestDist = d;
        closest = reg;
      }
    }
  }
  return closest;
}

export function mapRegionToGrade2Spawn(regionId?: string | null): Grade2OpenWorldRegionMeta | null {
  if (!regionId) return null;
  const direct = GRADE2_OPEN_WORLD_REGIONS.find((r) => r.id === regionId);
  if (direct) return direct;
  switch (regionId) {
    case 'desa-ceria':
      return GRADE2_OPEN_WORLD_REGIONS[0];
    case 'kebun-ajaib':
    case 'kebun-pengetahuan':
      return GRADE2_OPEN_WORLD_REGIONS[1];
    case 'pasar-sahabat':
      return GRADE2_OPEN_WORLD_REGIONS[2];
    case 'sekolah-petualang':
    case 'kota-sekolah':
      return GRADE2_OPEN_WORLD_REGIONS[0];
    case 'hutan-misteri':
      return GRADE2_OPEN_WORLD_REGIONS[3];
    case 'laboratorium-ilmuwan':
      return GRADE2_OPEN_WORLD_REGIONS[4];
    case 'kerajaan-ilmu':
    case 'pantai-dan-laut':
      return GRADE2_OPEN_WORLD_REGIONS[5];
    default:
      return null;
  }
}

export interface Grade2SubjectFlowMeta {
  subjectId: SubjectId;
  worldTitle: string;
  subtitle: string;
  mentorName: string;
  mentorRole: string;
  mentorStyle: NpcRoleStyle;
  skyHex: number;
  fogHex: number;
  accentHex: string;
  labKind: Grade2LabKind;
  labButtonLabel: string;
  introStory: string;
  spawnX: number;
  spawnZ: number;
  spawnYaw: number;
}

export interface Grade2ChapterActivityMeta {
  headline: string;
  labKind: Grade2LabKind;
  labButtonLabel: string;
  checklist: string[];
}

export function getGrade2SubjectFlowMeta(
  subjectId: SubjectId,
  religion: ReligionId = 'islam',
  localRegion: LocalRegionId = 'jawa'
): Grade2SubjectFlowMeta {
  switch (subjectId) {
    case 'bahasa-indonesia':
      return {
        subjectId,
        worldTitle: 'Balai Bahasa & Sekolah Desa Ceria',
        subtitle: 'S-P-O-K · Kata Tanya ADIKSIMBA · Tanda Koma & Fakta/Opini',
        mentorName: 'Ibu Ratna',
        mentorRole: 'Pustakawan Bahasa Kelas 2',
        mentorStyle: 'librarian',
        skyHex: 0xbae6fd,
        fogHex: 0xe0f2fe,
        accentHex: '#0284C7',
        labKind: 'g2-indo-spok',
        labButtonLabel: 'Buka Lab Bahasa Kelas 2',
        introStory: 'Jelajahi Balai Musyawarah & Perpustakaan Desa serta Sekolah No. 95 untuk merangkai kalimat S-P-O-K, kata tanya ADIKSIMBA, dan membedakan fakta-opini!',
        spawnX: -45.0,
        spawnZ: getRoadCenterZ(-45.0, 2) + 4.5,
        spawnYaw: 0,
      };
    case 'matematika':
      return {
        subjectId,
        worldTitle: 'Petualangan Desa Ceria · Matematika 8 Lokasi',
        subtitle: 'Bilangan s.d. 100 · Panen, Gudang, Ternak, Dapur, Bengkel & Geometri',
        mentorName: 'Pak Danu',
        mentorRole: 'Kepala Desa Matematika',
        mentorStyle: 'merchant',
        skyHex: 0xa7f3d0,
        fogHex: 0xd1fae5,
        accentHex: '#059669',
        labKind: 'g2-math-ops',
        labButtonLabel: 'Buka Lab Matematika Kelas 2',
        introStory: 'Jelajahi ke-8 lokasi Desa Ceria: cek nomor rumah, tanam & panen puluhan, jual di pasar, kelola gudang, beri makan ternak, bagi kue, ukur benda, dan amati bangun ruang!',
        spawnX: -114.0,
        spawnZ: getRoadCenterZ(-114.0, 2),
        spawnYaw: Math.PI * 0.5,
      };
    case 'ipas':
      return {
        subjectId: 'ipas',
        worldTitle: 'Taman Sains & Alam Desa Ceria (IPAS)',
        subtitle: 'Pancaindra & Sehat · Hewan & Tumbuhan · Cuaca, Benda & Pilah Sampah',
        mentorName: 'Ibu Sari',
        mentorRole: 'Guru Sains & Alam Kelas 2',
        mentorStyle: 'scientist',
        skyHex: 0xa7f3d0,
        fogHex: 0xd1fae5,
        accentHex: '#10B981',
        labKind: 'g2-ipas-lab',
        labButtonLabel: 'Buka Lab Sains & Alam Kelas 2',
        introStory: 'Jelajahi Taman Sains & Alam Desa Ceria bersama Ibu Sari! Amati tumbuhan, hewan ternak, stasiun cuaca, sifat benda, dan belajar memilah sampah organik-anorganik.',
        spawnX: -30.0,
        spawnZ: getRoadCenterZ(-30.0, 2) - 2.2,
        spawnYaw: Math.PI,
      };
    case 'pancasila':
      return {
        subjectId,
        worldTitle: 'Balai Musyawarah & Pancasila Desa Ceria',
        subtitle: '5 Simbol Garuda · Hak & Kewajiban · Musyawarah & Gotong Royong',
        mentorName: 'Pak Lurah Arman',
        mentorRole: 'Pembina Musyawarah Desa',
        mentorStyle: 'royal',
        skyHex: 0xfecdd3,
        fogHex: 0xffe4e6,
        accentHex: '#DC2626',
        labKind: 'g2-pancasila-musyawarah',
        labButtonLabel: 'Buka Lab Pancasila & Musyawarah',
        introStory: 'Masuk ke Balai Musyawarah dan Sekolah Desa Ceria untuk berlatih hak & kewajiban, musyawarah mufakat, serta semangat gotong royong warga desa!',
        spawnX: -42.0,
        spawnZ: getRoadCenterZ(-42.0, 2) + 4.5,
        spawnYaw: 0,
      };
    case 'pjok':
      return {
        subjectId,
        worldTitle: 'Lapangan Olahraga & Kesehatan Desa Ceria',
        subtitle: 'Non-Lokomotor, Manipulatif, Senam Lantai, Engklek & Gizi Seimbang',
        mentorName: 'Pelatih Bagus',
        mentorRole: 'Pelatih Olahraga Kelas 2',
        mentorStyle: 'coach',
        skyHex: 0xfed7aa,
        fogHex: 0xffedd5,
        accentHex: '#EA580C',
        labKind: 'g2-pjok-senam',
        labButtonLabel: 'Buka Coach Senam & Gizi',
        introStory: 'Lintasi jembatan menuju Lapangan Olahraga PJOK di timur laut desa! Lompati rintangan, titi balok keseimbangan, dan susun Isi Piringku bergizi!',
        spawnX: 92.0,
        spawnZ: getRoadCenterZ(92.0, 2) + 4.5,
        spawnYaw: 0,
      };
    case 'seni-budaya':
      return {
        subjectId,
        worldTitle: 'Sanggar Seni & Panggung Harmoni Desa Ceria',
        subtitle: 'Kolase Bahan Alam · Tari Keseharian · Warna Sekunder · Alat Musik Melodis',
        mentorName: 'Kak Laras',
        mentorRole: 'Seniman Sanggar Desa',
        mentorStyle: 'artist',
        skyHex: 0xe9d5ff,
        fogHex: 0xf3e8ff,
        accentHex: '#9333EA',
        labKind: 'g2-seni-kolase',
        labButtonLabel: 'Buka Studio Seni & Musik Kelas 2',
        introStory: 'Berkarya kolase daun & biji, campur cat primer menjadi warna sekunder, mainkan nada Do-Re-Mi di bilah angklung, dan pajang lukisan di pameran Sanggar!',
        spawnX: 116.0,
        spawnZ: getRoadCenterZ(116.0, 2) + 4.5,
        spawnYaw: 0,
      };
    case 'bahasa-inggris':
      return {
        subjectId,
        worldTitle: 'Sudut Bahasa Inggris · English Village Grade 2',
        subtitle: 'Animals, Fruits, Family, Numbers 11–20, Rooms & Days of Week',
        mentorName: 'Miss Clara',
        mentorRole: 'English Teacher Grade 2',
        mentorStyle: 'english',
        skyHex: 0xc7d2fe,
        fogHex: 0xe0e7ff,
        accentHex: '#4F46E5',
        labKind: 'g2-english-cards',
        labButtonLabel: 'Buka Kartu Suara English',
        introStory: 'Kelilingi peternakan dan masuk ke Rumah Warga No. 15 untuk menyebut hewan, anggota keluarga, ruangan rumah (in/on/under), dan nama hari berbahasa Inggris!',
        spawnX: -55.0,
        spawnZ: getRoadCenterZ(-55.0, 2) + 4.5,
        spawnYaw: 0,
      };
    case 'agama': {
      const mentorByRel: Record<ReligionId, { name: string; role: string; style: NpcRoleStyle }> = {
        islam: { name: 'Ustadz Farhan', role: 'Guru PAI Kelas 2', style: 'agama-islam' },
        kristen: { name: 'Kak Yohanes', role: 'Guru Agama Kristen Kelas 2', style: 'agama-kristen' },
        katolik: { name: 'Suster Clara', role: 'Guru Agama Katolik Kelas 2', style: 'agama-katolik' },
        hindu: { name: 'Pinandita Made', role: 'Guru Agama Hindu Kelas 2', style: 'agama-hindu' },
        buddha: { name: 'Upasaka Bodhi', role: 'Guru Agama Buddha Kelas 2', style: 'agama-buddha' },
        khonghucu: { name: 'Ws. Budi', role: 'Guru Agama Khonghucu Kelas 2', style: 'agama-khonghucu' },
      };
      const mr = mentorByRel[religion] ?? mentorByRel.islam;
      return {
        subjectId,
        worldTitle: 'Rumah Ibadah & Budi Pekerti Kelas 2',
        subtitle: 'Doa Harian, Kasih Sayang & Akhlak Terpuji (Terisolasi)',
        mentorName: mr.name,
        mentorRole: mr.role,
        mentorStyle: mr.style,
        skyHex: 0x99f6e4,
        fogHex: 0xccfbf1,
        accentHex: '#0D9488',
        labKind: 'g2-agama-practice',
        labButtonLabel: 'Buka Praktik Doa & Akhlak',
        introStory: 'Masuki Rumah Ibadah sesuai agamamu di dataran utara desa, duduklah khidmat untuk berdoa, dan pelajari teladan akhlak Kelas 2.',
        spawnX: 3.0,
        spawnZ: getRoadCenterZ(3.0, 2) + 4.5,
        spawnYaw: 0,
      };
    }
    case 'muatan-lokal':
    default: {
      const regNames: Record<LocalRegionId, string> = {
        jawa: 'Pendopo Joglo Jawa',
        sunda: 'Saung Angklung Sunda',
        bali: 'Bale Seni Bali',
        minang: 'Rumah Gadang Minang',
        toraja: 'Tongkonan Toraja',
        papua: 'Honai Cenderawasih Papua',
      };
      return {
        subjectId: 'muatan-lokal',
        worldTitle: `Sanggar Budaya · ${regNames[localRegion]}`,
        subtitle: 'Unggah-Ungguh Daerah · Rumah Adat · Tembang Dolanan & Kuliner',
        mentorName: 'Mbah Raras',
        mentorRole: 'Sesepuh Budaya Daerah',
        mentorStyle: 'artist',
        skyHex: 0xfde68a,
        fogHex: 0xfef3c7,
        accentHex: '#B45309',
        labKind: 'g2-mulok-culture',
        labButtonLabel: 'Buka Peta Budaya & Bahasa Daerah',
        introStory: 'Kenali sapaan santun bahasa daerah, arsitektur rumah adat, permainan congklak, serta kuliner tradisional Nusantara!',
        spawnX: 121.0,
        spawnZ: getRoadCenterZ(121.0, 2) + 4.5,
        spawnYaw: 0,
      };
    }
  }
}

export function getGrade2ChapterActivityMeta(
  chapter: SubjectChapter,
  religion: ReligionId = 'islam',
  localRegion: LocalRegionId = 'jawa'
): Grade2ChapterActivityMeta {
  const flow = getGrade2SubjectFlowMeta(chapter.subjectId, religion, localRegion);
  const labKind: Grade2LabKind =
    chapter.id === 'g2-mat-8' ? 'g2-math-geometry' : flow.labKind;
  const labButtonLabel =
    chapter.id === 'g2-mat-8' ? 'Buka Lab Bangun Ruang 3D' : flow.labButtonLabel;
  return {
    headline: `${chapter.title} · ${flow.worldTitle}`,
    labKind,
    labButtonLabel,
    checklist:
      chapter.aktivitas && chapter.aktivitas.length > 0
        ? chapter.aktivitas
        : [
            `Temui ${flow.mentorName} atau buka ${labButtonLabel}.`,
            'Jelajahi bangunan 3D & duduk di bangku kelas/sanggar.',
            'Selesaikan tantangan 3D sebelum menjawab evaluasi bab.',
          ],
  };
}

export function getGrade2WorldTheme(
  baseTheme: WorldTheme3D,
  subjectId: SubjectId,
  religion: ReligionId = 'islam',
  localRegion: LocalRegionId = 'jawa'
): WorldTheme3D {
  const flow = getGrade2SubjectFlowMeta(subjectId, religion, localRegion);
  const mentorNpc: NpcDefinition | undefined = baseTheme.npcs[0]
    ? {
        ...baseTheme.npcs[0],
        name: flow.mentorName,
        role: flow.mentorRole,
        roleStyle: flow.mentorStyle,
      }
    : undefined;

  return {
    ...baseTheme,
    worldName: flow.worldTitle,
    tagline: flow.subtitle,
    description: flow.introStory,
    worldIntroStory: flow.introStory,
    badgeColor: flow.accentHex,
    skyHex: flow.skyHex,
    fogHex: flow.fogHex,
    npcs: mentorNpc ? [mentorNpc, ...baseTheme.npcs.slice(1)] : baseTheme.npcs,
  };
}
