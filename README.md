# Español Diario

Aplikacja do nauki hiszpańskiego od A1 do B2 (plan na 52 tygodnie): plan dnia 15 lub 30 minut, fiszki z powtórkami (SM-2), 8 typów quizów, rozmówki na role, teksty do czytania i znaczenie każdego słowa po dotknięciu. Interfejs po polsku, ciemny motyw, projektowany pod telefon.

Cała aplikacja to jeden plik: `hiszpanski.html` (czysty JS, bez bibliotek i bez serwera).

## Dwie wersje

| | Artifact w Claude | Wersja instalowana (PWA) |
|---|---|---|
| Plik | `hiszpanski.html` | `docs/index.html` (generowany) |
| Zapis postępu | trwały magazyn Claude + kopia w przeglądarce | tylko na urządzeniu (pamięć przeglądarki) |
| Sofia (rozmowa z AI) | tak | nie (potrzebuje Claude'a) |
| Praca offline | nie | tak |

W wersji instalowanej rób regularny eksport JSON (⚙ → „Pobierz kopię”), bo wyczyszczenie danych strony skasuje postęp.

## Instalacja na telefonie (Android, Chrome)

1. Otwórz adres strony (GitHub Pages) w Chrome.
2. Menu ⋮ → „Zainstaluj aplikację” (albo „Dodaj do ekranu głównego”).
3. Uruchamiasz ją z ikony, działa jak zwykła aplikacja, także bez internetu.

## Publikacja na GitHub Pages

Ustawienia repozytorium → Pages → Source: „Deploy from a branch”, wybierz gałąź i folder `/docs`.

## Zmiany w aplikacji

Edytuj `hiszpanski.html`, potem odśwież wersję instalowaną:

```
python3 make_pwa.py
```

Skrypt przebudowuje `docs/index.html`, `docs/manifest.webmanifest` i `docs/sw.js` (wersja pamięci podręcznej zmienia się razem z treścią, więc telefon pobierze nową wersję przy najbliższym otwarciu z internetem).

Poprzednia zawartość repozytorium (bot MLG Personal Assistant) została usunięta; zostaje w historii gita, ostatni commit przed zmianą: `21e5b00`.
