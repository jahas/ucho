# Ucho — trening słuchu

Lekka, polskojęzyczna aplikacja do codziennego treningu słuchu muzycznego. Działa w przeglądarce i używa Tone.js `Sampler` z lokalnymi próbkami fortepianu; w razie błędu ładowania zachowuje syntetyczne brzmienie zastępcze. Wspólny suwak prędkości zmienia tempo odtwarzania bez zmiany wysokości dźwięków. Zakładka „Pianino” udostępnia klawiaturę do swobodnej gry oraz po siedem trójdźwięków skal jońskiej i eolskiej dla wybranej toniki; każdą skalę można zablokować niezależnie. Opcjonalny tryb wzmacniacza dodaje distortion, splot z IR kolumny Fox AC30 i korekcję EQ.

Próbka IR `public/impulses/fox_ac30.wav` pochodzi z projektu [JS Rocks](https://github.com/vitaliy-bobrov/js-rocks), na licencji MIT; kopię licencji i źródło opisano w `public/impulses/README.md`.
Próbki fortepianu pochodzą z [fuhton/piano-mp3](https://github.com/fuhton/piano-mp3) i są dołączone lokalnie; ich źródłem jest FluidR3 (CC BY 3.0). Atrybucję i mapowanie nut opisano w `public/piano/README.md`.

## Uruchomienie

W katalogu projektu zainstaluj zależności i uruchom serwer:

```sh
npm install
npm start
```

Następnie otwórz <http://localhost:4173>. Dźwięk uruchamia się po naciśnięciu przycisku „Odtwórz dźwięk” (lub klawisza spacji). Wymagana jest przeglądarka obsługująca Web Audio API.

## Ćwiczenia w wersji zero

- **Progresje** — rozpoznawanie 18 progresji durowych, molowych i miksolidyjskich o długości od trzech do pięciu akordów, w tym fragmentu Pachelbela. Odpowiedzi w każdym pytaniu mają taką samą liczbę akordów jak odsłuchiwany przykład.
- **Akordy** — rozróżnianie trójdźwięków durowych i molowych.
- **Interwały** — rozpoznawanie dziewięciu interwałów melodycznych lub harmonicznych, w trybie rosnącym, malejącym albo z dwoma dźwiękami granymi jednocześnie.
- **Dźwięki** — trzy poziomy: gama C-dur, dźwięk C jako punkt odniesienia i rozpoznawany dźwięk; pojedynczy dźwięk z C-dur lub pojedynczy dźwięk z pełnej skali chromatycznej.
- **Gamy** — rozpoznawanie gam durowych w tonacjach C, F, B, G, D i A. B jest tu używane w notacji międzynarodowej i odpowiada polskiemu H.

Sesja trwa do ręcznego wybrania „Nowa sesja”. Aplikacja na bieżąco zlicza zadane pytania, poprawne odpowiedzi i trafność; dźwięk można odtwarzać wielokrotnie.

## Testy

```sh
npm test
```

Produkcję można zbudować poleceniem `npm run build`.
