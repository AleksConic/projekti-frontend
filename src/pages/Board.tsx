import { FormEvent, useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, getUser } from "../api";
import TaskCard from "../components/TaskCard";
import { Clan, Status, STATUSES, Zadatak } from "../types";

export default function Board() {
  const { id } = useParams();
  const me = getUser()!;
  const [zadaci, setZadaci] = useState<Zadatak[]>([]);
  const [clanovi, setClanovi] = useState<Clan[]>([]);
  const [error, setError] = useState("");
  const [naslov, setNaslov] = useState("");
  const [opis, setOpis] = useState("");
  const [dodeljen, setDodeljen] = useState("");
  const [email, setEmail] = useState("");

  const jeAdmin = clanovi.some((c) => c.id === me.id && c.uloga === "admin");

  const load = useCallback(async () => {
    try {
      setZadaci(await api<Zadatak[]>(`/projekti/${id}/zadaci`));
      setClanovi(await api<Clan[]>(`/projekti/${id}/clanovi`));
    } catch (e) {
      setError((e as Error).message);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  // Promena statusa: front dozvoljava samo kretanje unapred (back i baza proveravaju ponovo)
  async function pomeri(z: Zadatak, novi: Status) {
    setError("");
    if (STATUSES.indexOf(novi) <= STATUSES.indexOf(z.status)) {
      return setError("Zadatak se moze pomeriti samo u visu kategoriju");
    }
    if (z.dodeljen_id !== me.id) return setError("Samo dodeljeni clan moze pomerati zadatak");
    try {
      await api(`/zadaci/${z.id}/status`, "PATCH", { status: novi });
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function izmeni(z: Zadatak, izmene: { opis: string; dodeljen_id: number | null }) {
    setError("");
    try {
      await api(`/zadaci/${z.id}`, "PATCH", izmene);
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function dodajZadatak(e: FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await api(`/projekti/${id}/zadaci`, "POST", {
        naslov, opis, dodeljen_id: dodeljen ? Number(dodeljen) : null,
      });
      setNaslov(""); setOpis(""); setDodeljen("");
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function dodajClana(e: FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await api(`/projekti/${id}/clanovi`, "POST", { email });
      setEmail("");
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  function onDrop(e: React.DragEvent, status: Status) {
    e.preventDefault();
    const z = zadaci.find((t) => t.id === Number(e.dataTransfer.getData("text/plain")));
    if (z) pomeri(z, status);
  }

  return (
    <>
      <p><Link to="/projekti">&larr; Svi projekti</Link></p>
      <h1 className="h3 mb-3">Tabla projekta</h1>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      <div className="row g-3 mb-4">
        {STATUSES.map((s) => (
          <div className="col-12 col-md-4" key={s}>
            <section
              className="bg-light border rounded p-2 h-100"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => onDrop(e, s)}
              aria-label={s}
            >
              <h2 className="h5">{s}</h2>
              {zadaci.filter((z) => z.status === s).map((z) => (
                <TaskCard key={z.id} zadatak={z} clanovi={clanovi} mojId={me.id} jeAdmin={jeAdmin}
                  onAdvance={(t) => pomeri(t, STATUSES[STATUSES.indexOf(t.status) + 1])} onEdit={izmeni} />
              ))}
            </section>
          </div>
        ))}
      </div>

      <h2 className="h5">Tim</h2>
      <ul>
        {clanovi.map((c) => (
          <li key={c.id}>{c.ime} {c.prezime} ({c.email}) &ndash; {c.uloga}</li>
        ))}
      </ul>

      {jeAdmin && (
        <div className="row g-4">
          <div className="col-12 col-lg-6">
            <h2 className="h5">Novi zadatak</h2>
            <form onSubmit={dodajZadatak}>
              <div className="mb-2">
                <label htmlFor="naslov" className="form-label">Naslov</label>
                <input id="naslov" className="form-control" required maxLength={150}
                  value={naslov} onChange={(e) => setNaslov(e.target.value)} />
              </div>
              <div className="mb-2">
                <label htmlFor="opisz" className="form-label">Opis</label>
                <textarea id="opisz" className="form-control" value={opis} onChange={(e) => setOpis(e.target.value)} />
              </div>
              <div className="mb-2">
                <label htmlFor="dodeljen" className="form-label">Dodeli clanu</label>
                <select id="dodeljen" className="form-select" value={dodeljen} onChange={(e) => setDodeljen(e.target.value)}>
                  <option value="">Niko</option>
                  {clanovi.map((c) => (
                    <option key={c.id} value={c.id}>{c.ime} {c.prezime}</option>
                  ))}
                </select>
              </div>
              <button type="submit" className="btn btn-primary">Dodaj zadatak</button>
            </form>
          </div>
          <div className="col-12 col-lg-6">
            <h2 className="h5">Dodaj clana tima</h2>
            <form onSubmit={dodajClana}>
              <div className="mb-2">
                <label htmlFor="clanEmail" className="form-label">Email registrovanog korisnika</label>
                <input id="clanEmail" type="email" className="form-control" required
                  value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <button type="submit" className="btn btn-primary">Dodaj u tim</button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
