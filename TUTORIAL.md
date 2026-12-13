# Tutorial Lengkap: Website CRUD Mahasiswa (React + NestJS)

Tutorial ini membahas pembuatan website CRUD data mahasiswa sederhana (1 halaman input dan 1 halaman kelola admin) dari nol menggunakan **NestJS** (backend) dan **React + Vite + TypeScript** (frontend).

---

## Prasyarat
Pastikan sudah terinstal di komputer:
- **Node.js** (disarankan v18+) dan **npm**. Cek dengan perintah:
  ```powershell
  node -v
  npm -v
  ```

---

## Bagian 1: Setup & Pembuatan Backend (NestJS)

### 1.1. Buat Project NestJS
Buka terminal di folder kerja (misal `GGP1`), lalu jalankan:
```powershell
npx -y @nestjs/cli new backend --package-manager npm --skip-git
```

### 1.2. Urutan Penulisan Kode Backend

#### Langkah 1: Buat `backend/src/mahasiswa/mahasiswa.service.ts`
File ini menyimpan data mahasiswa sementara di memori (array) dan menyediakan fungsi CRUD (`findAll`, `findOne`, `create`, `update`, `remove`).

```ts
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
```

#### Langkah 2: Buat `backend/src/mahasiswa/mahasiswa.controller.ts`
File ini menangani HTTP request ke endpoint `/mahasiswa`.

```ts
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import {
  MahasiswaService,
  type CreateMahasiswaDto,
  type UpdateMahasiswaDto,
} from './mahasiswa.service.js';

@Controller('mahasiswa')
export class MahasiswaController {
  constructor(private readonly mahasiswaService: MahasiswaService) {}

  @Get()
  findAll() {
    return this.mahasiswaService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.mahasiswaService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateMahasiswaDto) {
    return this.mahasiswaService.create(dto);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateMahasiswaDto,
  ) {
    return this.mahasiswaService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.mahasiswaService.remove(id);
  }
}
```

#### Langkah 3: Buat `backend/src/mahasiswa/mahasiswa.module.ts`
Daftarkan controller dan service ke dalam satu modul.

```ts
import { Module } from '@nestjs/common';
import { MahasiswaController } from './mahasiswa.controller.js';
import { MahasiswaService } from './mahasiswa.service.js';

@Module({
  controllers: [MahasiswaController],
  providers: [MahasiswaService],
})
export class MahasiswaModule {}
```

#### Langkah 4: Daftarkan `MahasiswaModule` di `backend/src/app.module.ts`
Tambahkan import `MahasiswaModule` dan masukkan ke array `imports` pada `@Module({...})`.

#### Langkah 5: Aktifkan CORS di `backend/src/main.ts`
Tambahkan `app.enableCors();` sebelum `app.listen(...)` agar frontend React (port berbeda) diizinkan mengakses API NestJS.

```ts
import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });
  app.enableCors();
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
```

---

## Bagian 2: Setup & Pembuatan Frontend (React + Vite)

### 2.1. Buat Project React & Instal Dependensi
Jalankan di folder utama (`GGP1`):
```powershell
npm create vite@latest frontend -- --template react-ts
cd frontend
npm install
npm install react-router-dom
```

### 2.2. Urutan Penulisan Kode Frontend

#### Langkah 1: Buat `frontend/src/types.ts`
Menyimpan tipe data `Mahasiswa` dan URL API backend.

```ts
export interface Mahasiswa {
  id: number;
  nim: string;
  nama: string;
  jurusan: string;
  angkatan: number;
}

export const API_URL = 'http://localhost:3000/mahasiswa';
```

#### Langkah 2: Buat `frontend/src/pages/InputPage.tsx`
Halaman form polos untuk menambah data mahasiswa baru (`POST`).

```tsx
import { useState, type FormEvent } from 'react';
import { API_URL } from '../types';

export default function InputPage() {
  const [nim, setNim] = useState('');
  const [nama, setNama] = useState('');
  const [jurusan, setJurusan] = useState('');
  const [angkatan, setAngkatan] = useState('2024');
  const [pesan, setPesan] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setPesan('');

    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nim,
        nama,
        jurusan,
        angkatan: Number(angkatan),
      }),
    });

    if (!res.ok) {
      setPesan('Gagal menyimpan data.');
      return;
    }

    setNim('');
    setNama('');
    setJurusan('');
    setAngkatan('2024');
    setPesan('Data mahasiswa berhasil disimpan.');
  }

  return (
    <div>
      <h2>Input Data Mahasiswa</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label>NIM: </label>
          <input
            type="text"
            value={nim}
            onChange={(e) => setNim(e.target.value)}
            required
          />
        </div>
        <div>
          <label>Nama: </label>
          <input
            type="text"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            required
          />
        </div>
        <div>
          <label>Jurusan: </label>
          <input
            type="text"
            value={jurusan}
            onChange={(e) => setJurusan(e.target.value)}
            required
          />
        </div>
        <div>
          <label>Angkatan: </label>
          <input
            type="number"
            value={angkatan}
            onChange={(e) => setAngkatan(e.target.value)}
            required
          />
        </div>
        <button type="submit">Simpan</button>
      </form>
      {pesan && <p>{pesan}</p>}
    </div>
  );
}
```

