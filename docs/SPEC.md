# Specifikacija: SMART Token (školska nagradna trgovina)

## Opis
Aplikacija za privatnu STEAM školu. Učitelji za riješene grupe zadataka dodjeljuju učenicima tokene (bodove) SMT. Učenici tokene troše u školskoj nagradnoj trgovini (npr. besplatan 3D ispis, izrada uređaja, besplatno polugodište). Cilj je potaknuti učenike na aktivnost i zalaganje.

## Korisnici i uloge
- **Vlasnik:** ima sve ovlasti. Dodaje i uklanja učitelje i administratora te može prenijeti vlasništvo na novu adresu.
- **Administrator (cijelog sustava):** ispravlja dodjelu bodova, dodaje nagrade, mijenja cijene i označava kupone iskorištenima.
- **Učitelj (može ih biti više):** stvara grupe zadataka, dodjeljuje bodove, dodaje nagrade, mijenja cijene i označava kupone iskorištenima.
- **Učenik:** ima SMT na svojoj adresi i kupuje nagrade. Podaci na lancu su javni; aplikacija (web sučelje) učeniku prikazuje samo njegove bodove i kupone, a adrese nisu povezane s imenima na lancu.
- **Posjetitelj:** adresa bez uloge, nema nikakvih ovlasti.

## Odluke o tokenu
| Odluka | Odgovor |
|---|---|
| Naziv, oznaka, decimale | SMART Token, SMT, 0 decimala |
| Izdavanje | Izdaju učitelji (više njih). Iznos po dodjeli ne smije biti veći od najvećeg broja bodova grupe zadataka; to provjerava ugovor |
| Ukupna količina | Nema gornje granice. Na kraju školske godine administrator (ili vlasnik) pokreće brisanje: svi tokeni se spaljuju, a broj školske godine povećava se za 1 |
| Prenosivost | Nije dopuštena. Učenici ne mogu slati tokene jedni drugima; `transfer`, `transferFrom` i `approve` padaju, a `allowance` uvijek vraća 0 |
| Trošenje | Pri kupnji nagrade tokeni se spaljuju. Spaljivati smije samo ugovor trgovine (modul), i to funkcijom `spaliZaKupnju`. Adresu modula postavlja vlasnik u tokenu i smije je kasnije zamijeniti novom; od zamjene spaljivati smije samo novi modul |
| Implementacija | OpenZeppelin Contracts 5.x: `ERC20` i `Ownable` (konstruktor `Ownable(msg.sender)`). Provjere ovlasti pišu se s `require` i porukama iz ove specifikacije, a ne s OZ-ovim custom greškama |
| Brisanje na kraju godine | Ugovor vodi popis adresa koje su u tekućoj godini dobile SMT. Na kraju godine svakoj spaljuje cijeli saldo (emitiraju se `Transfer` događaji), briše popis i povećava broj školske godine za 1. Trošak plina raste s brojem učenika na popisu |
| Naslijeđene funkcije vlasništva | `transferOwnership` i `renounceOwnership` iz OZ `Ownable` uvijek padaju. Vlasništvo se prenosi samo u dva koraka (`prenesiVlasnistvo`, `prihvatiVlasnistvo`) i ugovor ne može ostati bez vlasnika |
| Nova godina i grupe | Učenik za istu grupu zadataka nikad ne dobiva bodove ponovno, ni u novoj godini. Za novu godinu učitelj stvara novu grupu |
| Potrošnja za ispravak | "Potrošio" znači da je učenik ikada kupio nagradu (ukupno spaljeno kupnjom veće od 0). Spaljivanje na kraju godine se ne računa. Ispravak dodjele iz prošle godine mijenja samo zapis i ostavlja trag, a ne izdaje ni ne spaljuje tokene |
| Administratori | Dodaje i uklanja ih vlasnik |
| Gubitak ključa | Vlasnik može unaprijed prenijeti vlasništvo na novu adresu, u dva koraka: vlasnik predloži novu adresu, a nova adresa mora potvrditi preuzimanje. Do potvrde stara adresa ostaje vlasnik |

