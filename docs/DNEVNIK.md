# AI dnevnik – SMART Token

## 02.12.2026. – Etapa 1: prva transakcija

Transakcija:
- adresa pošiljatelja: 0xb9B45187EA815BBbFa348d93BFB5FE8B33E4CB74
- hash: 0x0db0e65a9457892e196591655faa62793e6a275f538b674ee058c73608a6611f
- blok: 12257751
- nonce: 0
- gas used: 21 000
- gas price: 1,500000008 Gwei
- naknada: 0,000031500000168 ETH
- provjera računom: gas used × gas price = naknada (21 000 × 1,500000008 Gwei = 0,000031500000168 ETH)

## 05.12.2026. – Etapa 1: niša i modul

**Niša:** trgovina unutar privatne STEAM škole u kojoj učenici na temelju ostvarenih bodova dobivaju tokene za kupovinu u školskoj trgovini.

**Modul:** nagradna trgovina.

**Pretpostavke AI-ja koje sam odbio:**

1. AI je pretpostavio da svaki zadatak nosi fiksan broj bodova, a ja sam odredio da se bodovi dodjeljuju prema uspješnosti rješenja određene grupe zadataka. Razlog je pravednost: s fiksnim bodovima učenici mogu na lakšim zadacima skupiti više bodova bez rješavanja složenijih, a kad se ocjenjuje cijela grupa zadataka, ona se vrednuje kao zaseban mini projekt.
2. Odbio sam povrat bodova/tokena nakon kupnje i odlučio da povrata nema. Kupnja se može obustaviti prije same potvrde plaćanja, ali nakon kupnje povratka nema. Tako se izbjegava mogućnost grešaka u sustavu kupnje, a učitelj ne mora voditi preveliku brigu o administraciji tokena.
3. AI je pretpostavio da učitelj boduje i aktivnost, ali to nije točno. Učitelj boduje samo uspješnost rješenja zadataka, a rješenje je dokaz za dodjelu bodova/tokena. Bez bodova za aktivnost dodjela je pravednija.

## 07.12.2026. – Etapa 2: SPEC i kritika

Odradio sam intervju s AI-jem koji je složio SPEC.md te sam ga pushao na git. Token sam nazvao SMART Token, oznaka mu je SMT i ima 0 decimala. Unutar SPEC.md definirao sam uloge, funkcije i ovlasti. Nakon toga sam u novom razgovoru s AI-jem napravio kritiku postojećeg SPEC.md. AI je vratio svoje primjedbe, a ja sam odabrao neke od njih.

| Nalaz | Odluka (prihvaćeno / odbijeno) | Obrazloženje |
|---|---|---|
| A1: uz učitelja i administratora i vlasnik smije ispraviti dodijeljene bodove | Prihvaćeno | Logično je da vlasnik ima sve ovlasti, a vlasnik je organizacija. |
| A2: nagrada s neograničenom zalihom može se kupiti više puta, a 0 znači da je nema na stanju | Prihvaćeno | Neke nagrade imaju zalihu (npr. Arduino: kad ga nema na stanju, ne može se kupiti), a neke nemaju (npr. besplatno polugodište). |
| B1: nema granica iznosa; dodjela 0 i cijena 0 | Djelomično prihvaćeno: dodjela 0 dopuštena, cijena 0 nije | Dodjela može biti 0 jer učenik na grupi zadataka može ne ostvariti bodove; nagrada ne može koštati 0 SMT. |
| B2: nema poruka za nepostojeću grupu, nagradu, kupon i dodjelu | Prihvaćeno | Ako netko pozove grupu koja ne postoji, poruka objašnjava zašto je transakcija propala. |
| B8: brisanje tokena na kraju školske godine nije u funkcijama | Prihvaćeno: pokreće ga administrator, kuponi istječu | Kako bi svaka školska godina bila fer, svi učenici kreću od 0. |
| C1: strop i limit izdavanja tokena po učitelju | Odbijeno | Granice ne postavlja učitelj, nego cijela organizacija. |
| C7: prijenos vlasništva u jednom koraku može zaključati sustav | Prihvaćeno: uvodi se dvokoračni prijenos | Kako bi prijenos vlasništva bio sigurniji i pouzdaniji. |

