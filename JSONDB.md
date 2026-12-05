# Udviklingslog – Maler & Håndværk

## Lokal test med JSON Server

Jeg oprettede `data/db.json` med fiktive brugere og ydelser.
Jeg tilføjede scriptet `backend` i `package.json`, så jeg kan
starte JSON Server på port 4000 med `npm.cmd run jsonserver`.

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

## Test af CRUD for medlemmer med JSON Server

Jeg testede CRUD for medlemmer med REST Client i VS Code.
Testen kører mod `http://localhost:4000/users` med fiktive data
i `data/db.json`.

1. `GET /users` henter listen over brugere.
2. `POST /users` opretter en testbruger med rollen `MEDLEM`.
3. `GET /users/{id}` henter den oprettede bruger.
4. `PATCH /users/{id}` ændrer brugerens navn.
5. `DELETE /users/{id}` sletter testbrugeren.
6. Et nyt `GET /users/{id}` skal give `404 Not Found`.

- **Ydelser:** Jeg har testet, at React-siden Ydelser kan hente
  testydelser fra JSON Server. Tabellen viser rækkenumre med
  `index + 1`, mens hver række identificeres med ydelsens `id`.

ID'et fra POST-svaret genbruges i de efterfølgende requests.