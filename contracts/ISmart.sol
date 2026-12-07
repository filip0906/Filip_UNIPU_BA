// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC20Metadata} from "@openzeppelin/contracts/token/ERC20/extensions/IERC20Metadata.sol";

/// @title ISmartToken
/// @notice SMART Token (SMT, 0 decimala): token, uloge, vlasništvo, grupe zadataka,
///         dodjela i ispravak bodova te završetak školske godine.
/// @dev Nasljeđuje IERC20Metadata (IERC20 + name/symbol/decimals).
///      Transfer i Approval događaji dolaze iz IERC20.
interface ISmartToken is IERC20Metadata {
    // ─────────────────────────────── Događaji ───────────────────────────────

    /// @notice Vlasnik je adresi dao ulogu učitelja.
    event UciteljDodan(address indexed ucitelj);

    /// @notice Vlasnik je adresi oduzeo ulogu učitelja.
    event UciteljUklonjen(address indexed ucitelj);

    /// @notice Vlasnik je adresi dao (aktivan = true) ili oduzeo (false) ulogu administratora.
    event AdministratorPostavljen(address indexed administrator, bool aktivan);

    /// @notice Vlasnik je predložio novu adresu kao vlasnika.
    event PrijenosVlasnistvaPredlozen(address indexed trenutniVlasnik, address indexed predlozeniVlasnik);

    /// @notice Predložena adresa potvrdila je preuzimanje vlasništva.
    event VlasnistvoPreneseno(address indexed stariVlasnik, address indexed noviVlasnik);

    /// @notice Vlasnik je postavio (ili zamijenio) adresu ugovora trgovine koji smije spaljivati SMT.
    event ModulPostavljen(address indexed modul);

    /// @notice Stvorena je grupa zadataka.
    event GrupaStvorena(uint256 indexed grupaId, address indexed stvorio, string gradivo, uint256 najveciBrojBodova);

    /// @notice Trag dodjele bodova (SPEC: Model podataka – događaji za trag).
    event BodoviDodijeljeni(uint256 indexed grupaId, address indexed ucenik, address indexed dodijelio, uint256 iznos);

    /// @notice Trag ispravka: stari i novi iznos, tko i kada (SPEC: Model podataka – događaji za trag).
    event BodoviIspravljeni(
        uint256 indexed grupaId,
        address indexed ucenik,
        address indexed ispravio,
        uint256 stariIznos,
        uint256 noviIznos,
        uint256 vrijeme
    );

    /// @notice Školska godina je završena: svi tokeni spaljeni, broj školske godine povećan za 1
    ///         (time su neiskorišteni kuponi iz prethodne godine istekli).
    event SkolskaGodinaZavrsena(address indexed pokrenuo);

    // ─────────────────────────── Uloge i vlasništvo ─────────────────────────

    /// @notice Daje adresi ulogu učitelja.
    /// @dev Uloga: Vlasnik. Pada: "Nisi vlasnik".
    /// SPEC: K14, K27
    function dodajUcitelja(address ucitelj) external;

    /// @notice Oduzima adresi ulogu učitelja.
    /// @dev Uloga: Vlasnik. Pada: "Nisi vlasnik".
    /// SPEC: K27, K29
    function ukloniUcitelja(address ucitelj) external;

    /// @notice Daje (aktivan = true) ili oduzima (false) ulogu administratora.
    /// @dev Uloga: Vlasnik. Pada: "Nisi vlasnik".
    /// SPEC: K27, K30
    function postaviAdministratora(address administrator, bool aktivan) external;

    /// @notice Postavlja adresu ugovora trgovine (modula) koji smije spaljivati SMT pri kupnji.
    ///         Vlasnik je smije kasnije zamijeniti.
    /// @dev Uloga: Vlasnik. Pada: "Nisi vlasnik".
    /// SPEC: K27, K30
    function postaviModul(address modul) external;

    /// @notice Predlaže novu adresu kao vlasnika; do potvrde stara adresa ostaje vlasnik.
    /// @dev Uloga: Vlasnik. Pada: "Nisi vlasnik".
    /// SPEC: K15, K27
    function prenesiVlasnistvo(address noviVlasnik) external;

    /// @notice Potvrđuje preuzimanje vlasništva; stara adresa gubi ovlasti vlasnika.
    /// @dev Uloga: samo predložena adresa. Pada: "Nisi predlozeni vlasnik".
    /// SPEC: K27, K28
    function prihvatiVlasnistvo() external;

    // ──────────────────────── Grupe zadataka i bodovi ───────────────────────

