import { Injectable, NotFoundException } from '@nestjs/common';

export interface Mahasiswa {
  id: number;
  nim: string;
  nama: string;
  jurusan: string;
  angkatan: number;
}

export interface CreateMahasiswaDto {
  nim: string;
  nama: string;
  jurusan: string;
  angkatan: number;
}

export interface UpdateMahasiswaDto {
  nim?: string;
  nama?: string;
  jurusan?: string;
  angkatan?: number;
}

@Injectable()
export class MahasiswaService {
  private data: Mahasiswa[] = [
    {
      id: 1,
      nim: '2024001',
      nama: 'Budi Santoso',
      jurusan: 'Teknik Informatika',
      angkatan: 2024,
    },
  ];
  private nextId = 2;

  findAll(): Mahasiswa[] {
    return this.data;
  }

  findOne(id: number): Mahasiswa {
    const item = this.data.find((m) => m.id === id);
    if (!item) {
      throw new NotFoundException(`Mahasiswa dengan id ${id} tidak ditemukan`);
    }
    return item;
  }

  create(dto: CreateMahasiswaDto): Mahasiswa {
    const baru: Mahasiswa = {
      id: this.nextId++,
      nim: dto.nim,
      nama: dto.nama,
      jurusan: dto.jurusan,
      angkatan: Number(dto.angkatan),
    };
    this.data.push(baru);
    return baru;
  }

  update(id: number, dto: UpdateMahasiswaDto): Mahasiswa {
    const item = this.findOne(id);
    if (dto.nim !== undefined) item.nim = dto.nim;
    if (dto.nama !== undefined) item.nama = dto.nama;
    if (dto.jurusan !== undefined) item.jurusan = dto.jurusan;
    if (dto.angkatan !== undefined) item.angkatan = Number(dto.angkatan);
    return item;
  }

  remove(id: number): { deleted: boolean } {
    const idx = this.data.findIndex((m) => m.id === id);
    if (idx === -1) {
      throw new NotFoundException(`Mahasiswa dengan id ${id} tidak ditemukan`);
    }
    this.data.splice(idx, 1);
    return { deleted: true };
  }
}

