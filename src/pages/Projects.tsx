import { FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { Projekat } from "../types";

export default function Projects() {
  const [projekti, setProjekti] = useState<Projekat[]>([]);
  const [naziv, setNaziv] = useState("");
  const [opis, setOpis] = useState("");
  const [error, setError] = useState("");

  const load = () =>
    api<Projekat[]>("/projekti").then(setProjekti).catch((e: Error) => setError(e.message));

  useEffect(() => { load(); }, []);

  async function create(e: FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await api("/projekti", "POST", { naziv, opis });
      setNaziv(""); setOpis("");
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <>
      <h1 className="h3 mb-3">Moji projekti</h1>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      <div className="row g-3 mb-4">
        {projekti.length === 0 && <p className="text-muted">Nemate nijedan projekat. Napravite prvi ispod.</p>}
        {projekti.map((p) => {
          const pct = p.broj_zadataka ? Math.round((p.zavrseno / p.broj_zadataka) * 100) : 0;
          return (
            <div className="col-12 col-md-6 col-lg-4" key={p.id}>
              <div className="card h-100">
                <div className="card-body">
                  <h2 className="h5 card-title">
                    <Link to={`/projekti/${p.id}`}>{p.naziv}</Link>{" "}
                    <span className="badge text-bg-secondary">{p.uloga}</span>
                  </h2>
                  <p className="card-text text-muted">{p.opis}</p>
                  <p className="mb-1 small">Zavrseno {p.zavrseno} od {p.broj_zadataka} zadataka</p>
                  <progress className="w-100" max={100} value={pct}>{pct}%</progress>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <h2 className="h5">Novi projekat</h2>
      <form onSubmit={create} className="row g-2">
        <div className="col-12 col-md-4">
          <label htmlFor="naziv" className="form-label">Naziv</label>
          <input id="naziv" className="form-control" required maxLength={100}
            value={naziv} onChange={(e) => setNaziv(e.target.value)} />
        </div>
        <div className="col-12 col-md-6">
          <label htmlFor="opis" className="form-label">Opis</label>
          <input id="opis" className="form-control" value={opis} onChange={(e) => setOpis(e.target.value)} />
        </div>
        <div className="col-12 col-md-2 d-flex align-items-end">
          <button type="submit" className="btn btn-primary w-100">Kreiraj</button>
        </div>
      </form>
    </>
  );
}
