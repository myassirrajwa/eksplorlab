// Data atom & molekul untuk Lab Kimia (koordinat 2D sederhana untuk digambar).
export type El = 'H' | 'C' | 'N' | 'O';
export const ATOMS: Record<El, { name: string; Ar: number; valence: number; color: string; text: string; r: number }> = {
  H: { name: 'Hidrogen', Ar: 1, valence: 1, color: '#f8fafc', text: '#0f172a', r: 15 },
  C: { name: 'Karbon', Ar: 12, valence: 4, color: '#334155', text: '#ffffff', r: 22 },
  N: { name: 'Nitrogen', Ar: 14, valence: 3, color: '#2563eb', text: '#ffffff', r: 21 },
  O: { name: 'Oksigen', Ar: 16, valence: 2, color: '#dc2626', text: '#ffffff', r: 21 },
};
export const ELS: El[] = ['H', 'C', 'N', 'O'];

export interface Molecule {
  id: string; formula: string; name: string; count: Partial<Record<El, number>>;
  atoms: { el: El; x: number; y: number }[]; bonds: [number, number, number][]; info: string;
}

export const MOLECULES: Molecule[] = [
  { id: 'H2', formula: 'H₂', name: 'Gas hidrogen', count: { H: 2 }, atoms: [{ el: 'H', x: -32, y: 0 }, { el: 'H', x: 32, y: 0 }], bonds: [[0, 1, 1]], info: 'Gas paling ringan. Dipakai sebagai bahan bakar roket dan sel bahan bakar.' },
  { id: 'O2', formula: 'O₂', name: 'Gas oksigen', count: { O: 2 }, atoms: [{ el: 'O', x: -38, y: 0 }, { el: 'O', x: 38, y: 0 }], bonds: [[0, 1, 2]], info: 'Dihirup makhluk hidup untuk respirasi. Dua atom O berbagi dua pasang elektron (ikatan rangkap dua).' },
  { id: 'N2', formula: 'N₂', name: 'Gas nitrogen', count: { N: 2 }, atoms: [{ el: 'N', x: -38, y: 0 }, { el: 'N', x: 38, y: 0 }], bonds: [[0, 1, 3]], info: 'Menyusun sekitar 78% udara. Ikatan rangkap tiganya sangat kuat sehingga N₂ sulit bereaksi.' },
  { id: 'H2O', formula: 'H₂O', name: 'Air', count: { H: 2, O: 1 }, atoms: [{ el: 'O', x: 0, y: -12 }, { el: 'H', x: -58, y: 34 }, { el: 'H', x: 58, y: 34 }], bonds: [[0, 1, 1], [0, 2, 1]], info: 'Bentuknya bengkok (sudut ±104,5°), membuat air bersifat polar dan bisa melarutkan banyak zat.' },
  { id: 'H2O2', formula: 'H₂O₂', name: 'Hidrogen peroksida', count: { H: 2, O: 2 }, atoms: [{ el: 'H', x: -100, y: 34 }, { el: 'O', x: -38, y: 0 }, { el: 'O', x: 38, y: 0 }, { el: 'H', x: 100, y: -34 }], bonds: [[0, 1, 1], [1, 2, 1], [2, 3, 1]], info: 'Dipakai sebagai antiseptik dan pemutih. Mudah terurai menjadi air dan oksigen.' },
  { id: 'CO2', formula: 'CO₂', name: 'Karbon dioksida', count: { C: 1, O: 2 }, atoms: [{ el: 'O', x: -80, y: 0 }, { el: 'C', x: 0, y: 0 }, { el: 'O', x: 80, y: 0 }], bonds: [[0, 1, 2], [1, 2, 2]], info: 'Dihasilkan saat bernapas dan pembakaran, lalu dipakai tumbuhan untuk fotosintesis.' },
  { id: 'CO', formula: 'CO', name: 'Karbon monoksida', count: { C: 1, O: 1 }, atoms: [{ el: 'C', x: -38, y: 0 }, { el: 'O', x: 38, y: 0 }], bonds: [[0, 1, 3]], info: 'Gas beracun tak berbau dari pembakaran tidak sempurna, misalnya knalpot kendaraan. Pengecualian menarik: karbon di sini hanya membentuk 3 ikatan, salah satunya ikatan kovalen koordinasi dari oksigen.' },
  { id: 'CH4', formula: 'CH₄', name: 'Metana', count: { C: 1, H: 4 }, atoms: [{ el: 'C', x: 0, y: 0 }, { el: 'H', x: 0, y: -66 }, { el: 'H', x: 66, y: 0 }, { el: 'H', x: 0, y: 66 }, { el: 'H', x: -66, y: 0 }], bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]], info: 'Komponen utama gas alam dan biogas. Bentuk aslinya tetrahedral (3D), digambar datar di sini.' },
  { id: 'NH3', formula: 'NH₃', name: 'Amonia', count: { N: 1, H: 3 }, atoms: [{ el: 'N', x: 0, y: -14 }, { el: 'H', x: -60, y: 28 }, { el: 'H', x: 60, y: 28 }, { el: 'H', x: 0, y: 56 }], bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1]], info: 'Berbau menyengat. Bahan utama pupuk urea dan pembersih rumah tangga.' },
  { id: 'HCN', formula: 'HCN', name: 'Hidrogen sianida', count: { H: 1, C: 1, N: 1 }, atoms: [{ el: 'H', x: -96, y: 0 }, { el: 'C', x: -22, y: 0 }, { el: 'N', x: 56, y: 0 }], bonds: [[0, 1, 1], [1, 2, 3]], info: 'Senyawa sangat beracun. Contoh ikatan tunggal dan rangkap tiga dalam satu molekul.' },
  { id: 'C2H4', formula: 'C₂H₄', name: 'Etena', count: { C: 2, H: 4 }, atoms: [{ el: 'C', x: -36, y: 0 }, { el: 'C', x: 36, y: 0 }, { el: 'H', x: -84, y: -48 }, { el: 'H', x: -84, y: 48 }, { el: 'H', x: 84, y: -48 }, { el: 'H', x: 84, y: 48 }], bonds: [[0, 1, 2], [0, 2, 1], [0, 3, 1], [1, 4, 1], [1, 5, 1]], info: 'Gas yang dilepas buah matang dan dipakai untuk membuat plastik polietilena.' },
];

