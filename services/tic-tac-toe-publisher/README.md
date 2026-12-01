# Tic-Tac-Toe publisher setup

GitHub Pages already builds the repository root from `main` in `letsgovamosandiamo/inky-paws-game-builders`. The publisher creates one `published-games/<builder>/<game-id>/index.html` per upload for Tic-Tac-Toe or Escape the Wall and uses the existing Pages build. The browser verifies the public HTML against the upload checksum before offering the iframe.

## One-time setup for the repository owner

1. Provision a single-instance HTTPS Node.js service (Node 22 or newer) from this repository. Run `node services/tic-tac-toe-publisher/server.mjs` from the repository root and use `/health` for the health check. The service listens on the platform's `PORT`, defaulting to 8080. Allow a 40 MiB request body and a 120-second request timeout. Use an always-on instance without horizontal scaling because the short-lived sign-in sessions live in memory.
2. Register a GitHub App. Use the service URL plus `/auth/callback` as the **Callback URL**. Grant only **Repository permissions → Contents → Read and write** and the required **Metadata → Read-only**. Leave webhooks off. Install the app only on `letsgovamosandiamo/inky-paws-game-builders`. Keep user access tokens expiring and generate a client secret. The service checks both the login allowlist and GitHub repository write access.
3. Set the service environment variables below in the hosting provider's configuration.

   | Variable | Value |
   |---|---|
   | `PUBLISHER_ORIGIN` | The service's public HTTPS origin, with no path |
   | `GITHUB_APP_CLIENT_ID` | The GitHub App's Client ID |
   | `GITHUB_APP_CLIENT_SECRET` | The GitHub App's client secret, stored in the service's secret manager |
   | `PUBLISHER_LOGINS` | Comma-separated authorised GitHub logins with write access to this repository |

4. Set `window.ticTacToePublisherURL` in [publisher-config.js](../../builders/tic-tac-toe/publisher-config.js) to the service's HTTPS origin, then commit and push the configuration to `main`. This URL is public. Keep the client secret in the service environment.
5. Open either published builder and publish a disposable game using an allowlisted GitHub account. Verify the new file on `main`, then open its public link and play it inside the generated iframe. Sign in with an account outside the allowlist and verify GitHub upload is refused. This smoke test requires the installed GitHub App and deployed service.

The GitHub App user token is held server-side and discarded after one upload or session expiry. Browser requests use a single-use random proof tied to the OAuth flow. The server rebuilds the playable HTML from validated project data and writes only to the fixed game directory. The uploaded HTML contains the game data and renderer.

References

- [GitHub App user access tokens](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-a-user-access-token-for-a-github-app)
- [GitHub Pages publishing sources](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
