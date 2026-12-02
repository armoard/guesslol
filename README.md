# GuessLoL

GuessLoL is a multiplayer League of Legends guessing game. Create a room, invite friends, and identify ten champions from their pixelated portraits. Each portrait and ability icon is drawn at 8 × 8 pixels. The Q, W, E and R icons unlock five seconds apart. Type a correct guess in the shared chat to earn a point before the 25-second timer expires.

[GuessLoL.webm](https://github.com/user-attachments/assets/4cc8ac79-e941-4a55-808b-7271fc2b44e8)



## Project layout

| Directory | Contents |
| --- | --- |
| `backend/` | Java 17 and Spring Boot, REST room management, STOMP over WebSockets, Riot Data Dragon integration, Maven wrapper and Java tests |
| `frontend/` | React UI, game state, styles, esbuild configuration and the two-player Playwright test |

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

