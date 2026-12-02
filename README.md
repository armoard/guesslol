# GuessLoL

GuessLoL is a multiplayer League of Legends guessing game. Create a room, invite friends, and identify ten champions from their pixelated portraits. Each portrait and ability icon is drawn at 8 × 8 pixels. The Q, W, E and R icons unlock five seconds apart. Type a correct guess in the shared chat to earn a point before the 25-second timer expires.

## Project layout

| Directory | Contents |
| --- | --- |
| `backend/` | Java 17 and Spring Boot, REST room management, STOMP over WebSockets, Riot Data Dragon integration, Maven wrapper and Java tests |
| `frontend/` | React UI, game state, styles, esbuild configuration and the two-player Playwright test |
| `.github/workflows/` | Build, browser verification and gameplay recording |

## Run locally

Install Java 17 and Node.js 22. From the repository root, run:

```sh
npm --prefix frontend install
npm --prefix frontend run build
cd backend
./mvnw clean package
java -jar target/guesslol-0.0.1-SNAPSHOT.jar
```

On Windows, use `.\mvnw.cmd clean package`. Open http://localhost:8080. Spring serves the React build and the room API on the same origin. Rebuild the frontend before packaging UI changes. The game loads champion data and artwork from Riot Data Dragon.

## Record a game

After packaging the backend, run these commands from `frontend/`:

```sh
npx playwright install chromium
npm run demo
```

The test starts the packaged server on port 18081, opens two independent browser sessions, checks the pixelated portraits and ability clues, and plays ten guesses. A successful run writes `demo/GuessLoL-gameplay.webm` at the repository root. The **Build and record gameplay** workflow also makes the recording available as an artifact.
