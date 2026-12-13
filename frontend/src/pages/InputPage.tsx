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
    <div style={{ backgroundColor: '#eef6ff', padding: '16px' }}>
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

