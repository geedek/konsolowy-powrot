# Konsolowy powrót — serwis

Statyczna strona (bez backendu): **poradniki, testy, newsy** + **komentarze**.
Działa z każdego darmowego hostingu statycznego (GitHub Pages, Cloudflare Pages, Netlify).

## Struktura

```
index.html                  strona główna — lista wpisów (renderuje się z data/posts.json)
data/posts.json             lista wpisów: tytuł, opis, typ, data, link
poradniki/retroarch.html    poradnik: RetroArch na Androidzie
poradniki/_szablon.html     szablon nowego artykułu (skopiuj i zmień)
assets/style.css            style bazowe (motyw: ciemny grid, neon)
assets/site.css             style rozszerzeń: karty, filtry, komentarze
assets/app.js               pasek postępu, scroll-spy, karty wpisów, filtry
assets/comments.js          konfiguracja komentarzy (Giscus)
img/                        grafiki i zrzuty ekranu
```

## Dodanie nowego wpisu (poradnik / test / news)

1. Skopiuj `poradniki/_szablon.html` → np. `testy/anbernic-rg476h-test.html`
2. Uzupełnij treść (sekcje `<section class="step">`), zrzuty wrzuć do `img/` i podmień bloki `.ph` na `<img src="../img/nazwa.png">`
3. Dopisz wpis na górze `data/posts.json`:

```json
{
  "type": "test",                  // poradnik | test | news
  "title": "Anbernic RG476H — test",
  "excerpt": "Krótki opis (1–2 zdania).",
  "date": "05.01.2027",
  "read": "8 min",
  "url": "testy/anbernic-rg476h-test.html",
  "image": "img/rg476h-cover.jpg"   // opcjonalnie; bez tego pokaże się placeholder
}
```

Strona główna sama zrobi kartę, filtr i przypisze kategorię.

## Komentarze (Giscus — darmowe, bez reklam)

Komentarze trzymane są w **GitHub Discussions** Twojego repozytorium. Zero backendu, zero kosztów.

1. Wrzuć serwis na GitHub (repo **publiczne**).
2. **Settings → Features → Discussions** — włącz.
3. Wejdź na **https://giscus.app/pl**, wpisz `użytkownik/repo`, wybierz kategorię (np. „Komentarze").
4. Skopiuj **repo-id** i **category-id** i wklej do `assets/comments.js`:

```js
const GISCUS = {
  repo: "geedek/konsolowy-powrot",
  repoId: "R_kgDO...",
  category: "Komentarze",
  categoryId: "DIC_kwDO...",
  ...
};
```

Dopóki te pola są puste — w miejscu komentarzy pokazuje się neutralna informacja (nie ma błędów na stronie).

**Uwaga:** Giscus wymaga konta GitHub do pisania komentarzy. Jeśli chcesz komentarze **bez logowania**, alternatywy:
- **Cusdis** (self-hosted, bez logowania) — wymaga własnego hostingu (Railway/Fly.io)
- **Disqus** (guest comments, ale reklamy w darmowym planie)

## Edytor treści (`/admin.html`)

Wbudowany edytor: dodawanie, edycja i usuwanie wpisów bez ruszania plików.

1. Otwórz `https://twoj-adres/admin.html` (lub lokalnie `http://localhost:8765/admin.html`).
2. W polu **Repozytorium** wpisz `użytkownik/konsolowy-powrot`.
3. **Token GitHub** (opcjonalny):
   - GitHub → Settings → Developer settings → Personal access tokens → **Fine-grained tokens** → Generate new token
   - Repository access: **Only select repositories** → `konsolowy-powrot`
   - Repository permissions → **Contents: Read and write**
   - skopiuj token i wklej w edytorze → **Zapisz ustawienia**
4. Kliknij **Wczytaj wpisy z repo**, potem **Edytuj** przy wpisie (albo **+ Nowy wpis**).
5. Treść edytujesz w trybie **Bloki (prosto)** — przyciski: *+ Nagłówek kroku, + Akapit, + Lista, + Zdjęcie, + Wskazówka, + Ostrzeżenie, + Kod*. Każdy blok możesz przesunąć (↑ ↓) albo usunąć (✕).
6. Dla zaawansowanych jest zakładka **HTML (zaawansowane)** — ta sama treść jako kod.
7. **Podgląd** pokazuje, jak wyjdzie na stronie.
8. **Zapisz wpis** → commit do repo (albo pobranie plików bez tokenu).

**Bez tokenu:** edytor działa, ale zamiast zapisu pobiera 2 pliki (`posts.json` + artykuł `.html`) — wgrywasz je ręcznie (data/posts.json i poradniki/…).

> Token jest trzymany wyłącznie w `localStorage` Twojej przeglądarki — nie trafia do repo.

## Publikacja (wybierz jedną)

**GitHub Pages** (najprościej, darmowo):
1. Repo publiczne → wrzuć pliki (np. `git init && git add . && git commit -m "start" && git push`)
2. Settings → Pages → Source: **Deploy from a branch** → `main` / `/ (root)`
3. Po minucie strona działa pod `https://użytkownik.github.io/konsolowy-powrot/`

**Cloudflare Pages / Netlify**: podłącz repo, „build command" puste, „output directory" `/` — i gotowe (własna domena za darmo).

## Podgląd lokalny

```bash
cd ~/konsolowy-powrot
python3 -m http.server 8765
# otwórz http://localhost:8765
```