## 07.12.2026. – Etapa 3: sučelje i sljedivost

- **Tražio sam:** od AI-ja sam tražio dva sučelja iz SPEC.md, ISmartToken i ISmartModul, u contracts/ISmart.sol.
- **AI je vratio:** pitanja o tome gdje idu grupe i bodovi, koje tipove koristiti, koje događaje uključiti i treba li IERC20. Također je naveo rupe u SPEC-u.
- **Provjerio i ispravio:** odlučio sam da sve grupe i bodovi idu u ISmartToken. ID-jevi, iznosi i cijene su uint256, a gradivo je string. Događaji koje treba uključiti su dodjela, ispravak, kupnja, označavanje kupona, uloge, vlasništvo, grupe, nagrade, cijene i kraj godine. Zbog rupa koje je AI naveo dopunio sam SPEC i dodao kriterije K29 do K32. Popunio sam Sljedivost. Nakon toga sam sve kompajlirao u Remixu i prošlo je bez upozorenja.
- **Naučio sam:** daljnjim radom zaključio sam da će se SPEC morati dorađivati kroz daljnji razvoj projekta. U SPEC-u je pisalo da učenik vidi samo svoje bodove, ali sam zaboravio da na blockchainu svatko može vidjeti svačije bodove.

## 09.12.2026. – Etapa 3: token i provjera u Remixu

- **Tražio sam:** od AI-ja sam tražio da napiše ugovor tokena koji implementira sučelje ISmartToken, da koristi OpenZeppelin (ERC20 i Ownable) i drži se SPEC-a, da ne dodaje funkcije kojih nema u sučelju i da pita ako nešto nije u SPEC-u.
- **AI je vratio:** token, ali i Hardhat datoteke, funkcije kojih nema u sučelju i pravilo za ispravak iz prošle godine.
- **Provjerio i ispravio:** obrisao sam višak datoteka, kompajlirao bez ikakvih upozorenja i provjerio odgovaraju li oznake kriterija koje je upisao AI tablici Sljedivost. Odlučio sam prihvatiti dodane funkcije i upisao ih u SPEC kao K33.
- **Naučio sam:** poruka poslana AI agentu može dovesti do toga da doda više nego što sam tražio. Također sam naučio da OpenZeppelin ima svoj prijenos vlasništva te da ga je trebalo isključiti kako bi radio dvokoračni prijenos.

| Kriterij | Što sam kliknuo | Očekivano | Dobiveno (poruka iz konzole) |
|---|---|---|---|
| K1 | Account 1 (vlasnik): dodajUcitelja(Account 2). Account 2: stvoriGrupu("Arduino", 20), zatim dodijeliBodove(1, Account 3, 15). Zatim balanceOf(Account 3) | Prolazi, saldo 15 SMT | Prolazi, balanceOf = 15 |
| K3 | S Account 3 (nije učitelj) pozvao dodijeliBodove(1, Account 3, 15) | Pada: "Nisi ucitelj" | Pada: "Nisi ucitelj" |
| K11 | S Account 3 pozvao transfer(Account 4, 5) | Pada: "Prijenos tokena nije dopusten" | Pada: "Prijenos tokena nije dopusten" |

![K1](slike/k1.png)
![K3](slike/k3.jpg)
![K11](slike/k11.jpg)

## 09.12.2026. – Etapa 4: Hardhat i modul

- **Tražio sam:** od AI-ja sam tražio da napiše SmartModul.sol koji implementira ISmartModul i s tokenom komunicira preko sučelja, bez dodatnih funkcija i pretpostavki.
- **AI je vratio:** plan i 5 pitanja: tko smije kupiti, broje li se ID-jevi od 1, kojim redoslijedom idu provjere, treba li provjeravati adresu 0 i smije li učitelj kupovati.
- **Provjerio i ispravio:** na pitanja sam odgovorio da samo učenik može kupovati i da se adresa 0 odbija. Dodani su kriteriji K34 ("Nisi ucenik") i K35 ("Adresa tokena ne smije biti nula"). Postavio sam Hardhat 3, obrisao primjere koje je dodao (Counter) i sve se kompajlira.
- **Naučio sam:** u SPEC-u se još uvijek može naći greška iako sam ga više puta provjerio.

