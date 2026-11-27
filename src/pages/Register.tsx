import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ ime: "", prezime: "", email: "", lozinka: "" });
  const [error, setError] = useState("");

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [k]: e.target.value });

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    // 1. sloj validacije (front): provera pre slanja serveru
    if (form.lozinka.length < 8) return setError("Lozinka mora imati najmanje 8 karaktera");
    try {
      await api("/auth/register", "POST", form);
      navigate("/prijava");
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <div className="row justify-content-center">
      <div className="col-12 col-md-6 col-lg-4">
        <h1 className="h3 mb-3">Registracija</h1>
        {error && <div className="alert alert-danger" role="alert">{error}</div>}
        <form onSubmit={submit}>
          <div className="mb-3">
            <label htmlFor="ime" className="form-label">Ime</label>
            <input id="ime" className="form-control" required maxLength={50} value={form.ime} onChange={set("ime")} />
          </div>
          <div className="mb-3">
            <label htmlFor="prezime" className="form-label">Prezime</label>
            <input id="prezime" className="form-control" required maxLength={50} value={form.prezime} onChange={set("prezime")} />
          </div>
          <div className="mb-3">
            <label htmlFor="email" className="form-label">Email</label>
            <input id="email" type="email" className="form-control" required value={form.email} onChange={set("email")} />
          </div>
          <div className="mb-3">
            <label htmlFor="lozinka" className="form-label">Lozinka (min. 8 karaktera)</label>
            <input id="lozinka" type="password" className="form-control" required minLength={8}
              value={form.lozinka} onChange={set("lozinka")} />
          </div>
          <button type="submit" className="btn btn-primary w-100">Registruj se</button>
        </form>
        <p className="mt-3">Vec imate nalog? <Link to="/prijava">Prijavite se</Link></p>
      </div>
    </div>
  );
}
