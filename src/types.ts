export type Status = "To Do" | "Doing" | "Done";
export const STATUSES: Status[] = ["To Do", "Doing", "Done"];

export interface Korisnik { id: number; ime: string; prezime: string; email: string }
export interface Projekat { id: number; naziv: string; opis: string | null; uloga: "admin" | "clan"; broj_zadataka: number; zavrseno: number }
export interface Clan { id: number; ime: string; prezime: string; email: string; uloga: "admin" | "clan" }
export interface Zadatak { id: number; naslov: string; opis: string | null; status: Status; dodeljen_id: number | null; dodeljen_ime: string | null }
