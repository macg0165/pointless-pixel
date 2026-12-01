# PointlessPixel — Accessible Single Page Application

**Course:** CST8914 Accessible by Design — Final Group Project  
**Concept:** A humorous, fully functional Single Page Application (SPA) that analyzes images in hilariously unhelpful ways (such as calculating the exact percentage of yellow, confirming whether your image still has 4 corners, measuring aspect ratio in standard bananas, and estimating Printer Ink Regret) — engineered strictly to WCAG 2.1 AA / W3C ARIA Authoring Practices standards.


## How to Run Locally

Because this SPA uses native ES Modules (`<script type="module">`), serve the folder over HTTP rather than opening `index.html` via `file://`.

### Option 1: Python (built-in)
```bash
python -m http.server 8080
```
Open `http://localhost:8080` in Chrome or Edge.

### Option 2: Node.js (`npx serve`)
```bash
npx serve .
```

### Option 3: VS Code Live Server
Open this folder in VS Code and click **Go Live** on `index.html`.

---

## Deploying to GitHub Pages (No Login Required for Professor)

1. Push this repository to GitHub (public repository).
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, pick `main` and `/ (root)`, then click **Save**.
4. Wait ~1 minute and verify your live URL (`https://<username>.github.io/<repo-name>/`). Because routing uses `#/analyzer`, `#/metrics`, and `#/submit`, refreshing any view or using Browser Back/Forward works cleanly on GitHub Pages.
