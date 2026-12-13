export interface Mahasiswa {
  id: number;
  nim: string;
  nama: string;
  jurusan: string;
  angkatan: number;
}

export const API_URL = 'http://localhost:3000/mahasiswa';