## Odluke o modulu
- **Grupe zadataka:** svaki učitelj stvara grupu za pojedino gradivo i određuje joj najveći broj bodova. Najveći broj bodova se poslije ne može mijenjati.
- **Dodjela:** svaki učenik za grupu zadataka dobije bodove samo jednom, a iznos je najviše jednak najvećem broju bodova grupe. Dodjela od 0 bodova je dopuštena (učenik može na grupi zadataka ostvariti 0 bodova), ali troši jedinu dodjelu učeniku u toj grupi; poslije se može jednom ispraviti.
- **Granice:** grupa zadataka ne može imati najveći broj bodova 0, a nagrada ne može koštati 0 SMT.
- **Ispravak:** dodijeljeni iznos može se jednom promijeniti. Ispravak smiju napraviti učitelj koji je dodijelio bodove (samo dok ima ulogu učitelja), administrator i vlasnik, i to samo dok učenik nije ništa potrošio. Novi iznos mora biti unutar najvećeg broja bodova grupe. Stari i novi iznos ostaju zapisani kao trag (tko, kada, što). Ispravak dodjele iz prethodne školske godine mijenja samo zapis, a ne izdaje ni spaljuje tokene. Učenik koji je bilo kada nešto kupio više ne može dobiti ispravak.
- **Nagrade:** dodaju ih učitelji i administrator, koji im mogu mijenjati cijenu. Neke nagrade imaju zalihu (npr. Arduino), a neke nemaju (npr. besplatno polugodište). Zaliha 0 znači da nagrade nema na stanju. Najveći mogući broj (`type(uint256).max`) znači da je zaliha neograničena i ne smanjuje se pri kupnji.
- **Kupnja:** jedan poziv na lancu. Kad prođe, tokeni se spaljuju, zaliha se smanjuje i učenik dobiva kupon. Povrata nakon kupnje nema. Učenik ne može kupiti nagradu bez dovoljno bodova.
- **Kupon:** označavaju ga iskorištenim svaki učitelj i administrator. Iskorišten kupon ne može se ponovno iskoristiti. Kupon pamti broj školske godine u kojoj je kupljen i vrijedi samo u toj godini; kad se godina završi, neiskorišteni kupon je istekao.
- **Podjela na ugovore:** token (`ISmartToken`) sadrži ERC-20 dio, uloge, vlasništvo, modul i spaljivanje (`spaliZaKupnju`), grupe, dodjelu, ispravak i kraj godine. Modul (`ISmartModul`) sadrži nagrade, kupnju i kupone.
- **Tipovi:** identifikatori (grupa, nagrada, kupon), iznosi, cijene i zalihe su `uint256`; gradivo je `string`. `stvoriGrupu`, `dodajNagradu` i `kupiNagradu` vraćaju novi identifikator.