    /// @notice Stvara grupu zadataka za gradivo; najveći broj bodova kasnije se ne može mijenjati.
    /// @dev Uloga: Učitelj, Vlasnik.
    ///      Pada: "Nisi ucitelj"; "Najveci broj bodova mora biti veci od nule".
    /// SPEC: K22
    /// @return grupaId Identifikator nove grupe.
    function stvoriGrupu(string calldata gradivo, uint256 najveciBrojBodova) external returns (uint256 grupaId);

    /// @notice Izdaje (mint) SMT učeniku za grupu zadataka, jednom po paru učenik–grupa. Iznos 0 je dopušten.
    /// @dev Uloga: Učitelj, Vlasnik.
    ///      Pada: "Nisi ucitelj"; "Iznos prelazi najveci broj bodova grupe";
    ///            "Ucenik je vec dobio bodove za ovu grupu"; "Grupa ne postoji".
    /// SPEC: K1, K2, K3, K4, K20, K21, K24
    function dodijeliBodove(uint256 grupaId, address ucenik, uint256 iznos) external;

    /// @notice Jednom mijenja dodijeljeni iznos, dok učenik ništa nije potrošio; ostavlja trag.
    /// @dev Uloga: Učitelj koji je dodijelio, Administrator, Vlasnik.
    ///      Pada: "Nisi ovlasten za ispravak"; "Ucenik je vec potrosio bodove";
    ///            "Iznos prelazi najveci broj bodova grupe"; "Ispravak je vec jednom napravljen";
    ///            "Dodjela ne postoji".
    /// SPEC: K5, K6, K7, K21, K25
    function ispraviBodove(uint256 grupaId, address ucenik, uint256 noviIznos) external;

    // ───────────────────────── Kraj školske godine ──────────────────────────

    /// @notice Spaljuje sve tokene (svi saldi i ukupna količina postaju 0) i povećava broj školske godine za 1,
    ///         čime neiskorišteni kuponi iz prethodne godine postaju istekli.
    /// @dev Uloga: Administrator, Vlasnik. Pada: "Nisi ovlasten".
    /// SPEC: K16, K17, K18
    function zavrsiSkolskuGodinu() external;

    // ─────────────────────────── Spaljivanje (modul) ────────────────────────

    /// @notice Spaljuje `iznos` SMT s adrese učenika pri kupnji nagrade.
    /// @dev Uloga: samo postavljeni modul (trgovina). Pada: "Nisi ovlasten".
    /// SPEC: K6, K8, K19, K32
    function spaliZaKupnju(address ucenik, uint256 iznos) external;

    // ─────────────────────── Isključeni ERC-20 prijenosi ────────────────────

    /// @notice Isključeno: tokeni nisu prenosivi.
    /// @dev Uloga: Nitko. Uvijek pada: "Prijenos tokena nije dopusten".
    /// SPEC: K11
    function transfer(address to, uint256 value) external override returns (bool);

    /// @notice Isključeno: tokeni nisu prenosivi.
    /// @dev Uloga: Nitko. Uvijek pada: "Prijenos tokena nije dopusten".
    /// SPEC: K11
    function transferFrom(address from, address to, uint256 value) external override returns (bool);

    /// @notice Isključeno: tokeni nisu prenosivi pa se ne mogu ni odobravati.
    /// @dev Uloga: Nitko. Uvijek pada: "Prijenos tokena nije dopusten".
    /// SPEC: K31
    function approve(address spender, uint256 value) external override returns (bool);

    /// @notice Uvijek vraća 0.
    /// @dev Uloga: Svatko (view).
    /// SPEC: K31
    function allowance(address owner, address spender) external view override returns (uint256);

    // ──────────────────────────────── Getteri ───────────────────────────────

    /// @notice Trenutni vlasnik.
    /// @dev Uloga: Svatko (view).
    /// SPEC: K15, K27, K28
    function vlasnik() external view returns (address);

    /// @notice Predložena adresa novog vlasnika (address(0) ako prijenos nije u tijeku).
    /// @dev Uloga: Svatko (view).
    /// SPEC: K15, K28
    function predlozeniVlasnik() external view returns (address);

    /// @notice Ima li adresa ulogu učitelja.
    /// @dev Uloga: Svatko (view).
    /// SPEC: K14, K29
    function jeUcitelj(address racun) external view returns (bool);

    /// @notice Ima li adresa ulogu administratora.
    /// @dev Uloga: Svatko (view).
    /// SPEC: K30
    function jeAdministrator(address racun) external view returns (bool);

    /// @notice Adresa postavljenog modula (trgovine).
    /// @dev Uloga: Svatko (view).
    /// SPEC: K30, K32
    function modul() external view returns (address);

