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
    <div style={{ backgroundColor: '#fff8e7', padding: '16px' }}>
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

