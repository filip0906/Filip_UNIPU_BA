// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {IERC20Metadata} from "@openzeppelin/contracts/token/ERC20/extensions/IERC20Metadata.sol";
import {ISmartToken} from "./ISmart.sol";

/// @title Smart (SMART Token, SMT)
/// @notice Neprenosivi školski token: učitelji dodjeljuju bodove za grupe zadataka,
///         modul (trgovina) ih spaljuje pri kupnji, a na kraju školske godine svi se tokeni spaljuju.
contract Smart is ERC20, Ownable, ISmartToken {
    struct Grupa {
        uint256 najveciBrojBodova;
        address stvorio;
    }

    struct Dodjela {
        uint256 iznos;
        address dodijelio;
        uint256 godina;
        bool postoji;
        bool ispravljena;
    }

    address private _predlozeniVlasnik;
    address private _modul;
    uint256 private _skolskaGodina;
    uint256 private _brojGrupa;

    mapping(address => bool) private _ucitelji;
    mapping(address => bool) private _administratori;
    mapping(address => uint256) private _potroseno;
    mapping(uint256 => Grupa) private _grupe;
    mapping(uint256 => mapping(address => Dodjela)) private _dodjele;

    /// @dev Adrese koje su u tekućoj godini dobile SMT (SPEC: Brisanje na kraju godine).
    address[] private _ucenici;
    mapping(address => bool) private _naPopisu;

    modifier samoVlasnik() {
        require(msg.sender == owner(), "Nisi vlasnik");
        _;
    }

    modifier samoUciteljIliVlasnik() {
        require(_ucitelji[msg.sender] || msg.sender == owner(), "Nisi ucitelj");
        _;
    }

    modifier samoAdministratorIliVlasnik() {
        require(_administratori[msg.sender] || msg.sender == owner(), "Nisi ovlasten");
        _;
    }

    constructor() ERC20("SMART Token", "SMT") Ownable(msg.sender) {
        _skolskaGodina = 1;
    }

    // ─────────────────────────── Uloge i vlasništvo ─────────────────────────

    // K14, K27
    function dodajUcitelja(address ucitelj) external samoVlasnik {
        _ucitelji[ucitelj] = true;
        emit UciteljDodan(ucitelj);
    }

    // K27, K29
    function ukloniUcitelja(address ucitelj) external samoVlasnik {
        _ucitelji[ucitelj] = false;
        emit UciteljUklonjen(ucitelj);
    }

    // K27, K30
    function postaviAdministratora(address administrator, bool aktivan) external samoVlasnik {
        _administratori[administrator] = aktivan;
        emit AdministratorPostavljen(administrator, aktivan);
    }

    // K27, K30
    function postaviModul(address modul_) external samoVlasnik {
        _modul = modul_;
        emit ModulPostavljen(modul_);
    }

    // K15, K27
    function prenesiVlasnistvo(address noviVlasnik) external samoVlasnik {
        _predlozeniVlasnik = noviVlasnik;
        emit PrijenosVlasnistvaPredlozen(msg.sender, noviVlasnik);
    }

    // K27, K28
    function prihvatiVlasnistvo() external {
        require(msg.sender == _predlozeniVlasnik, "Nisi predlozeni vlasnik");
        address stariVlasnik = owner();
        _predlozeniVlasnik = address(0);
        _transferOwnership(msg.sender);
        emit VlasnistvoPreneseno(stariVlasnik, msg.sender);
    }

    /// @notice Isključeno: vlasništvo se prenosi samo u dva koraka.
    // K33
    function transferOwnership(address) public pure override {
        revert("Koristi prenesiVlasnistvo");
    }

    /// @notice Isključeno: ugovor ne može ostati bez vlasnika.
    // K33
    function renounceOwnership() public pure override {
        revert("Koristi prenesiVlasnistvo");
    }

    // ──────────────────────── Grupe zadataka i bodovi ───────────────────────

    // K22
    function stvoriGrupu(string calldata gradivo, uint256 najveciBrojBodova)
        external
        samoUciteljIliVlasnik
        returns (uint256 grupaId)
    {
        require(najveciBrojBodova > 0, "Najveci broj bodova mora biti veci od nule");
        grupaId = ++_brojGrupa;
        _grupe[grupaId] = Grupa(najveciBrojBodova, msg.sender);
        emit GrupaStvorena(grupaId, msg.sender, gradivo, najveciBrojBodova);
    }

    // K1, K2, K3, K4, K20, K21, K24
    function dodijeliBodove(uint256 grupaId, address ucenik, uint256 iznos) external samoUciteljIliVlasnik {
        Grupa storage g = _grupe[grupaId];
        require(g.najveciBrojBodova > 0, "Grupa ne postoji");
        require(iznos <= g.najveciBrojBodova, "Iznos prelazi najveci broj bodova grupe");
        Dodjela storage d = _dodjele[grupaId][ucenik];
        require(!d.postoji, "Ucenik je vec dobio bodove za ovu grupu");

        d.postoji = true;
        d.iznos = iznos;
        d.dodijelio = msg.sender;
        d.godina = _skolskaGodina;

        _izdaj(ucenik, iznos);
        emit BodoviDodijeljeni(grupaId, ucenik, msg.sender, iznos);
    }

    // K5, K6, K7, K21, K25
    function ispraviBodove(uint256 grupaId, address ucenik, uint256 noviIznos) external {
        Dodjela storage d = _dodjele[grupaId][ucenik];
        require(d.postoji, "Dodjela ne postoji");
        require(
            (msg.sender == d.dodijelio && _ucitelji[msg.sender]) || _administratori[msg.sender]
                || msg.sender == owner(),
            "Nisi ovlasten za ispravak"
        );
        require(!d.ispravljena, "Ispravak je vec jednom napravljen");
        require(_potroseno[ucenik] == 0, "Ucenik je vec potrosio bodove");
        require(noviIznos <= _grupe[grupaId].najveciBrojBodova, "Iznos prelazi najveci broj bodova grupe");

        uint256 stariIznos = d.iznos;
        d.iznos = noviIznos;
        d.ispravljena = true;

        // Dodjela iz prošle godine: mijenja se samo zapis (SPEC: Potrošnja za ispravak).
        if (d.godina == _skolskaGodina) {
            if (noviIznos > stariIznos) {
                _izdaj(ucenik, noviIznos - stariIznos);
            } else if (noviIznos < stariIznos) {
                _burn(ucenik, stariIznos - noviIznos);
            }
        }

        emit BodoviIspravljeni(grupaId, ucenik, msg.sender, stariIznos, noviIznos, block.timestamp);
    }

    // ───────────────────────── Kraj školske godine ──────────────────────────

    // K16, K17, K18
    function zavrsiSkolskuGodinu() external samoAdministratorIliVlasnik {
        uint256 broj = _ucenici.length;
        for (uint256 i = 0; i < broj; i++) {
            address ucenik = _ucenici[i];
            uint256 saldo = balanceOf(ucenik);
            if (saldo > 0) {
                _burn(ucenik, saldo);
            }
            _naPopisu[ucenik] = false;
        }
        delete _ucenici;
        _skolskaGodina += 1;
        emit SkolskaGodinaZavrsena(msg.sender);
    }

    // ─────────────────────────── Spaljivanje (modul) ────────────────────────

    // K6, K8, K19, K32
    function spaliZaKupnju(address ucenik, uint256 iznos) external {
        require(_modul != address(0) && msg.sender == _modul, "Nisi ovlasten");
        require(balanceOf(ucenik) >= iznos, "Nedovoljno bodova");
        _potroseno[ucenik] += iznos;
        _burn(ucenik, iznos);
    }

    // ─────────────────────── Isključeni ERC-20 prijenosi ────────────────────

    // K11
    function transfer(address, uint256) public pure override(ERC20, ISmartToken) returns (bool) {
        revert("Prijenos tokena nije dopusten");
    }

    // K11
    function transferFrom(address, address, uint256) public pure override(ERC20, ISmartToken) returns (bool) {
        revert("Prijenos tokena nije dopusten");
    }

    // K31
    function approve(address, uint256) public pure override(ERC20, ISmartToken) returns (bool) {
        revert("Prijenos tokena nije dopusten");
    }

    // K31
    function allowance(address, address) public pure override(ERC20, ISmartToken) returns (uint256) {
        return 0;
    }

    // SPEC: 0 decimala
    function decimals() public pure override(ERC20, IERC20Metadata) returns (uint8) {
        return 0;
    }

    // ──────────────────────────────── Getteri ───────────────────────────────

    // K15, K27, K28
    function vlasnik() external view returns (address) {
        return owner();
    }

    // K15, K28
    function predlozeniVlasnik() external view returns (address) {
        return _predlozeniVlasnik;
    }

    // K14, K29
    function jeUcitelj(address racun) external view returns (bool) {
        return _ucitelji[racun];
    }

    // K30
    function jeAdministrator(address racun) external view returns (bool) {
        return _administratori[racun];
    }

    // K30, K32
    function modul() external view returns (address) {
        return _modul;
    }

    // K16, K18
    function skolskaGodina() external view returns (uint256) {
        return _skolskaGodina;
    }

    // K22, K24
    function grupa(uint256 grupaId) external view returns (uint256 najveciBrojBodova, address stvorio) {
        Grupa storage g = _grupe[grupaId];
        return (g.najveciBrojBodova, g.stvorio);
    }

    // K1, K4, K5, K6, K21, K25
    function dodjela(uint256 grupaId, address ucenik)
        external
        view
        returns (uint256 iznos, address dodijelio, bool postoji, bool ispravljena, bool potrosio)
    {
        Dodjela storage d = _dodjele[grupaId][ucenik];
        return (d.iznos, d.dodijelio, d.postoji, d.ispravljena, _potroseno[ucenik] > 0);
    }

    // ─────────────────────────────── Interno ────────────────────────────────

    /// @dev Izdaje SMT i dodaje učenika na popis tekuće godine.
    // K1, K16
    function _izdaj(address ucenik, uint256 iznos) private {
        if (iznos == 0) {
            return;
        }
        if (!_naPopisu[ucenik]) {
            _naPopisu[ucenik] = true;
            _ucenici.push(ucenik);
        }
        _mint(ucenik, iznos);
    }
}
