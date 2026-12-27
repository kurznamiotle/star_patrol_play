# Star Patrol: Boss Rush
Wersja sklepowa gry (Google Play). Wersja rodzinna żyje osobno w `gwiezdny_patrol` i nie dzieli z tą ani zapisu, ani rankingu.

- `index.html`: cała gra, `img/` grafiki, `font/` czcionki
- `wersja.json` i `VER` w `index.html` muszą mieć ten sam numer; podbijaj oba przy każdej zmianie
- baza: tabele i funkcje `sp_*` w Supabase (dostęp tylko przez funkcje)

## Języki
Teksty w kodzie są po polsku i idą przez `TX('tekst {0}', wartość)`. Tłumaczenia leżą w `jezyki/xx.js`.
Nowy język: skopiuj `jezyki/en.js` jako np. `jezyki/de.js`, przetłumacz prawe strony i dopisz `['de','Deutsch']` do `LANGS` w `index.html`. Braki pokażą się po angielsku, a listę braków poda `node jezyki/sprawdz.js de`.
Nowy tekst w grze dodawaj od razu do `jezyki/en.js`.

## Aplikacja na Androida
`aplikacja/` pakuje tę samą grę w aplikację (Capacitor) z reklamami AdMob i zakupami Google Play. Buduje ją GitHub (`.github/workflows/android.yml`) po każdej zmianie: wersja testowa jest w Releases.
- `aplikacja/most.src.js`: most między grą a Androidem, w grze widoczny jako `NAT`
- `SIEC` w `index.html`: zmieniaj tylko, gdy zmieni się wymiana danych we wspólnym locie; gracze z różnym `SIEC` nie zagrają razem
- klucz do podpisywania i jego hasło trzymaj w sekretach repozytorium, nigdy w plikach
