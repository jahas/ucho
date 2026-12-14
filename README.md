# Ucho — trening słuchu

Lekka, polskojęzyczna aplikacja do codziennego treningu słuchu muzycznego. Działa w przeglądarce i używa Tone.js `PluckSynth` do syntezy szarpanej struny — nie wymaga konta ani plików z próbkami instrumentów.

## Uruchomienie

W katalogu projektu zainstaluj zależności i uruchom serwer:

```sh
npm install
npm start
```

Następnie otwórz <http://localhost:4173>. Dźwięk uruchamia się po naciśnięciu przycisku „Odtwórz dźwięk” (lub klawisza spacji). Wymagana jest przeglądarka obsługująca Web Audio API.

## Ćwiczenia w wersji zero

- **Progresje** — rozpoznawanie ośmiu progresji akordowych: czterech trzyakordowych i czterech czteroakordowych. Odpowiedzi w każdym pytaniu mają taką samą liczbę akordów jak odsłuchiwany przykład.
- **Akordy** — rozróżnianie trójdźwięków durowych i molowych.
- **Interwały** — rozpoznawanie dziewięciu interwałów melodycznych.
- **Gamy** — rozpoznawanie gam durowych w tonacjach C, F, B, G, D i A. B jest tu używane w notacji międzynarodowej i odpowiada polskiemu H.

Każda sesja ma 10 pytań. Dźwięk można odtwarzać wielokrotnie; po odpowiedzi aplikacja pokazuje informację zwrotną i aktualizuje wynik.

## Testy

```sh
npm test
```

Produkcję można zbudować poleceniem `npm run build`.
