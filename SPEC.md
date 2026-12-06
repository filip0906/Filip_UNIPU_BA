# Specifikacija: SMART Token (školska nagradna trgovina)

## Opis
Aplikacija za privatnu STEAM školu. Učitelji za riješene grupe zadataka dodjeljuju učenicima tokene (bodove) SMT. Učenici tokene troše u školskoj nagradnoj trgovini (npr. besplatan 3D ispis, izrada uređaja, besplatno polugodište). Cilj je potaknuti učenike na aktivnost i zalaganje.

## Korisnici i uloge
- **Vlasnik:** ima sve ovlasti. Dodaje i uklanja učitelje i administratora te može prenijeti vlasništvo na novu adresu.
- **Administrator (cijelog sustava):** ispravlja dodjelu bodova, dodaje nagrade, mijenja cijene i označava kupone iskorištenima.
- **Učitelj (može ih biti više):** stvara grupe zadataka, dodjeljuje bodove, dodaje nagrade, mijenja cijene i označava kupone iskorištenima.
- **Učenik:** ima SMT na svojoj adresi, kupuje nagrade i vidi samo svoje bodove.
- **Posjetitelj:** adresa bez uloge, nema nikakvih ovlasti.

## Odluke o tokenu
| Odluka | Odgovor |
|---|---|
| Naziv, oznaka, decimale | SMART Token, SMT, 0 decimala |
| Izdavanje | Izdaju učitelji (više njih). Iznos po dodjeli ne smije biti veći od najvećeg broja bodova grupe zadataka; to provjerava ugovor |
| Ukupna količina | Nema gornje granice. Tokeni se brišu na kraju školske godine (mehanizam: vidi Otvorena pitanja) |
| Prenosivost | Nije dopuštena. Učenici ne mogu slati tokene jedni drugima; ne vrijedi ni `transfer` ni `transferFrom` |
| Trošenje | Pri kupnji nagrade tokeni se spaljuju |
| Administratori | Dodaje i uklanja ih vlasnik |
| Gubitak ključa | Vlasnik može unaprijed prenijeti vlasništvo na novu adresu |

## Odluke o modulu
- **Grupe zadataka:** svaki učitelj stvara grupu za pojedino gradivo i određuje joj najveći broj bodova. Najveći broj bodova se poslije ne može mijenjati.
- **Dodjela:** svaki učenik za grupu zadataka dobije bodove samo jednom, a iznos je najviše jednak najvećem broju bodova grupe.
- **Ispravak:** dodijeljeni iznos može se jednom promijeniti. Ispravak smiju napraviti učitelj koji je dodijelio bodove i administrator, i to samo dok učenik nije ništa potrošio. Novi iznos mora biti unutar najvećeg broja bodova grupe. Stari i novi iznos ostaju zapisani kao trag (tko, kada, što).
- **Nagrade:** dodaju ih učitelji i administrator, koji im mogu mijenjati cijenu. Neke nagrade imaju zalihu.
- **Kupnja:** jedan poziv na lancu. Kad prođe, tokeni se spaljuju, zaliha se smanjuje i učenik dobiva kupon. Povrata nakon kupnje nema. Učenik ne može kupiti nagradu bez dovoljno bodova.
- **Kupon:** označavaju ga iskorištenim svaki učitelj i administrator. Iskorišten kupon ne može se ponovno iskoristiti.