## Funkcije
| Funkcija | Tko smije pozvati | Ulazni podaci | Što radi | Kada pada (poruka) |
|---|---|---|---|---|
| `dodajUcitelja` | Vlasnik | adresa | Daje adresi ulogu učitelja | "Nisi vlasnik" |
| `ukloniUcitelja` | Vlasnik | adresa | Oduzima ulogu učitelja | "Nisi vlasnik" |
| `postaviAdministratora` | Vlasnik | adresa, da/ne | Daje ili oduzima ulogu administratora | "Nisi vlasnik" |
| `prenesiVlasnistvo` | Vlasnik | nova adresa | Predlaže novu adresu kao vlasnika; do potvrde stara adresa ostaje vlasnik | "Nisi vlasnik" |
| `prihvatiVlasnistvo` | Predložena adresa | — | Potvrđuje preuzimanje; predložena adresa postaje vlasnik, a stara gubi ovlasti vlasnika | "Nisi predlozeni vlasnik" |
| `stvoriGrupu` | Učitelj, vlasnik | gradivo, najveći broj bodova | Stvara grupu zadataka | "Nisi ucitelj"; "Najveci broj bodova mora biti veci od nule" |
| `dodijeliBodove` | Učitelj, vlasnik | grupa, učenik, iznos | Izdaje SMT učeniku, jednom po grupi | "Nisi ucitelj"; "Iznos prelazi najveci broj bodova grupe"; "Ucenik je vec dobio bodove za ovu grupu"; "Grupa ne postoji" |
| `ispraviBodove` | Učitelj koji je dodijelio, administrator, vlasnik | grupa, učenik, novi iznos | Jednom mijenja dodijeljeni iznos, uz trag | "Nisi ovlasten za ispravak"; "Ucenik je vec potrosio bodove"; "Iznos prelazi najveci broj bodova grupe"; "Ispravak je vec jednom napravljen"; "Dodjela ne postoji" |
| `dodajNagradu` | Učitelj, administrator, vlasnik | cijena, zaliha | Dodaje nagradu u trgovinu | "Nisi ovlasten"; "Cijena mora biti veca od nule" |
| `promijeniCijenu` | Učitelj, administrator, vlasnik | nagrada, nova cijena | Mijenja cijenu nagrade | "Nisi ovlasten"; "Cijena mora biti veca od nule"; "Nagrada ne postoji" |
| `kupiNagradu` | Učenik | nagrada | Spaljuje cijenu, smanjuje zalihu, izdaje kupon | "Nisi ucenik" (pozivatelj je vlasnik, administrator ili učitelj); "Nedovoljno bodova"; "Nagrada nije na zalihi"; "Nagrada ne postoji" |
| `oznaciKupon` | Učitelj, administrator, vlasnik | kupon | Označava kupon iskorištenim | "Nisi ovlasten"; "Kupon je vec iskoristen"; "Kupon je istekao"; "Kupon ne postoji" |
| konstruktor modula | Svatko (pri postavljanju ugovora) | adresa tokena | Postavlja adresu tokena s kojim modul radi | "Adresa tokena ne smije biti nula" |
| `nagrada` | Svatko (view) | nagrada | Vraća cijenu i zalihu | "Nagrada ne postoji" |
| `kupon` | Svatko (view) | kupon | Vraća nagradu, učenika, godinu, je li iskorišten i je li istekao | "Kupon ne postoji" |
| `zavrsiSkolskuGodinu` | Administrator, vlasnik | — | Spaljuje sve tokene (saldo svih učenika postaje 0) i povećava broj školske godine za 1; time neiskorišteni kuponi istječu | "Nisi ovlasten" |
| `postaviModul` | Vlasnik | adresa modula | Postavlja ili zamjenjuje ugovor trgovine koji smije spaljivati SMT pri kupnji | "Nisi vlasnik" |
| `spaliZaKupnju` | Samo postavljeni modul | učenik, iznos | Spaljuje iznos SMT s adrese učenika pri kupnji nagrade | "Nisi ovlasten" |
| `transfer`, `transferFrom`, `approve` | Nitko | — | Isključeni | "Prijenos tokena nije dopusten" |
| `transferOwnership`, `renounceOwnership` | Nitko | — | Isključeni (naslijeđeni iz OZ `Ownable`) jer se vlasništvo prenosi samo u dva koraka | "Koristi prenesiVlasnistvo" |

## Matrica ovlasti
| Funkcija | Vlasnik | Administrator | Učitelj | Učenik | Posjetitelj |
|---|---|---|---|---|---|
| `dodajUcitelja` | da | ne | ne | ne | ne |
| `ukloniUcitelja` | da | ne | ne | ne | ne |
| `postaviAdministratora` | da | ne | ne | ne | ne |
| `prenesiVlasnistvo` | da | ne | ne | ne | ne |
| `prihvatiVlasnistvo` | samo ako je predložena adresa | samo ako je predložena adresa | samo ako je predložena adresa | samo ako je predložena adresa | samo ako je predložena adresa |
| `stvoriGrupu` | da | ne | da | ne | ne |
| `dodijeliBodove` | da | ne | da | ne | ne |
| `ispraviBodove` | da | da | samo ako je dodijelio | ne | ne |
| `dodajNagradu` | da | da | da | ne | ne |
| `promijeniCijenu` | da | da | da | ne | ne |
| `kupiNagradu` | ne ("Nisi ucenik") | ne ("Nisi ucenik") | ne ("Nisi ucenik") | da | ne |
| `oznaciKupon` | da | da | da | ne | ne |
| konstruktor modula | da | da | da | da | da |
| `nagrada`, `kupon` (view) | da | da | da | da | da |
| `zavrsiSkolskuGodinu` | da | da | ne | ne | ne |
| `postaviModul` | da | ne | ne | ne | ne |
| `spaliZaKupnju` | ne | ne | ne | ne | ne (samo postavljeni modul) |
| `transfer`, `transferFrom`, `approve` | ne | ne | ne | ne | ne |
| `transferOwnership`, `renounceOwnership` | ne | ne | ne | ne | ne |

