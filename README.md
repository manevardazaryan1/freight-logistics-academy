# Freight Logistics Academy

U.S. Transportation and Freight Logistics, Professional Edition 2026: a static study website (no server, no build step, no database). Every page uses relative links, so it works on **GitHub Pages**, on any web host, or offline by opening `index.html`.

## Put it online with GitHub Pages (about 5 minutes)

### Option A: in the browser (no software needed)

1. Sign in at [github.com](https://github.com) and click **New repository**.
2. Name it, for example `freight-logistics-academy`. Choose **Public** (GitHub Pages is free for public repositories). Tick **Add a README file**, then **Create repository**.
3. On the repository page click **Add file → Upload files**.
4. Open this folder on your computer, select **everything inside it** (not the folder itself) and drag it onto the upload area.
   - The browser uploader accepts up to **100 files at a time**. The site has 207 files, so upload in three rounds:
     - **Round 1:** the `assets`, `book` and `weather` folders plus the files `index.html`, `paths.html`, `404.html`, `README.md` (replace the README when asked).
     - **Round 2:** the `equipment`, `fmcsa`, `handbook` and `tools` folders.
     - **Round 3:** the `paperwork` and `logistics` folders.
   - Click **Commit changes** after each round.
5. Go to **Settings → Pages**. Under **Build and deployment** choose **Source: Deploy from a branch**, **Branch: `main`**, folder **`/ (root)`**, and click **Save**.
6. Wait 1–2 minutes and refresh the Pages settings. Your link appears at the top:
   `https://YOUR-USERNAME.github.io/freight-logistics-academy/`

### Option B: GitHub Desktop (easiest for updates)

1. Install [GitHub Desktop](https://desktop.github.com) and sign in.
2. **File → New repository**, name `freight-logistics-academy`, then **Create repository**.
3. Copy all files from this folder into the new repository folder (**Repository → Show in Explorer/Finder**).
4. Write a summary such as `First upload`, click **Commit to main**, then **Publish repository** (untick *Keep this code private*).
5. Turn on Pages as in step 5 of Option A.

### Option C: command line

```bash
cd freight-logistics-academy
git init -b main
git add .
git commit -m "Freight Logistics Academy"
git remote add origin https://github.com/YOUR-USERNAME/freight-logistics-academy.git
git push -u origin main
```
Then enable Pages in **Settings → Pages** (branch `main`, folder `/ (root)`).

## Updating the site later

Replace the changed files in the repository (upload again, or commit with GitHub Desktop). GitHub Pages republishes automatically within a minute or two.

## Optional: your own domain

In **Settings → Pages → Custom domain**, enter a domain you own (for example `academy.example.com`) and follow GitHub's DNS instructions. Tick **Enforce HTTPS**.

## Folder structure

```
index.html          Home page
paths.html          Learning paths by role
404.html            "Page not found" page for GitHub Pages
.nojekyll           Tells GitHub Pages to serve the files as they are
assets/             Styles, scripts, search index, favicon
assets/docs/        Sample documents (voided check, W-9, MC certificate, ACORD 25 COI, CRA notice)
book/               Professional Study Book: 51 chapters + appendices A–H
equipment/          Trucks, trailers and equipment
paperwork/          Paperwork, setups, payments, quick pay, factoring, RIGZ, sample documents
fmcsa/              FMCSA rulebook by category
handbook/           41-domain mastery curriculum
tools/              My dashboard, flashcards, quick drill, HOS clock simulator, shortcuts
```

## Notes

- Keep file and folder names exactly as they are: GitHub Pages is case-sensitive.
- Progress, bookmarks, notes, streaks, flashcard and drill results are saved in each visitor's own browser (localStorage). Nothing is sent to a server.
- Educational material only, not legal, tax, insurance or engineering advice. Verify rules against the current official sources.