## 09.12.2026. – Etapa 4: testovi

- **Tražio sam:** testove u mapi test/ za Hardhat 3, za svaki kriterij K1 do K35, s imenom testa koji počinje oznakom kriterija.
- **AI je vratio:** datoteku test/Smart.ts s 36 testova koji svi prolaze. Neuspješni testovi provjeravaju točnu poruku greške i to da se stanje ne mijenja.
- **Provjerio i ispravio:** pokrenuo sam npx hardhat test i prolazi svih 36 testova.
- **Naučio sam:** AI testira i ono što nisam tražio, pa treba provjeriti svaki test.

## 09.12.2026. – Etapa 4: greška AI-ja 1 – test bez kriterija

- **Tražio sam:** testove za svaki kriterij K1 do K35.
- **AI je vratio:** dva testa s oznakom K23. Drugi je provjeravao poruku "Nisi ovlasten", a za nju nije postojao kriterij.
- **Provjerio i ispravio:** primijetio sam da test nema kriterij, dodao sam K36 i preimenovao test.
- **Naučio sam:** test bez kriterija znači da kod radi nešto što SPEC ne opisuje.

## 09.12.2026. – Etapa 4: greška AI-ja 2 – zastarjela funkcija

- **Tražio sam:** testove u stilu Hardhata 3 s network.connect(), kako piše u uputama.
- **AI je vratio:** testove s network.connect(), koji Hardhat označava kao zastario (deprecated), i varijable tipa any, pa TypeScript ne provjerava pozive.
- **Provjerio i ispravio:** ostavio sam network.connect() jer ga traže upute kolegija i testovi prolaze, ali znam da će u novijim verzijama Hardhata trebati zamjena.
- **Naučio sam:** kod koji danas radi već sutra može zastarjeti i prestati raditi.

## 09.12.2026. – Etapa 4: greška AI-ja 3 – skripta nije radila

- **Tražio sam:** da AI doda K36 i stupac Test u tablicu Sljedivost.
- **AI je vratio:** pokušao je urediti SPEC skriptom koja je pala s greškom "node: command not found", pa je SPEC uredio ručno.
- **Provjerio i ispravio:** AI je usporedio imena testova s tablicom i podudaraju se. Testovi i dalje prolaze, svih 36.
- **Naučio sam:** važno je pročitati što je AI stvarno izvršio, a ne samo konačnu poruku.

## 09.12.2026. – Etapa 5: objava na Sepoliji i sučelje

- **Tražio sam:** da AI napravi Vue sučelje: spajanje MetaMaska, čitanje salda, stvaranje grupe i dodjelu bodova, uz prikaz poruke greške iz ugovora.
- **AI je vratio:** 4 datoteke: contracts.js, stores/wallet.js, HomeView.vue i App.vue. Zatim je potvrdio da su ABI i adrese točni te predložio ispravke: natpis "Ugovor je odbio" nije točan kad korisnik sam odbije transakciju, a ostaci Vue predloška se ne koriste.
- **Provjerio i ispravio:** ugovore sam objavio na Sepoliji preko Remixa i MetaMaska. Remix je kod modula javio grešku, ali sam u MetaMasku vidio da je ugovor ipak objavljen. U pregledniku sam dodijelio 15 bodova i transakcija se uspješno izvršila, a s 25 bodova sam dobio poruku "Greška: Iznos prelazi najveci broj bodova grupe".
- **Naučio sam:** kako povezati svoj ugovor i sučelje s MetaMaskom te kako je moj token javno dostupan na mreži.

![Uspjeh](slike/e5-uspjeh.png)
![Greška](slike/e5-greska.png)