## Model podataka na lancu
- Uloge adresa (vlasnik, administrator, učitelj) i predložena adresa novog vlasnika dok prijenos nije potvrđen.
- Saldo SMT po adresi.
- Broj trenutne školske godine i adresa modula (trgovine).
- Grupa zadataka: identifikator, najveći broj bodova, tko ju je stvorio.
- Dodjela po učeniku i grupi: postoji li, dodijeljeni iznos, tko je dodijelio, je li ispravljena i je li učenik potrošio bodove.
- Nagrada: identifikator, cijena, zaliha.
- Kupon: identifikator, nagrada, učenik, školska godina kupnje, je li iskorišten (je li istekao računa se iz godine).
- Događaji za trag: dodjela, ispravak (stari i novi iznos, tko, i vrijeme kao zaseban parametar), kupnja, označavanje kupona. Uz njih događaji za dodavanje i uklanjanje učitelja, postavljanje administratora, prijedlog i preuzimanje vlasništva, postavljanje modula, stvaranje grupe (s gradivom), dodavanje nagrade, promjenu cijene i završetak školske godine. Kod ostalih događaja vrijeme se čita iz bloka.

## Što se NE sprema na blockchain
- Imena i drugi osobni podaci učenika i učitelja. Povezanost adrese s osobom vodi škola izvan lanca.
- Dokazi rješenja zadataka (rješenja) i ocjene izvan iznosa bodova.

## Kriteriji prihvaćanja
- **K1 (uspjeh):** Zadano da je račun učitelj, da grupa ima najveći broj bodova 20 i da učenik nije dobio bodove za tu grupu, kada učitelj dodijeli 15 bodova, tada učenik ima saldo 15 SMT i zabilježen je događaj dodjele.
- **K2 (neuspjeh):** Zadano da grupa ima najveći broj bodova 20, kada učitelj pokuša dodijeliti 25, tada transakcija pada s porukom "Iznos prelazi najveci broj bodova grupe", a saldo se ne mijenja.
- **K3 (neuspjeh):** Zadano da račun nije učitelj ni vlasnik (npr. učenik), kada pozove `dodijeliBodove`, tada transakcija pada s porukom "Nisi ucitelj", a saldo se ne mijenja.
- **K4 (neuspjeh):** Zadano da je učenik već dobio bodove za grupu, kada učitelj ponovno pozove `dodijeliBodove` za isti par učenik i grupa, tada transakcija pada s porukom "Ucenik je vec dobio bodove za ovu grupu".
- **K5 (uspjeh):** Zadano da je učitelj dodijelio učeniku 15 bodova u grupi s najvećim brojem 20 i da učenik nije ništa potrošio, kada isti učitelj pozove `ispraviBodove` s novim iznosom 18, tada je saldo učenika 18 i zabilježen je trag sa starim iznosom 15, novim iznosom 18, tko i kada.
- **K6 (neuspjeh):** Zadano da je učenik potrošio dio bodova kupnjom, kada učitelj pozove `ispraviBodove`, tada transakcija pada s porukom "Ucenik je vec potrosio bodove".
- **K7 (neuspjeh):** Zadano da račun nije učitelj koji je dodijelio bodove, a nije ni administrator ni vlasnik, kada pozove `ispraviBodove`, tada transakcija pada s porukom "Nisi ovlasten za ispravak".
- **K8 (uspjeh):** Zadano da učenik ima 30 SMT, da nagrada košta 20 i ima zalihu 3, kada učenik pozove `kupiNagradu`, tada učenik ima 10 SMT, ukupna količina tokena smanjena je za 20 (tokeni spaljeni), zaliha je 2 i učenik je dobio kupon.
- **K9 (neuspjeh):** Zadano da učenik ima 10 SMT, a nagrada košta 20, kada pozove `kupiNagradu`, tada transakcija pada s porukom "Nedovoljno bodova", a saldo i zaliha se ne mijenjaju.
- **K10 (neuspjeh):** Zadano da nagrada ima zalihu 0, kada učenik s dovoljno bodova pozove `kupiNagradu`, tada transakcija pada s porukom "Nagrada nije na zalihi", a saldo se ne mijenja.
- **K11 (neuspjeh):** Zadano da učenik ima 10 SMT, kada pozove `transfer` prema drugoj adresi, tada transakcija pada s porukom "Prijenos tokena nije dopusten", a saldi se ne mijenjaju. Isto vrijedi za `transferFrom`.
- **K12 (uspjeh):** Zadano da učenik ima neiskorišten kupon, kada učitelj pozove `oznaciKupon`, tada je kupon označen iskorištenim.
- **K13 (neuspjeh):** Zadano da je kupon već iskorišten, kada učitelj ili administrator ponovno pozove `oznaciKupon`, tada transakcija pada s porukom "Kupon je vec iskoristen".
- **K14 (neuspjeh):** Zadano da račun nije vlasnik, kada pozove `dodajUcitelja`, tada transakcija pada s porukom "Nisi vlasnik", a uloga se ne mijenja.
- **K15 (uspjeh):** Zadano da je račun vlasnik, kada pozove `prenesiVlasnistvo` s novom adresom, tada je nova adresa zabilježena kao predložena, a stara adresa i dalje ima ovlasti vlasnika.
- **K27 (uspjeh):** Zadano da je nova adresa predložena kao vlasnik, kada ta adresa pozove `prihvatiVlasnistvo`, tada je ona vlasnik, a stara adresa na svakoj funkciji koja traži vlasnika pada s porukom "Nisi vlasnik".
- **K28 (neuspjeh):** Zadano da je nova adresa predložena kao vlasnik, kada neka druga adresa pozove `prihvatiVlasnistvo`, tada transakcija pada s porukom "Nisi predlozeni vlasnik", a stara adresa ostaje vlasnik.

