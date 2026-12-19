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