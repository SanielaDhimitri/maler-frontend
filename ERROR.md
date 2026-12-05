# Maler & Håndværk – Fejlhåndtering i React

Jeg har tilføjet fejlhåndtering til min React-app, så brugeren får en besked på dansk, hvis login, indlæsning eller gemning mislykkes. Projektet bruger Vite og React Router. Nogle sider bruger en lokal JSON Server til udvikling, mens andre kalder projektets backend.

## ErrorBanner

Jeg har lavet `ErrorBanner.jsx` som en fælles komponent til fejlbeskeder. Den modtager beskeden gennem `errorMessage` og vises kun, når der er en besked.

Jeg bruger den blandt andet i:

- `Login` og `Register` til fejl ved login og oprettelse af konto.
- `Services`, `Member`, `WorkRequestForm` og `WrMedlem` til fejl ved indlæsning eller afsendelse.
- `UsersTilbud` til fejl ved accept eller afvisning af et tilbud.
- `AdminBrugere`, `AdminServices`, `AdminRequests`, `AdminTilbud` og `AdminEditProfile` til fejl ved indlæsning eller gemning.
- `SletUser`, `SletYdelse` og `AnmodigSlet` til at vise fejl ved indlæsning og sletning.

I formularerne vises fejl ved e-mail og telefon tæt på de relevante felter. Ved vellykket registrering vises en særskilt bekræftelse.

## ErrorBoundary

I `main.jsx` har jeg placeret `<ErrorBoundary>` omkring `<App />`. Hvis der opstår en fejl, mens React renderer `App` eller en af dens underkomponenter, viser `ErrorBoundary` en fejlvisning.

Fejl fra API-kald håndteres i komponenterne med `try/catch` eller `.catch()`. Komponenten gemmer fejlbeskeden i state, så `ErrorBanner` kan vise den.

## ApiError

Jeg har lavet klassen `ApiError.js`, som udvider JavaScripts `Error` med egenskaben `status`. I `apiFacade.js` bruges den i `login()` og `fetchFromServer()`, når API'et returnerer en HTTP-fejl.

Hvis backend svarer med HTTP 401 ved login, læser `Login.jsx` værdien i `error.status` og viser “Forkert e-mail eller adgangskode.” under adgangskodefeltet. Ved andre loginfejl viser banneret “Login mislykkedes. Prøv igen.”

## 404-side

I `main.jsx` har jeg tilføjet en rute med `path="*"`. Hvis brugeren åbner en adresse, der ikke findes i React-appen, vises “404 – Siden blev ikke fundet”.

## Sådan kan fejlhåndteringen prøves

Start frontenden med `npm run dev`. I Windows PowerShell kan jeg også bruge `npm.cmd run dev`.

| Handling | Forventet resultat |
| --- | --- |
| Log ind med en forkert adgangskode. | Hvis backend svarer med HTTP 401, vises fejlbeskeden under adgangskodefeltet. |
| Stop den lokale JSON Server, og genindlæs `/ydelser`. | `ErrorBanner` viser “Ydelserne kunne ikke hentes.” |
| Åbn `/ydelser123` i appen. | Siden viser “404 – Siden blev ikke fundet”. |



## kodetssh 
ssh root@46.101.212.176k
root@46.101.212.176
a-         npm.cmd run backend
b-         start http://localhost:4000/users
npm.cmd run jsonserver
npm.cmd run dev
npm.cmd run build
npm.cmd run preview

https://api.dhmalerogbyggeservice.dk/=Backend online
http://localhost:7070/=Backend-in Java lokal
http://localhost:4000/=JSON Server lokal


ssh-ed25519