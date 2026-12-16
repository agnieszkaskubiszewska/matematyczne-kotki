# Matematyczne Kotki

Gra matematyczna dla dzieci z 3 klasy szkoły podstawowej. 30-dniowe wyzwanie:
każdego dnia trzeba uratować jednego kotka przed 30 szczurami, rozwiązując
zadania matematyczne. Przed walką wybiera się kategorie zadań:

- **Liczenie:** dodawanie i odejmowanie do 300, mnożenie i dzielenie (np. 8 · 9, 63 : 7),
  kolejność działań, brakująca liczba,
- **Czas:** zegar (także zegar ze wskazówkami i „która będzie za 100 godzin”),
  kalendarz, podróże z dniem tygodnia i godziną przyjazdu,
- **Pieniądze i miary:** złote i grosze, długość, masa, pojemność,
- **Inne:** liczby rzymskie, obwód, zadania tekstowe,
- **Angielski:** słówka z zakresu klasy 3 (kolory, zwierzęta, jedzenie, rodzina,
  ubrania, szkoła, dom, pogoda, dni, miesiące, liczby). To dodatek: przychodzi
  wtedy 10 szczurów więcej, a 30 zadań z matematyki zostaje bez zmian.
  Słówka wybiera się z czterech odpowiedzi (także klawiszami 1–4).

Kategorie można też zmienić w trakcie walki („Zmień kategorie zadań” w menu) –
przegonione szczury i błędy zostają, losują się tylko pozostałe zadania.

Zasady:

- dobra odpowiedź – szczur ucieka,
- pierwsza zła odpowiedź – ostrzeżenie i druga szansa na to samo zadanie,
- druga zła odpowiedź – szczury podchodzą bliżej; po 3 takich błędach dopadają kotka,
- uratowane kotki mieszkają w pokoju, a te, których nie udało się uratować, trafiają na cmentarz,
- nagrody za uratowane kotki:
  - po 6 kotkach można urządzać pokój kotków,
  - po kolejnym kotku dziewczynka z obrazka na ścianie wychodzi do pokoju –
    chodzi się nią strzałkami albo W A S D (na ekranie dotykowym przyciskami pod sceną),
  - po 2 następnych kotkach dziewczynka może karmić kotki: przy misce trzeba nacisnąć spację,
- w menu „Trudne zadania” widać wszystkie zadania, przy których padła zła odpowiedź.

Postęp zapisuje się w przeglądarce (localStorage). Dodanie `?test` do adresu
włącza tryb testowy: można grać kilka razy dziennie i wyczyścić postęp.

## Uruchomienie

```bash
npm install
npm run dev
```

Po wypchnięciu na gałąź `main` GitHub Actions buduje grę i publikuje ją na GitHub Pages.
