# Ucho — trening słuchu

Lekka, polskojęzyczna aplikacja do codziennego treningu słuchu muzycznego. Działa w przeglądarce i generuje dźwięk o charakterze szarpanej struny przez Web Audio API — nie wymaga konta, serwera aplikacyjnego ani dodatkowych bibliotek.

## Uruchomienie

W katalogu projektu uruchom:

```sh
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