    /// @notice Broj trenutne školske godine.
    /// @dev Uloga: Svatko (view).
    /// SPEC: K16, K18
    function skolskaGodina() external view returns (uint256);

    /// @notice Podaci grupe zadataka.
    /// @dev Uloga: Svatko (view).
    /// SPEC: K22, K24
    function grupa(uint256 grupaId) external view returns (uint256 najveciBrojBodova, address stvorio);

    /// @notice Podaci dodjele po učeniku i grupi.
    /// @dev Uloga: Svatko (view). `postoji` razlikuje dodjelu od 0 bodova od nepostojeće dodjele.
    /// SPEC: K1, K4, K5, K6, K21, K25
    function dodjela(uint256 grupaId, address ucenik)
        external
        view
        returns (uint256 iznos, address dodijelio, bool postoji, bool ispravljena, bool potrosio);
}

/// @title ISmartModul
/// @notice Školska nagradna trgovina: nagrade, kupnja (spaljivanje SMT) i kuponi.
interface ISmartModul {
    // ─────────────────────────────── Događaji ───────────────────────────────

    /// @notice Nagrada je dodana u trgovinu. zaliha = type(uint256).max znači neograničenu zalihu.
    event NagradaDodana(uint256 indexed nagradaId, address indexed dodao, uint256 cijena, uint256 zaliha);

    /// @notice Promijenjena je cijena nagrade.
    event CijenaPromijenjena(uint256 indexed nagradaId, address indexed promijenio, uint256 staraCijena, uint256 novaCijena);

    /// @notice Trag kupnje (SPEC: Model podataka – događaji za trag).
    event NagradaKupljena(uint256 indexed kuponId, uint256 indexed nagradaId, address indexed ucenik, uint256 cijena);

    /// @notice Trag označavanja kupona iskorištenim (SPEC: Model podataka – događaji za trag).
    event KuponOznacen(uint256 indexed kuponId, address indexed oznacio);

    // ──────────────────────────────── Nagrade ───────────────────────────────

    /// @notice Dodaje nagradu u trgovinu. zaliha 0 = nema na stanju; type(uint256).max = neograničeno.
    /// @dev Uloga: Učitelj, Administrator, Vlasnik.
    ///      Pada: "Nisi ovlasten"; "Cijena mora biti veca od nule".
    /// SPEC: K23
    /// @return nagradaId Identifikator nove nagrade.
    function dodajNagradu(uint256 cijena, uint256 zaliha) external returns (uint256 nagradaId);

    /// @notice Mijenja cijenu nagrade.
    /// @dev Uloga: Učitelj, Administrator, Vlasnik.
    ///      Pada: "Nisi ovlasten"; "Cijena mora biti veca od nule"; "Nagrada ne postoji".
    /// SPEC: K23, K26
    function promijeniCijenu(uint256 nagradaId, uint256 novaCijena) external;

    // ──────────────────────────────── Kupnja ────────────────────────────────

    /// @notice Spaljuje cijenu s pozivateljeva salda, smanjuje zalihu (osim neograničene) i izdaje kupon. Bez povrata.
    /// @dev Uloga: Učenik.
    ///      Pada: "Nedovoljno bodova"; "Nagrada nije na zalihi"; "Nagrada ne postoji".
    /// SPEC: K6, K8, K9, K10, K19, K26
    /// @return kuponId Identifikator izdanog kupona.
    function kupiNagradu(uint256 nagradaId) external returns (uint256 kuponId);

    // ──────────────────────────────── Kuponi ────────────────────────────────

    /// @notice Označava kupon iskorištenim.
    /// @dev Uloga: Učitelj, Administrator, Vlasnik.
    ///      Pada: "Nisi ovlasten"; "Kupon je vec iskoristen"; "Kupon je istekao"; "Kupon ne postoji".
    /// SPEC: K12, K13, K18, K26
    function oznaciKupon(uint256 kuponId) external;

    // ──────────────────────────────── Getteri ───────────────────────────────

    /// @notice Podaci nagrade.
    /// @dev Uloga: Svatko (view).
    /// SPEC: K8, K10, K19, K23, K26
    function nagrada(uint256 nagradaId) external view returns (uint256 cijena, uint256 zaliha);

    /// @notice Podaci kupona. `istekao` se računa: godina kupnje je manja od trenutne školske godine.
    /// @dev Uloga: Svatko (view).
    /// SPEC: K8, K12, K13, K16, K18, K26
    function kupon(uint256 kuponId)
        external
        view
        returns (uint256 nagradaId, address ucenik, uint256 godina, bool iskoristen, bool istekao);
}