## Funkcije
| Funkcija | Tko smije pozvati | Ulazni podaci | Što radi | Kada pada (poruka) |
|---|---|---|---|---|
| `dodajUcitelja` | Vlasnik | adresa | Daje adresi ulogu učitelja | "Nisi vlasnik" |
| `ukloniUcitelja` | Vlasnik | adresa | Oduzima ulogu učitelja | "Nisi vlasnik" |
| `postaviAdministratora` | Vlasnik | adresa, da/ne | Daje ili oduzima ulogu administratora | "Nisi vlasnik" |
| `prenesiVlasnistvo` | Vlasnik | nova adresa | Prenosi vlasništvo na novu adresu | "Nisi vlasnik" |
| `stvoriGrupu` | Učitelj, vlasnik | gradivo, najveći broj bodova | Stvara grupu zadataka | "Nisi ucitelj" |
| `dodijeliBodove` | Učitelj, vlasnik | grupa, učenik, iznos | Izdaje SMT učeniku, jednom po grupi | "Nisi ucitelj"; "Iznos prelazi najveci broj bodova grupe"; "Ucenik je vec dobio bodove za ovu grupu" |
| `ispraviBodove` | Učitelj koji je dodijelio, administrator, vlasnik | grupa, učenik, novi iznos | Jednom mijenja dodijeljeni iznos, uz trag | "Nisi ovlasten za ispravak"; "Ucenik je vec potrosio bodove"; "Iznos prelazi najveci broj bodova grupe"; "Ispravak je vec jednom napravljen" |
| `dodajNagradu` | Učitelj, administrator, vlasnik | cijena, zaliha | Dodaje nagradu u trgovinu | "Nisi ovlasten" |
| `promijeniCijenu` | Učitelj, administrator, vlasnik | nagrada, nova cijena | Mijenja cijenu nagrade | "Nisi ovlasten" |
| `kupiNagradu` | Učenik | nagrada | Spaljuje cijenu, smanjuje zalihu, izdaje kupon | "Nedovoljno bodova"; "Nagrada nije na zalihi" |
| `oznaciKupon` | Učitelj, administrator, vlasnik | kupon | Označava kupon iskorištenim | "Nisi ovlasten"; "Kupon je vec iskoristen" |
| `transfer`, `transferFrom` | Nitko | — | Isključeni | "Prijenos tokena nije dopusten" |

## Matrica ovlasti
| Funkcija | Vlasnik | Administrator | Učitelj | Učenik | Posjetitelj |
|---|---|---|---|---|---|
| `dodajUcitelja` | da | ne | ne | ne | ne |
| `ukloniUcitelja` | da | ne | ne | ne | ne |
| `postaviAdministratora` | da | ne | ne | ne | ne |
| `prenesiVlasnistvo` | da | ne | ne | ne | ne |
| `stvoriGrupu` | da | ne | da | ne | ne |
| `dodijeliBodove` | da | ne | da | ne | ne |
| `ispraviBodove` | da | da | samo ako je dodijelio | ne | ne |
| `dodajNagradu` | da | da | da | ne | ne |
| `promijeniCijenu` | da | da | da | ne | ne |
| `kupiNagradu` | ne | ne | ne | da | ne |
| `oznaciKupon` | da | da | da | ne | ne |
| `transfer`, `transferFrom` | ne | ne | ne | ne | ne |

## Model podataka na lancu
- Uloge adresa (vlasnik, administrator, učitelj).
- Saldo SMT po adresi.
- Grupa zadataka: identifikator, najveći broj bodova, tko ju je stvorio.
- Dodjela po učeniku i grupi: dodijeljeni iznos, tko je dodijelio, je li ispravljena i je li učenik potrošio bodove.
- Nagrada: identifikator, cijena, zaliha.
- Kupon: identifikator, nagrada, učenik, je li iskorišten.
- Događaji za trag: dodjela, ispravak (stari i novi iznos, tko, kada), kupnja, označavanje kupona.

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
- **K15 (uspjeh):** Zadano da je račun vlasnik, kada pozove `prenesiVlasnistvo` s novom adresom, tada je nova adresa vlasnik, a stara više nema ovlasti vlasnika.

## Izvan opsega
- Povrat tokena nakon kupnje.
- Prijenos tokena među učenicima.
- Bodovanje aktivnosti na satu; bodovi se dodjeljuju samo za riješene grupe zadataka.
- Promjena najvećeg broja bodova grupe nakon što je određen.
- Spremanje osobnih podataka na blockchain.

## Otvorena pitanja
1. **Brisanje tokena na kraju školske godine:** tko to pokreće i kako se izvodi (npr. spaljivanje svih salda jednom funkcijom)?
2. **Administrator:** smije li dodavati učitelje ili grupe, i smije li dodijeliti bodove? U matrici je za sada "ne", a potvrditi treba i razliku između vlasnika i administratora.
3. **Zaliha nagrade:** kako se označava nagrada bez zalihe (npr. zaliha 0 = neograničeno) i smije li se zaliha kasnije mijenjati?
4. **Opis i naziv nagrade:** spremaju li se na lancu ili izvan njega?
5. **Ispravak:** pod "ništa potrošio" mislim na cijelo vrijeme (spaljeni iznos učenika je 0). Potvrditi.
6. **Pravednost dodjele izvan ugovora:** tko procjenjuje je li dodjela pravedna (ugovor provjerava samo najveći broj bodova)?

## Sljedivost
(popunjava se u Etapi 3)
