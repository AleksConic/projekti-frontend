import { Link, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { ReactElement } from "react";
import { clearAuth, getToken, getUser } from "./api";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Projects from "./pages/Projects";
import Board from "./pages/Board";

function RequireAuth({ children }: { children: ReactElement }) {
  return getToken() ? children : <Navigate to="/prijava" replace />;
}

function Navbar() {
  const navigate = useNavigate();
  const user = getUser();
  return (
    <nav className="navbar navbar-dark bg-dark mb-4">
      <div className="container">
        <Link className="navbar-brand" to="/projekti">Evidencija projekata</Link>
        {user && (
          <div className="d-flex align-items-center gap-3">
            <span className="text-light">{user.ime} {user.prezime}</span>
            <button
              type="button"
              className="btn btn-outline-light btn-sm"
              onClick={() => { clearAuth(); navigate("/prijava"); }}
            >
              Odjava
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container pb-5">
        <Routes>
          <Route path="/" element={<Navigate to="/projekti" replace />} />
          <Route path="/prijava" element={<Login />} />
          <Route path="/registracija" element={<Register />} />
          <Route path="/projekti" element={<RequireAuth><Projects /></RequireAuth>} />
          <Route path="/projekti/:id" element={<RequireAuth><Board /></RequireAuth>} />
        </Routes>
      </main>
    </>
  );
}
