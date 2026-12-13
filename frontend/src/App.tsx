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
