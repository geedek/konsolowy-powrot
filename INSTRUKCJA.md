# Instrukcja: jak uruchomić stronę — krok po kroku

Wszystko robisz w przeglądarce. Nie musisz znać gita ani programowania.
Czas: około 15 minut. Koszt: 0 zł.

---

## CZĘŚĆ 1 — Konto na GitHubie

1. Wejdź na **https://github.com**
2. Kliknij **Sign up** (prawy górny róg)
3. Podaj:
   - **e-mail** (swój, np. geedek@gmail.com),
   - **hasło** (min. 8 znaków),
   - **nazwę użytkownika** — np. `geedek` (bez polskich znaków i spacji),
   - odpowiedz na pytanie „Are you a robot?" (układanka).
4. Kliknij **Create account**.
5. Wejdź na skrzynkę e-mail → otwórz list od GitHuba → kliknij **Verify email address** (jeśli nie ma, sprawdź spam).

> To konto będzie też potrzebne do komentarzy (Giscus). Zapamiętaj login i hasło.

---

## CZĘŚĆ 2 — Utworzenie repozytorium („pudełka" na pliki strony)

1. Będąc zalogowanym, kliknij **+** w prawym górnym rogu → **New repository**.
2. Wypełnij:
   - **Repository name:** `konsolowy-powrot` (małe litery, bez spacji i polskich znaków),
   - **Description:** np. „Poradniki, testy i newsy o retro handheldach",
   - wybierz **Public** ⚠️ (musi być publiczne — inaczej nie zadziałają darmowe strony i komentarze),
   - **nie zaznaczaj** „Add a README file" (mamy własny).
3. Kliknij **Create repository**.

---

## CZĘŚĆ 3 — Wgranie plików

1. Na stronie nowego, pustego repozytorium zobaczysz napis
   **„…or create a new repository on the command line"** — pod nim link
   **„uploading an existing file"**. Kliknij go.
2. Otwórz **Finder** → folder `konsolowy-powrot` (ten z plikami strony).
3. Zaznacz **zawartość** folderu (Cmd+A), czyli: `index.html`, `o-mnie.html`,
   `favicon.svg`, `README.md`, foldery `assets`, `img`, `poradniki`, `data`.
