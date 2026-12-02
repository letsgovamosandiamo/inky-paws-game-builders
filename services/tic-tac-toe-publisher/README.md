# Inky Paws publisher setup

This optional service supports URL-based publication. The gallery’s **Get iframe** controls generate self-contained embeds in the browser and work independently of this service.

GitHub Pages already builds the repository root from `main` in `letsgovamosandiamo/inky-paws-game-builders`. The publisher creates one `published-games/<builder>/<game-id>/index.html` per upload for any builder in the gallery and uses the existing Pages build. The browser verifies the public HTML against the upload checksum before offering the iframe.

## One-time setup for the repository owner

1. Provision a single-instance HTTPS Node.js service (Node 22 or newer) from this repository. Run `node services/tic-tac-toe-publisher/server.mjs` from the repository root and use `/health` for the health check. The service listens on the platform's `PORT`, defaulting to 8080. Allow a 40 MiB request body and a 120-second request timeout. Use an always-on instance without horizontal scaling because the short-lived sign-in sessions live in memory.
2. Open [GitHub App settings](https://github.com/settings/apps) and select the existing publisher app, or choose **New GitHub App** if it has not been registered. Use the service URL plus `/auth/callback` as the **Callback URL**. Grant only **Repository permissions → Contents → Read and write** and the required **Metadata → Read-only**. Leave webhooks off. Choose **Install App → Install → Only select repositories**, select `letsgovamosandiamo/inky-paws-game-builders`, and confirm **Install**. Keep user access tokens expiring and generate a client secret. The service checks both the login allowlist and GitHub repository write access.
3. Set the service environment variables below in the hosting provider's configuration.

   | Variable | Value |
   |---|---|
   | `PUBLISHER_ORIGIN` | The service's public HTTPS origin, with no path |
   | `GITHUB_APP_CLIENT_ID` | The GitHub App's Client ID |
   | `GITHUB_APP_CLIENT_SECRET` | The GitHub App's client secret, stored in the service's secret manager |
   | `PUBLISHER_LOGINS` | Comma-separated authorised GitHub logins with write access to this repository |

4. Set `window.ticTacToePublisherURL` in [publisher-config.js](../../builders/tic-tac-toe/publisher-config.js) to the service's HTTPS origin, then commit and push the configuration to `main`. This URL is public. Keep the client secret in the service environment.
5. Open Tic-Tac-Toe, Escape the Wall, and a legacy builder such as Flying Quiz. Publish a disposable game from each using an allowlisted GitHub account. Verify the new file on `main`, then open its public link and play it inside the generated iframe. Sign in with an account outside the allowlist and verify GitHub upload is refused. This smoke test requires the installed GitHub App and deployed service.

The GitHub App user token is held server-side and discarded after one upload or session expiry. Browser requests use a single-use random proof tied to the OAuth flow. The server rebuilds Tic-Tac-Toe and Escape the Wall HTML from validated project data. For browser-based exporters it verifies the HTML document and puts it in a framed player with an opaque origin. The service writes only to the allowlisted game directory. Identical exports reuse the same URL. A pending Pages check can resume from the same editor tab without uploading again.

References

- [GitHub App user access tokens](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-a-user-access-token-for-a-github-app)
- [GitHub Pages publishing sources](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
