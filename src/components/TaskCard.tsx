import { FormEvent, useState } from "react";
import { Clan, STATUSES, Zadatak } from "../types";

interface Props {
  zadatak: Zadatak;
  clanovi: Clan[];
  mojId: number;
  jeAdmin: boolean;
  onAdvance: (z: Zadatak) => void;
  onEdit: (z: Zadatak, izmene: { opis: string; dodeljen_id: number | null }) => void;
}

export default function TaskCard({ zadatak: z, clanovi, mojId, jeAdmin, onAdvance, onEdit }: Props) {
  const [editing, setEditing] = useState(false);
  const [opis, setOpis] = useState(z.opis ?? "");
  const [dodeljen, setDodeljen] = useState<string>(z.dodeljen_id ? String(z.dodeljen_id) : "");

  const mogu = z.dodeljen_id === mojId && z.status !== "Done"; // samo dodeljeni clan pomera unapred
  const sledeci = STATUSES[STATUSES.indexOf(z.status) + 1];

  function save(e: FormEvent) {
    e.preventDefault();
    onEdit(z, { opis, dodeljen_id: dodeljen ? Number(dodeljen) : null });
    setEditing(false);
  }

  return (
    <div
      className={`card mb-2 ${mogu ? "border-primary" : ""}`}
      draggable={mogu}
      onDragStart={(e) => e.dataTransfer.setData("text/plain", String(z.id))}
    >
      <div className="card-body p-2">
        <h3 className="h6 mb-1">{z.naslov}</h3>
        {!editing && <p className="small text-muted mb-1">{z.opis}</p>}
        <p className="small mb-2">Dodeljeno: {z.dodeljen_ime ?? "nikome"}</p>

        {editing ? (
          <form onSubmit={save}>
            <label htmlFor={`opis-${z.id}`} className="form-label small mb-0">Opis</label>
            <textarea id={`opis-${z.id}`} className="form-control form-control-sm mb-1"
              value={opis} onChange={(e) => setOpis(e.target.value)} />
            <label htmlFor={`dod-${z.id}`} className="form-label small mb-0">Dodeljeno</label>
            <select id={`dod-${z.id}`} className="form-select form-select-sm mb-1"
              value={dodeljen} onChange={(e) => setDodeljen(e.target.value)}>
              <option value="">Niko</option>
              {clanovi.map((c) => (
                <option key={c.id} value={c.id}>{c.ime} {c.prezime}</option>
              ))}
            </select>
            <button type="submit" className="btn btn-sm btn-success me-1">Sacuvaj</button>
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setEditing(false)}>Otkazi</button>
          </form>
        ) : (
          <div className="d-flex gap-1 flex-wrap">
            {mogu && sledeci && (
              <button type="button" className="btn btn-sm btn-primary" onClick={() => onAdvance(z)}>
                Pomeri u {sledeci}
              </button>
            )}
            {jeAdmin && (
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setEditing(true)}>
                Izmeni
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