- **K16 (uspjeh):** Zadano da je račun administrator, da učenici imaju salda veća od 0 i da postoji neiskorišteni kupon, kada pozove `zavrsiSkolskuGodinu`, tada su svi saldi 0, ukupna količina tokena je 0 i kupon je istekao.
- **K17 (neuspjeh):** Zadano da račun nije administrator ni vlasnik (npr. učitelj), kada pozove `zavrsiSkolskuGodinu`, tada transakcija pada s porukom "Nisi ovlasten", a saldi i kuponi se ne mijenjaju.
- **K18 (neuspjeh):** Zadano da je kupon istekao nakon završetka školske godine, kada učitelj pozove `oznaciKupon`, tada transakcija pada s porukom "Kupon je istekao".
- **K19 (uspjeh):** Zadano da nagrada ima neograničenu zalihu (najveći mogući broj) i da učenik ima dovoljno bodova, kada učenik pozove `kupiNagradu`, tada kupnja prolazi, tokeni su spaljeni, kupon je izdan, a zaliha ostaje neograničena.

- **K20 (uspjeh):** Zadano da grupa ima najveći broj bodova 20, kada učitelj dodijeli točno 20 bodova, tada transakcija prolazi i učenik ima saldo 20 SMT.
- **K21 (uspjeh):** Zadano da grupa ima najveći broj bodova 20 i da učenik nije dobio bodove za nju, kada učitelj dodijeli 0 bodova, tada transakcija prolazi, saldo učenika se ne mijenja, a učeniku za tu grupu više nije moguća nova dodjela (samo jedan ispravak).
- **K22 (neuspjeh):** Zadano da je račun učitelj, kada pozove `stvoriGrupu` s najvećim brojem bodova 0, tada transakcija pada s porukom "Najveci broj bodova mora biti veci od nule", a grupa se ne stvara.
- **K23 (neuspjeh):** Zadano da je račun učitelj, kada pozove `dodajNagradu` ili `promijeniCijenu` s cijenom 0, tada transakcija pada s porukom "Cijena mora biti veca od nule", a nagrada i cijena se ne mijenjaju.

- **K24 (neuspjeh):** Zadano da grupa 999 ne postoji, kada učitelj pozove `dodijeliBodove` za grupu 999, tada transakcija pada s porukom "Grupa ne postoji", a saldo se ne mijenja.
- **K25 (neuspjeh):** Zadano da učenik nije dobio bodove za grupu, kada učitelj pozove `ispraviBodove` za tog učenika i grupu, tada transakcija pada s porukom "Dodjela ne postoji", a saldo se ne mijenja.
- **K26 (neuspjeh):** Zadano da nagrada ili kupon ne postoje, kada netko pozove `kupiNagradu`, `promijeniCijenu` ili `oznaciKupon` s tim identifikatorom, tada transakcija pada s porukom "Nagrada ne postoji", odnosno "Kupon ne postoji", a stanje se ne mijenja.