4. **Przeciągnij** to wszystko na stronę GitHuba (na pole „Drag files here").
   ⚠️ Przeciągaj **zawartość** folderu, nie sam folder.
5. Poczekaj, aż wszystkie pliki się wczytają (może chwilę potrwać — są zdjęcia).
6. Na dole: pole „Commit changes" → wpisz np. `start` → kliknij **Commit changes**.
7. Odśwież stronę repozytorium — powinieneś zobaczyć pliki i foldery.

> Jeśli coś się nie wgrało (np. folder `img`) — powtórz: **Add file → Upload files**
> i przeciągnij tylko brakujący folder.

---

## CZĘŚĆ 4 — Włączenie strony (GitHub Pages)

1. W repozytorium kliknij zakładkę **Settings** (górny pasek).
2. W lewej kolumnie znajdź **Pages**.
3. W sekcji „Build and deployment":
   - **Source:** `Deploy from a branch`,
   - **Branch:** `main`, folder `/ (root)` → kliknij **Save**.
4. Odczekaj **1–3 minuty**, odśwież stronę Settings → Pages.
5. Na górze pojawi się zielone: **„Your site is live at https://geedek.github.io/konsolowy-powrot/"**
   (zamiast `geedek` będzie Twoja nazwa użytkownika).
6. Kliknij ten link — strona działa. 🎉

---

## CZĘŚĆ 5 — Komentarze (Giscus)

1. W repozytorium: **Settings → Features** → zaznacz **Discussions**.
2. Wejdź w zakładkę **Discussions** → kliknij ikonę ołówka obok „Categories"
   (lub **New category**) → nazwa: `Komentarze`, typ: **Announcements** → **Create**.
3. Wejdź na **https://giscus.app/pl**
4. W polu „Repository" wpisz `geedek/konsolowy-powrot` i naciśnij Enter.
   Powinno pokazać się na zielono: „Repository is public" ✅
5. W „Discussion category" wybierz **Komentarze**.
6. Przewiń w dół — zobaczysz gotowy kod. Skopiuj z niego dwie wartości:
   - `data-repo-id="..."` → skopiuj to, co w cudzysłowie,
   - `data-category-id="..."` → skopiuj to, co w cudzysłowie.
7. Wróć do repozytorium → otwórz plik **assets/comments.js** → kliknij ikonę ołówka (Edit).
8. Uzupełnij na górze pliku:

```js
const GISCUS = {
  repo: "geedek/konsolowy-powrot",
  repoId: "WKLEJ_TUTAJ_REPO_ID",
  category: "Komentarze",
  categoryId: "WKLEJ_TUTAJ_CATEGORY_ID",
  ...
```

9. Kliknij **Commit changes** (zielony przycisk u góry).
10. Poczekaj minutę → wejdź na stronę poradnika → na dole pojawią się komentarze.
    Pierwszy komentarz trzeba będzie zatwierdzić w zakładce Discussions.

---

## CZĘŚĆ 6 — Jak dodać nowy wpis (poradnik / test / news)

**A. Nowy plik z artykułem**

1. W repozytorium otwórz `poradniki/_szablon.html`.
2. Kliknij **Raw** (prawy górny róg pliku) → zaznacz wszystko (Cmd+A) → skopiuj (Cmd+C).
3. Wróć do katalogu `poradniki` → **Add file → Create new file**.
4. W polu nazwy wpisz np. `anbernic-rg476h-test.html`.
5. Wklej skopiowaną treść i zmień: tytuł (`<title>`), nagłówek `<h1>`, sekcje, zrzuty.
6. Kliknij **Commit changes**.

**B. Dopisanie wpisu do listy (żeby pojawiła się karta)**

1. Otwórz plik `data/posts.json` → ikona ołówka.
2. Na początku listy (po `[`) dodaj wpis:

```json
  {
    "type": "test",
    "title": "Anbernic RG476H — test",
    "excerpt": "Krótki opis, 1–2 zdania.",
    "date": "05.01.2027",
    "read": "8 min",
    "url": "poradniki/anbernic-rg476h-test.html",
    "image": "img/cover.jpg"
  },
```

3. Uważaj na przecinki — każdy wpis poza ostatnim kończy się `},`.
4. **Commit changes** → po minucie karta pojawi się na stronie głównej.

**Typy wpisów:** `poradnik`, `test`, `news`. Karta sama dostanie kolorowy znacznik.

---

## CZĘŚĆ 7 — Jak wgrać nowe zdjęcia

1. Wejdź do folderu `img` w repozytorium.
2. **Add file → Upload files** → przeciągnij zdjęcia → **Commit changes**.
3. Nazwy plików bez polskich znaków i spacji (np. `ra-15-ustawienia.jpg`).
4. W artykule wstaw: `<img src="../img/ra-15-ustawienia.jpg" alt="">`.

---

## Najczęstsze problemy

| Problem | Co zrobić |
|---|---|
| Strona 404 po włączeniu Pages | Poczekaj 2–3 min, odśwież. Sprawdź, czy `index.html` jest w głównym katalogu (nie w podfolderze). |
| Nie ma komentarzy | Sprawdź, czy w `comments.js` są wpisane oba ID i czy repo jest publiczne. |
| Karta się nie pojawia | Sprawdź przecinki w `data/posts.json` (najczęstszy błąd). |
| Zdjęcie się nie ładuje | Sprawdź nazwę pliku (wielkość liter ma znaczenie!). |
| Strona wygląda „goło" | Poczekaj chwilę — pliki CSS/JS też się wgrywają; odśwież z Cmd+Shift+R. |

---

## Własna domena (opcjonalnie, później)

1. Kup domenę (np. `konsolowypowrot.pl`) w OVH / nazwa.pl / Cloudflare.
2. W GitHub: Settings → Pages → **Custom domain** → wpisz domenę → Save.
3. U rejestratora dodaj rekordy DNS wskazane przez GitHuba (CNAME `www` → `geedek.github.io`,
   rekordy A dla domeny głównej).
4. Zaznacz **Enforce HTTPS**.

---

## Gdzie to wszystko leży

```
index.html            strona główna (karty wpisów)
o-mnie.html           strona „O mnie"
poradniki/            poradniki (retroarch.html + _szablon.html)
data/posts.json       lista wpisów
assets/               style, skrypty, konfiguracja komentarzy
img/                  zrzuty ekranu i okładki
```