#### Langkah 3: Buat `frontend/src/pages/AdminPage.tsx`
Halaman tabel polos untuk melihat (`GET`), mengubah (`PATCH`), dan menghapus (`DELETE`) data mahasiswa.

```tsx
import { useEffect, useState, type FormEvent } from 'react';
import { API_URL, type Mahasiswa } from '../types';

export default function AdminPage() {
  const [list, setList] = useState<Mahasiswa[]>([]);
  const [editId, setEditId] = useState<number | null>(null);
  const [nim, setNim] = useState('');
  const [nama, setNama] = useState('');
  const [jurusan, setJurusan] = useState('');
  const [angkatan, setAngkatan] = useState('');

  async function loadData() {
    const res = await fetch(API_URL);
    if (res.ok) {
      setList(await res.json());
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function startEdit(m: Mahasiswa) {
    setEditId(m.id);
    setNim(m.nim);
    setNama(m.nama);
    setJurusan(m.jurusan);
    setAngkatan(String(m.angkatan));
  }

  async function handleUpdate(e: FormEvent) {
    e.preventDefault();
    if (editId === null) return;

    const res = await fetch(`${API_URL}/${editId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nim,
        nama,
        jurusan,
        angkatan: Number(angkatan),
      }),
    });

    if (res.ok) {
      setEditId(null);
      loadData();
    }
  }

  async function handleDelete(id: number) {
    const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    if (res.ok) {
      loadData();
    }
  }

  return (
    <div>
      <h2>Kelola Data Mahasiswa (Admin)</h2>

      {editId !== null && (
        <form onSubmit={handleUpdate}>
          <h3>Edit Mahasiswa #{editId}</h3>
          <div>
            <label>NIM: </label>
            <input value={nim} onChange={(e) => setNim(e.target.value)} required />
          </div>
          <div>
            <label>Nama: </label>
            <input value={nama} onChange={(e) => setNama(e.target.value)} required />
          </div>
          <div>
            <label>Jurusan: </label>
            <input
              value={jurusan}
              onChange={(e) => setJurusan(e.target.value)}
              required
            />
          </div>
          <div>
            <label>Angkatan: </label>
            <input
              type="number"
              value={angkatan}
              onChange={(e) => setAngkatan(e.target.value)}
              required
            />
          </div>
          <button type="submit">Simpan Perubahan</button>
          <button type="button" onClick={() => setEditId(null)}>
            Batal
          </button>
        </form>
      )}

      <table border={1} cellPadding={6}>
        <thead>
          <tr>
            <th>ID</th>
            <th>NIM</th>
            <th>Nama</th>
            <th>Jurusan</th>
            <th>Angkatan</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {list.map((m) => (
            <tr key={m.id}>
              <td>{m.id}</td>
              <td>{m.nim}</td>
              <td>{m.nama}</td>
              <td>{m.jurusan}</td>
              <td>{m.angkatan}</td>
              <td>
                <button type="button" onClick={() => startEdit(m)}>
                  Edit
                </button>
                <button type="button" onClick={() => handleDelete(m.id)}>
                  Hapus
                </button>
              </td>
            </tr>
          ))}
          {list.length === 0 && (
            <tr>
              <td colSpan={6}>Belum ada data.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
```

#### Langkah 4: Atur Routing di `frontend/src/App.tsx`
Hubungkan halaman `/` ke `InputPage` dan `/admin` ke `AdminPage`.

```tsx
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import InputPage from './pages/InputPage';
import AdminPage from './pages/AdminPage';

export default function App() {
  return (
    <BrowserRouter>
      <nav>
        <Link to="/">Input Mahasiswa</Link> | <Link to="/admin">Kelola Admin</Link>
      </nav>
      <hr />
      <Routes>
        <Route path="/" element={<InputPage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
    </BrowserRouter>
  );
}
```

---

## Bagian 3: Menjalankan Website

1. **Terminal 1 (Backend NestJS):**
   ```powershell
   cd backend
   npm run start:dev
   ```
   Backend berjalan di `http://localhost:3000`.

2. **Terminal 2 (Frontend React):**
   ```powershell
   cd frontend
   npm run dev
   ```
   Frontend berjalan di `http://localhost:5173`.

3. **Buka Browser:**
   - `http://localhost:5173/` untuk input data mahasiswa.
   - `http://localhost:5173/admin` untuk lihat, edit, dan hapus data mahasiswa.

