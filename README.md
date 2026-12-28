# LEAPS BD — Low-RAM, Explorer, Appealing, Privacy-First & Security-Verified Software Hub

Static, zero-build bilingual (**English / বাংলা**) web directory for the **LEAPS BD** brand.

- **No binary mirroring:** Never hosts `.exe` or `.zip` files—every download button links strictly to the official developer GitHub repository or homepage.
- **Built for slow connections:** Vanilla HTML + CSS + ES modules + `data/apps.json` (`< 100 KB` total, zero build toolchain needed for GitHub Pages).
- **Self-verification included:** Built-in PowerShell `Get-FileHash` (SHA-256) and Windows Defender CLI copy helpers.

## Local Preview
Run `start.bat` or:
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\server.ps1 -Port 8090
```
Then open `http://localhost:8090/`.

## Run Automated Smoke Tests
```powershell
E:\DevTools\node\node.exe .\tests\smoke-test.mjs
```

## Deploy to GitHub Pages (`leapsbd.github.io`)
1. Create a fresh GitHub account/org named **`leapsbd`** (for privacy isolation from personal student repos).
2. Create a public repository named **`leapsbd.github.io`**.
3. Push the files in this folder (`index.html`, `styles/`, `js/`, `data/`, `.nojekyll`) to the `main` branch.
4. Enable **Settings → Pages → Deploy from branch (`main` / `/ (root)`)**.

See [`docs/LAUNCH-KIT.md`](./docs/LAUNCH-KIT.md) for your Facebook Page setup, first 5 photo/text post drafts, and Reddit showcase templates.
