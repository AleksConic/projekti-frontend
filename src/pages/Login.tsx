import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, saveAuth } from "../api";
import { Korisnik } from "../types";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [lozinka, setLozinka] = useState("");
  const [error, setError] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    try {
      const r = await api<{ token: string; korisnik: Korisnik }>("/auth/login", "POST", { email, lozinka });
      saveAuth(r.token, r.korisnik);
      navigate("/projekti");
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <div className="row justify-content-center">
      <div className="col-12 col-md-6 col-lg-4">
        <h1 className="h3 mb-3">Prijava</h1>
        {error && <div className="alert alert-danger" role="alert">{error}</div>}
        <form onSubmit={submit}>
          <div className="mb-3">
            <label htmlFor="email" className="form-label">Email</label>
            <input id="email" type="email" className="form-control" required
              value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="mb-3">
            <label htmlFor="lozinka" className="form-label">Lozinka</label>
            <input id="lozinka" type="password" className="form-control" required
              value={lozinka} onChange={(e) => setLozinka(e.target.value)} />
          </div>
          <button type="submit" className="btn btn-primary w-100">Prijavi se</button>
        </form>
        <p className="mt-3">Nemate nalog? <Link to="/registracija">Registrujte se</Link></p>
      </div>
    </div>
  );
}
