/* ============================================================
   Komentarze — Giscus (GitHub Discussions)
   ------------------------------------------------------------
   Darmowe, bez reklam, bez własnego serwera.
   Jak włączyć (5 minut):
     1. Repozytorium serwisu musi być PUBLICZNE na GitHubie.
     2. W Settings → Features włącz "Discussions".
     3. Wejdź na https://giscus.app/pl
     4. Wpisz nazwę repo (np. geedek/konsolowy-powrot) → wybierz
        kategorię (np. "Komentarze" / "General") → skopiuj
        "data-repo-id" i "data-category-id".
     5. Wklej je niżej i zapisz plik.

   Dopóki repo/repoId/categoryId są puste — strona pokaże
   neutralną informację zamiast komentarzy.
   ============================================================ */

const GISCUS = {
  repo: "geedek/konsolowy-powrot",          // np. "geedek/konsolowy-powrot"
  repoId: "R_kgDOWpMXhA",        // z giscus.app
  category: "Komentarze",
  categoryId: "DIC_kwDOWpMXhM4DO21w",    // z giscus.app
  mapping: "pathname",       // osobny wątek dla każdej podstrony
  lang: "pl",
  theme: "transparent_dark", // pasuje do ciemnego motywu strony
  reactionsEnabled: "1",
  inputPosition: "top",
  lazy: true
};

(function () {
  const mount = document.getElementById('comments-mount');
  const hint = document.getElementById('comments-fallback');
  if (!mount) return;

  if (!GISCUS.repo || !GISCUS.repoId || !GISCUS.categoryId) {
    if (hint) hint.style.display = 'block';
    return;
  }

  if (hint) hint.style.display = 'none';

  const s = document.createElement('script');
  s.src = 'https://giscus.app/client.js';
  s.async = true;
  s.crossOrigin = 'anonymous';
  s.setAttribute('data-repo', GISCUS.repo);
  s.setAttribute('data-repo-id', GISCUS.repoId);
  s.setAttribute('data-category', GISCUS.category);
  s.setAttribute('data-category-id', GISCUS.categoryId);
  s.setAttribute('data-mapping', GISCUS.mapping);
  s.setAttribute('data-strict', '0');
  s.setAttribute('data-reactions-enabled', GISCUS.reactionsEnabled);
  s.setAttribute('data-emit-metadata', '0');
  s.setAttribute('data-input-position', GISCUS.inputPosition);
  s.setAttribute('data-theme', GISCUS.theme);
  s.setAttribute('data-lang', GISCUS.lang);
  if (GISCUS.lazy) s.setAttribute('data-loading', 'lazy');

  mount.appendChild(s);
})();
