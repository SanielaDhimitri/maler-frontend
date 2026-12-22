# Maler & Håndværk

Maler & Håndværk er mit portfolio-projekt til frontendeksamen.
Formålet er at gøre det nemt for kunder at se virksomhedens ydelser
og sende en forespørgsel på et tilbud. Medlemmer kan logge ind
og se deres egne forespørgsler.

## Live version

[Åbn Maler & Håndværk](https://app.dhmalerogbyggeservice.dk/)

## Teknologi og deployment

Frontend er bygget med React og Vite. Jeg bruger React Router
til navigation, CSS Modules til styling og `fetch` til at
kommunikere med Java-backendens REST API.

GitHub Actions bygger og deployer frontend til DigitalOcean.
Caddy serverer applikationen over HTTPS.

## Dokumentation

- [JSON-data](./JSONDB.md)
- [Fejl og fejlhåndtering](./ERROR.md)

## Kør projektet lokalt

Kør følgende i projektmappen i Windows PowerShell:

```powershell
npm.cmd ci
npm.cmd run dev
```

Åbn den adresse, Vite viser i terminalen. Frontenden bruger som standard det deployede Java REST API. Kør `npm.cmd run build` for at bygge projektet til produktion.

## Eksempler i koden

- **Ydelser (`/ydelser`):** `Services.jsx` henter ydelser fra API'et og viser dem i en tabel.
- **Tilbudsforespørgsel (`/tilbud`):** `WorkRequestForm.jsx` sender formularens data til backend.
- **Routing og adgang:** `src/main.jsx` definerer ruterne. `ProtectedRoute.jsx` styrer adgangen i frontenden, mens backend håndhæver adgangen til API'et.
- **API-kald og fejl:** `src/apiFacade.js` samler API-kaldene og tilføjer JWT til beskyttede kald. `errors/ErrorBanner.jsx` viser fejlbeskeder til brugeren.