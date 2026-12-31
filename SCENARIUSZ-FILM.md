# Scenariusz filmu: RetroArch na Androidzie — krok po kroku

**Długość:** ~12–13 min · **Format:** 16:9, 1080p · **Lektor:** jeden ciągły plik audio + montaż obrazu

## Metadane

- **Tytuł:** RetroArch na Androidzie — konfiguracja krok po kroku (od zera do pierwszej gry)
- **Tagi:** RetroArch, Android, emulacja, handheld, poradnik, retro
- **Opis (skrót):** Cała konfiguracja RetroArch w 15 krokach: instalacja, interfejs ozone, rdzenie, kolekcja gier, sterowanie, skróty, foldery i BIOS, zapisy stanu. Wersja pisana: [link do strony]

## Rozdziały (wpisz do opisu — YouTube zrobi z nich chapters)

```
00:00 Wstęp — co zbudujemy
00:35 Co jest potrzebne (ROM-y, BIOS-y)
01:05 Instalacja RetroArch
02:10 Interfejs: ozone
02:45 Pobieranie rdzeni
04:40 Zapisywanie konfiguracji
05:15 Kolekcja gier (skanowanie)
06:20 Sterowanie i pad
08:20 Skróty klawiszowe
09:20 Foldery i pliki BIOS
10:40 Widoczność menu
11:10 Zapisy stanu
11:50 Pierwsza gra
12:30 Podsumowanie
```

## Plan ujęć (sekcja → co mówisz → co pokazujesz)

| Czas | Mówisz (skrót) | Obraz |
|---|---|---|
| 0:00 | „RetroArch na Androidzie — od zera do pierwszej gry. 15 kroków, bez grzebania w plikach." | **RA instrukcja 1** (okładka) + napis tytułu |
| 0:35 | „Potrzebujesz: konsolę z Androidem, własne ROM-y i BIOS-y. Legalnie, z własnych kopii." | wideo: konsola w ręku (B-roll) |
| 1:05 | „Pobieramy z buildbota wersję nightly, plik aarch64. Instalujemy, dajemy dostęp do plików." | **wideo** (instalacja) + wstawki **RA 3, 4, 5** |
| 2:10 | „Na start zmieniamy interfejs na ozone — jest czytelniejszy." | **RA 6, 7, 8** |
| 2:45 | „Aktualizator online → Pobieranie rdzenia. Lista 16 rdzeni. Potem aktualizujemy zainstalowane." | **RA 10, 9, 11** + tabela rdzeni ze strony (wstawka) |
| 3:40 | „Sugerowane rdzenie — skrót dla początkujących." | **RA 33** |
| 4:40 | „Każda zmiana musi być zapisana: Konfiguracje → Zapisz bieżącą konfigurację." | **RA 12, 13** |
| 5:15 | „Import zawartości → Skanowanie treści → wskazujemy folder z ROM-ami." | **RA 14, 15, 16** |
| 6:20 | „Wyłączamy nakładkę ekranową. Potem Wejście → RetroPad → port 1 → ustaw wszystkie. Analog → Left Analog. Zapisz profil." | **RA 17–25** |
| 8:20 | „W skrótach wyłączamy trzy potwierdzenia — życie staje się prostsze." | **RA 24, 25, 26, 27** |
| 9:20 | „Foldery: System/BIOS, save, save states. BIOS-y luzem w głównym folderze — lista na ekranie." | **RA 28, 29** |
| 10:40 | „Chowamy zbędne pozycje menu." | **RA 30** |
| 11:10 | „Zapisywanie: auto zapis i auto ładowanie stanu + miniatury." | **RA 31** |
| 11:50 | „Pierwsza gra: RetroArch sam poprosi o rdzeń — wybierasz raz." | wideo: start gry |
| 12:30 | „Całość jest na stronie — link w opisie. Pytania w komentarzach." | plansza końcowa + link |

## Jak nagrać (technicznie)

**1. Lektor — osobno, jednym ciągiem**
- Nagraj głos do scenariusza (QuickTime → Nowe nagranie audio, albo Audacity).
- Normalizuj do **−14 LUFS** (poprzedni film był −18,1 — był za cichy).
- Nie nagrywaj głosu „na żywo" z ekranu — łatwiej poprawić.

**2. Obraz z konsoli — dwie drogi**
- **Najprościej:** wbudowany rejestrator ekranu Androida (panel szybkich ustawień) → plik mp4 → przenieś na Maca.
- **Lepiej (możesz pokazać palce/pada):** `brew install scrcpy` → `scrcpy --video-bit-rate=20M` → okno lustra → nagrywasz okno QuickTime'em.

**3. Zrzuty (RA instrukcja N)** — używaj ich tam, gdzie obraz jest statyczny (listy rdzeni, BIOS, menu). To oszczędza czas: nie nagrywasz 30 sekund przewijania listy.

**4. Montaż** — iMovie (masz) albo DaVinci Resolve (darmowe). Kolejność: lektor → wideo → wstawki ze zrzutami → napisy.

**5. Kadr** — konsola jest 4:3: wstaw ją na środku, w tle rozmyte powiększenie tego samego obrazu (żeby nie było czarnych pasów).

## Publiczność — 3 rzeczy, które robią różnicę

1. **Pierwsze 15 sekund**: pokaż efekt końcowy (gra działa), potem „a teraz jak to skonfigurować".
2. **Napisy dolne z nazwą kroku** („07 · Pobieranie rdzeni") — jak w Twoim poprzednim filmie, to działa.
3. **Opis = instrukcja**: wklej rozdziały + link do strony z poradnikiem.

## Po publikacji

- **Shorts (30 s)**: „RetroArch w 3 ustawieniach, które musisz zmienić" → wycinek z sekcji 08/11.
- **Karta końcowa** → strona; **komentarze** → pytania przenieś do FAQ na stronie.
