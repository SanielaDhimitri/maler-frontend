# Udviklingslog – Maler & Håndværk

## Lokal test med JSON Server

Jeg oprettede `data/db.json` med fiktive brugere og ydelser.
Jeg tilføjede scriptet `backend` i `package.json`, så jeg kan
starte JSON Server på port 4000 med `npm.cmd run backend`.

### Det har jeg lavet

- **Ydelser:** Jeg kan vise, tilføje, redigere og slette ydelser
  via den lokale API. Tabellen viser rækkenumre med `index + 1`,
  mens redigering og sletning bruger ydelsens `id`.
- **Brugere:** Jeg viser brugerne i en tabel og har lavet separate
  sider til redigering og bekræftelse af sletning.
- **Adgangskode:** Jeg kan ændre en fiktiv brugers adgangskode og
  gemme den som et BCrypt-hash i `db.json`.

### Det lærte jeg

Jeg lærte, at en ændring kun gemmes i den datakilde, som
forespørgslen sendes til. Når jeg gemmer en adgangskode via
JSON Server, kan jeg se ændringen i `db.json`. Appens login
bruger fortsat Javalin på droplet-serveren.