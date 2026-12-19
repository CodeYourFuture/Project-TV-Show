# Level 300 Implementation Workflow

## Preparation

- Confirmed the repository was clean.
- Pulled the latest `Project-TV-Show-Level-300` branch.
- Created the `level-300-api` implementation branch.
- Started a local HTTP server at `http://127.0.0.1:4173/`.
- Verified that the TVMaze endpoint responds and contains 73 episodes.
- Confirmed the static `episodes.js` baseline also contains 73 episodes.

## Implementation

1. Removed the static `episodes.js` script from `index.html`.
2. Added an accessible status element for loading and error messages.
3. Changed the state so episode data starts empty instead of calling `getAllEpisodes()`.
4. Added `fetchEpisodes()` so the page fetches
   `https://api.tvmaze.com/shows/82/episodes` once during page initialization.
5. Added HTTP and response-format error handling.
6. Disabled search and episode controls until episode data is available.
7. Kept search, episode rendering, and episode selection based only on the loaded
   in-memory episode list. These actions do not make additional API requests.
8. Deleted `episodes.js` from the repository.
9. Added CSS for the visible loading and error status.

## Error and loading behavior

- On initialization, the status message tells the user that episodes are loading.
- If the request fails or the server returns an invalid payload, the status
  message visibly reports that episode loading failed.
- The root remains empty and controls remain disabled when loading or failure
  prevents episode data from becoming available.

## Verification
http
- Verified the live API payload contains 73 episodes across seasons 1–8.
- Verified the local static server responds successfully.
- Opened the site in Chrome and confirmed 73 episode cards render.
- Confirmed the API resource is requested once before and after searching and
  changing the episode dropdown (`before=1`, `after=1`).
- Simulated an HTTP 503 response in the browser; the visible error message
  appeared, both controls stayed disabled, and no episode cards rendered.
- No test framework or package manifest is present in the project.

## Working changes status

This document is intentionally left untracked and is not staged or committed.