- **K29 (uspjeh):** Zadano da je adresa učitelj, kada vlasnik pozove `ukloniUcitelja` za tu adresu, tada adresa više nije učitelj i njezin poziv `dodijeliBodove` pada s porukom "Nisi ucitelj".
- **K30 (neuspjeh):** Zadano da račun nije vlasnik, kada pozove `postaviAdministratora` ili `postaviModul`, tada transakcija pada s porukom "Nisi vlasnik", a uloge i adresa modula se ne mijenjaju.
- **K31 (neuspjeh):** Zadano da učenik ima 10 SMT, kada pozove `approve` za drugu adresu, tada transakcija pada s porukom "Prijenos tokena nije dopusten", a `allowance` ostaje 0.
- **K32 (neuspjeh):** Zadano da adresa nije postavljeni modul, kada pozove `spaliZaKupnju` za učenika, tada transakcija pada s porukom "Nisi ovlasten", a saldo se ne mijenja.
- **K33 (neuspjeh):** Zadano da je račun vlasnik, kada pozove `transferOwnership` ili `renounceOwnership`, tada transakcija pada s porukom "Koristi prenesiVlasnistvo", a vlasnik se ne mijenja.
- **K34 (neuspjeh):** Zadano da je račun učitelj i ima dovoljno SMT za nagradu koja postoji i ima zalihu, kada pozove `kupiNagradu`, tada transakcija pada s porukom "Nisi ucenik", a saldo, zaliha i kuponi se ne mijenjaju.
- **K35 (neuspjeh):** Zadano da se modul postavlja s adresom tokena 0, kada se pokrene konstruktor modula, tada postavljanje pada s porukom "Adresa tokena ne smije biti nula".
- **K36 (neuspjeh):** Zadano da račun nije vlasnik, administrator ni učitelj, kada pozove `dodajNagradu` ili `promijeniCijenu`, tada transakcija pada s porukom "Nisi ovlasten".

## Izvan opsega
- Povrat tokena nakon kupnje.
- Prijenos tokena među učenicima.
- Bodovanje aktivnosti na satu; bodovi se dodjeljuju samo za riješene grupe zadataka.
- Promjena najvećeg broja bodova grupe nakon što je određen.
- Spremanje osobnih podataka na blockchain.

## Otvorena pitanja
1. **Administrator:** smije li dodavati učitelje ili grupe, i smije li dodijeliti bodove? U matrici je za sada "ne", a potvrditi treba i razliku između vlasnika i administratora.
2. **Opis i naziv nagrade:** spremaju li se na lancu ili izvan njega?
3. **Pravednost dodjele izvan ugovora:** tko procjenjuje je li dodjela pravedna (ugovor provjerava samo najveći broj bodova)?

