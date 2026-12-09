
## 02.12.2026. – Etapa 1: prva transakcija
Transakcija: adresa pošiljatelja: 0xb9B45187EA815BBbFa348d93BFB5FE8B33E4CB74
Hash: 0x0db0e65a9457892e196591655faa62793e6a275f538b674ee058c73608a6611f
Blok: 12257751
Nonce: 0
Gas used: 21 000
Gas price: 1,500000008 Gwei
Naknada: 0,000031500000168 ETH
Provjera računom: gas used × gas price = naknada (21 000 × 1,500000008 Gwei = 0,000031500000168 ETH)

## 05.12.2026. – Etapa 1: niša i modul
Niša: Trgovina unutar privatne STEAM škole u kojoj bi učenici na osnovu ostvarenih bodova dobivali tokene za kupovinu unutar školske trgovine.
Modul: nagradna trgovina

Pretpostavke: AI je pretpostavio da svaki zadatak nosi fiksan broj bodova, dok sam ja odredio da se bodovi dodjeljuju po uspješnosti rješenja određene grupe zadataka. Razlog tome je da bi dodjela bodova bila pravedna. S fiksnim bodovima učenici na lakšim zadacima mogu ostvariti veći broj bodova bez rješavanja kompleksnijih zadataka dok kada se ocjenjuje cijela grupa zadataka vrednuje se cijela grupa kao zaseban mini projekt.
Pitanje o povratu bodova/tokena nakon kupnje, odbio sam te odlučio da nema povrata nakon kupnje. Kupnja se može obustaviti prije same potvrde plačanja, ali nakon kupnje nema povratka. Odbijen je prijedlog o povratu da bi se izbjegla mogućnost grešaka u samom sustavu kupnje i kako učitelj ne bi vodio preveliku brigu o administraciji tokena.
AI je pretpostavio da učitelj boduje i aktivnost, ali to nije točno. Učitelj boduje samo uspješnost rješenja zadataka gdje rješenje imamo kao dokaz dodjele bodova/tokena. Oduzimanjem mogućnosti dodjele bodova za aktivnost dodajemo sigurnost u pravednu dodjelu bodova na osnovu zadataka.

## 07.12.2026. – Etapa 2: SPEC i kritika
Odradio sam intervju sa AI koji je složio SPEC.md te ga pushao na git. Token sam nazvao SMART token i kratica mu je SMT, token ima 0 decimala. Unutar SPEC.md definirao sam uloge, funkcije i ovlasti. Nakon tog dijela u novom razgovoru sa AI odradio sam kritiku na postojeći SPEC.md gdje je AI vratio svoje opaske, a ja sam odabrao neke od njih. 

| Nalaz | Odluka (prihvaćeno / odbijeno) | Obrazloženje |
|---|---|---|
| A1: uz učitelja i administratora i vlasnik smije ispraviti dodijeljene bodove | Prihvaćeno | Jer je logično da vlasnik ima sve ovlasti, a vlasnik je organizacija |
| A2: nagrada s neograničenom zalihom može se kupiti više puta, a 0 znači nema na stanju | Prihvaćeno | Neke nagrade imaju zalihu (npr. Arduino: kad ga nema na stanju, ne može se kupiti), a neke nemaju (npr. besplatno polugodište nema broj zalihe) |
| B1: nema granica iznosa; dodjela 0 i cijena 0 | Djelomično prihvaćeno: dodjela 0 dopuštena, cijena 0 nije | Dodjela može biti 0 jer učenik na toj grupi zadataka može ne ostvariti bodove; nagrada ne može koštati 0 SMT |
| B2: nema poruka za nepostojeću grupu, nagradu, kupon i dodjelu | Prihvaćeno | Da u slučaju da netko pozove grupu koja ne postoji izađe i poruka zašto je transakcija propala |
| B8: brisanje tokena na kraju školske godine nije u funkcijama | Prihvaćeno: pokreće ga administrator, kuponi istječu | Kako bi svaka školska godina bila fer za svakog učenika svi kreću od 0 |
| C1: strop i limit izdavanja tokena po učitelju | Odbijeno | Granice ne postavlja učitelj, nego cijela organizacija |
| C7: prijenos vlasništva u jednom koraku može zaključati sustav | Prihvaćeno: uvodi se dvokoračni prijenos | Kako bi prijenos vlasništva bio sigurniji i pouzdaniji |

## 07.12.2026. – Etapa 3: sučelje i sljedivost
Tražio sam: od AI-ja sam tražio 2 sučelja iz SPEC.md, ISmartToken i ISmartModul, u contracts/ISmart.sol.
AI je vratio: AI je postavio pitanja gdje idu grupe i bodovi, koji tipovi, koji događaji i treba li IERC20. Također je naveo rupe u SPEC-u.
Provjerio i ispravio: odlučio sam da sve grupe i bodovi idu u ISmartToken. ID-jevi, iznosi i cijene su uint256, a gradivo je string. Događaji koje treba uključiti su dodjela, ispravak, kupnja, označavanje kupona, uloge, vlasništvo, grupe, nagrade, cijene i kraj godine. Zbog rupa koje je AI naveo dopunio sam SPEC i dodao kriterije K29 do K32. Popunio sam Sljedivost. Nakon toga sam sve kompajlirao u Remixu i prošlo je bez upozorenja.
Naučio sam: Daljnjim radom zaključio sam da SPEC će se morati doraditi kroz daljnji razvoj projekta. U SPEC je pisalo da učenik vidi samo svoje bodove, ali sam zaboravio da u blockchainu svatko može vidjeti svačije bodove

## 09.12.2026. – Etapa 3: token i provjera u Remixu
- **Tražio sam:** (dopiši)
- **AI je vratio:** (dopiši)
- **Provjerio i ispravio:** (dopiši)
- **Naučio sam:** (dopiši)

| Kriterij | Što sam kliknuo | Očekivano | Dobiveno (poruka iz konzole) |
|---|---|---|---|
| K1 | | | |
| K3 | | | |
| K11 | | | |