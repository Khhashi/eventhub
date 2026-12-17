# Kjør appen på din maskin

**[README](../README.md)** | **[Funksjoner](FEATURES.md)** | **[Arkitektur](ARCHITECTURE.md)** | **[API](API.md)**

Du trenger Node.js 22, MongoDB og en Google OAuth-klient.

## Installer og start

```bash
npm install
npm install --prefix server
npm install --prefix client
cp server/.env.example server/.env
npm run dev
```

Legg inn Google OAuth-verdiene i `server/.env` før du starter appen.

Frontend: `http://localhost:5173`  
Backend: `http://localhost:3000`

## Kjør testene

```bash
npm test
npm test --prefix server
npm test --prefix client
npm run lint --prefix client
```

Første gang du kjører servertestene, lastes MongoDB ned. GitHub Actions kjører testene på hver pull request.

## Bruk Docker

```bash
docker-compose up
```

Docker starter MongoDB sammen med appen. Se [docker-compose.yml](../docker-compose.yml).

Frontend: `http://localhost:5173`  
Backend: `http://localhost:3000`