export const key = (c: Partial<Record<El, number>>) => ELS.map((e) => `${e}${c[e] ?? 0}`).join('');
export const findMolecule = (c: Partial<Record<El, number>>) => MOLECULES.find((m) => key(m.count) === key(c));
export const molById = (id: string) => MOLECULES.find((m) => m.id === id)!;
export const mr = (c: Partial<Record<El, number>>) => ELS.reduce((s, e) => s + (c[e] ?? 0) * ATOMS[e].Ar, 0);
export const formulaOf = (c: Partial<Record<El, number>>) => ['C', 'H', 'N', 'O'].map((e) => { const n = c[e as El] ?? 0; return n ? `${e}${n > 1 ? String(n).replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[+d]) : ''}` : ''; }).join('');

export const REACTIONS = [
  { id: 'air', name: 'Pembentukan air', left: ['H2', 'O2'], right: ['H2O'], answer: [2, 1, 2] },
  { id: 'metana', name: 'Pembakaran metana', left: ['CH4', 'O2'], right: ['CO2', 'H2O'], answer: [1, 2, 1, 2] },
  { id: 'amonia', name: 'Pembuatan amonia (Haber)', left: ['N2', 'H2'], right: ['NH3'], answer: [1, 3, 2] },
  { id: 'peroksida', name: 'Penguraian hidrogen peroksida', left: ['H2O2'], right: ['H2O', 'O2'], answer: [2, 2, 1] },
];