## Sljedivost
| Funkcija | Kriteriji | Test |
|---|---|---|
| `dodajUcitelja` | K14, K27 | "K14: ne-vlasnik ne smije dodati ucitelja"<br>"K27: novi vlasnik prihvati, stari pada s Nisi vlasnik" |
| `ukloniUcitelja` | K27, K29 | "K27: novi vlasnik prihvati, stari pada s Nisi vlasnik"<br>"K29: uklonjeni ucitelj ne moze dodijeliti bodove" |
| `postaviAdministratora` | K27, K30 | "K27: novi vlasnik prihvati, stari pada s Nisi vlasnik"<br>"K30: ne-vlasnik ne smije postaviti administratora ni modul" |
| `postaviModul` | K27, K30 | "K27: novi vlasnik prihvati, stari pada s Nisi vlasnik"<br>"K30: ne-vlasnik ne smije postaviti administratora ni modul" |
| `prenesiVlasnistvo` | K15, K27 | "K15: prijedlog novog vlasnika, stari i dalje vlasnik"<br>"K27: novi vlasnik prihvati, stari pada s Nisi vlasnik" |
| `prihvatiVlasnistvo` | K27, K28 | "K27: novi vlasnik prihvati, stari pada s Nisi vlasnik"<br>"K28: druga adresa ne moze prihvatiti vlasnistvo" |
| `stvoriGrupu` | K22 | "K22: grupa s najvecim brojem bodova 0 pada" |
| `dodijeliBodove` | K1, K2, K3, K4, K20, K21, K24 | "K1: ucitelj dodijeli 15 bodova u grupi s najvise 20"<br>"K2: dodjela iznad najveceg broja bodova pada"<br>"K3: ucenik ne smije dodijeliti bodove"<br>"K4: druga dodjela za isti par ucenik i grupa pada"<br>"K20: dodjela tocno najveceg broja bodova prolazi"<br>"K21: dodjela 0 bodova prolazi i trosi jedinu dodjelu"<br>"K24: dodjela za nepostojecu grupu 999 pada" |
| `ispraviBodove` | K5, K6, K7, K21, K25 | "K5: isti ucitelj ispravi 15 na 18 uz trag"<br>"K6: ispravak nakon kupnje pada"<br>"K7: drugi ucitelj ne smije ispraviti tudu dodjelu"<br>"K21: dodjela 0 bodova prolazi i trosi jedinu dodjelu"<br>"K25: ispravak nepostojece dodjele pada" |
| `zavrsiSkolskuGodinu` | K16, K17, K18 | "K16: administrator zavrsi godinu, saldi 0 i kupon istekao"<br>"K17: ucitelj ne smije zavrsiti godinu"<br>"K18: oznacavanje isteklog kupona pada" |
| `spaliZaKupnju` | K6, K8, K19, K32 | "K6: ispravak nakon kupnje pada"<br>"K8: kupnja spaljuje 20, smanjuje zalihu i izdaje kupon"<br>"K19: kupnja nagrade s neogranicenom zalihom"<br>"K32: adresa koja nije modul ne smije spaljivati" |
| `transfer`, `transferFrom` | K11 | "K11: transfer i transferFrom padaju" |
| `approve`, `allowance` | K31 | "K31: approve pada, allowance ostaje 0" |
| `transferOwnership`, `renounceOwnership` | K33 | "K33: transferOwnership i renounceOwnership padaju" |
| `dodajNagradu` | K23, K36 | "K23: cijena 0 pri dodavanju i promjeni pada"<br>"K36: posjetitelj ne smije dodati nagradu ni promijeniti cijenu" |
| `promijeniCijenu` | K23, K26, K36 | "K23: cijena 0 pri dodavanju i promjeni pada"<br>"K26: nepostojeca nagrada ili kupon"<br>"K36: posjetitelj ne smije dodati nagradu ni promijeniti cijenu" |
| `kupiNagradu` | K6, K8, K9, K10, K19, K26, K34 | "K6: ispravak nakon kupnje pada"<br>"K8: kupnja spaljuje 20, smanjuje zalihu i izdaje kupon"<br>"K9: kupnja bez dovoljno bodova pada"<br>"K10: kupnja nagrade sa zalihom 0 pada"<br>"K19: kupnja nagrade s neogranicenom zalihom"<br>"K26: nepostojeca nagrada ili kupon"<br>"K34: ucitelj, administrator i vlasnik ne smiju kupovati" |
| `oznaciKupon` | K12, K13, K18, K26 | "K12: ucitelj oznaci kupon iskoristenim"<br>"K13: ponovno oznacavanje kupona pada"<br>"K18: oznacavanje isteklog kupona pada"<br>"K26: nepostojeca nagrada ili kupon" |
| konstruktor modula | K35 | "K35: deploy modula s adresom tokena 0 pada" |
| `nagrada` | K8, K10, K19, K23, K26 | "K8: kupnja spaljuje 20, smanjuje zalihu i izdaje kupon"<br>"K10: kupnja nagrade sa zalihom 0 pada"<br>"K19: kupnja nagrade s neogranicenom zalihom"<br>"K23: cijena 0 pri dodavanju i promjeni pada"<br>"K26: nepostojeca nagrada ili kupon" |
| `kupon` | K8, K12, K13, K16, K18, K26 | "K8: kupnja spaljuje 20, smanjuje zalihu i izdaje kupon"<br>"K12: ucitelj oznaci kupon iskoristenim"<br>"K13: ponovno oznacavanje kupona pada"<br>"K16: administrator zavrsi godinu, saldi 0 i kupon istekao"<br>"K18: oznacavanje isteklog kupona pada"<br>"K26: nepostojeca nagrada ili kupon" |
