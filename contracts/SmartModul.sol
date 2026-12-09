// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ISmartModul, ISmartToken} from "./ISmart.sol";

/// @title SmartModul
/// @notice Skolska nagradna trgovina: nagrade, kupnja (spaljivanje SMT) i kuponi.
/// @dev S tokenom komunicira samo kroz ISmartToken. Identifikatori pocinju od 1.
contract SmartModul is ISmartModul {
    struct Nagrada {
        uint256 cijena;
        uint256 zaliha;
    }

    struct Kupon {
        uint256 nagradaId;
        address ucenik;
        uint256 godina;
        bool iskoristen;
    }

    uint256 private constant NEOGRANICENO = type(uint256).max;

    ISmartToken private immutable _token;

    uint256 private _brojNagrada;
    uint256 private _brojKupona;
    mapping(uint256 => Nagrada) private _nagrade;
    mapping(uint256 => Kupon) private _kuponi;

    // K35
    constructor(address token_) {
        require(token_ != address(0), "Adresa tokena ne smije biti nula");
        _token = ISmartToken(token_);
    }

    modifier samoOvlasteni() {
        require(_imaUlogu(msg.sender), "Nisi ovlasten");
        _;
    }

    // ──────────────────────────────── Nagrade ───────────────────────────────

    // K23, K36
    function dodajNagradu(uint256 cijena, uint256 zaliha)
        external
        samoOvlasteni
        returns (uint256 nagradaId)
    {
        require(cijena > 0, "Cijena mora biti veca od nule");
        nagradaId = ++_brojNagrada;
        _nagrade[nagradaId] = Nagrada(cijena, zaliha);
        emit NagradaDodana(nagradaId, msg.sender, cijena, zaliha);
    }

    // K23, K26, K36
    function promijeniCijenu(uint256 nagradaId, uint256 novaCijena) external samoOvlasteni {
        require(novaCijena > 0, "Cijena mora biti veca od nule");
        require(_nagradaPostoji(nagradaId), "Nagrada ne postoji");
        uint256 staraCijena = _nagrade[nagradaId].cijena;
        _nagrade[nagradaId].cijena = novaCijena;
        emit CijenaPromijenjena(nagradaId, msg.sender, staraCijena, novaCijena);
    }

    // ──────────────────────────────── Kupnja ────────────────────────────────

    // K6, K8, K9, K10, K19, K26, K34
    function kupiNagradu(uint256 nagradaId) external returns (uint256 kuponId) {
        require(!_imaUlogu(msg.sender), "Nisi ucenik");
        require(_nagradaPostoji(nagradaId), "Nagrada ne postoji");
        Nagrada storage n = _nagrade[nagradaId];
        require(n.zaliha > 0, "Nagrada nije na zalihi");
        uint256 cijena = n.cijena;
        require(_token.balanceOf(msg.sender) >= cijena, "Nedovoljno bodova");

        if (n.zaliha != NEOGRANICENO) {
            n.zaliha -= 1;
        }
        kuponId = ++_brojKupona;
        _kuponi[kuponId] = Kupon(nagradaId, msg.sender, _token.skolskaGodina(), false);

        _token.spaliZaKupnju(msg.sender, cijena);
        emit NagradaKupljena(kuponId, nagradaId, msg.sender, cijena);
    }

    // ──────────────────────────────── Kuponi ────────────────────────────────

    // K12, K13, K18, K26
    function oznaciKupon(uint256 kuponId) external samoOvlasteni {
        require(_kuponPostoji(kuponId), "Kupon ne postoji");
        Kupon storage k = _kuponi[kuponId];
        require(!k.iskoristen, "Kupon je vec iskoristen");
        require(k.godina >= _token.skolskaGodina(), "Kupon je istekao");
        k.iskoristen = true;
        emit KuponOznacen(kuponId, msg.sender);
    }

    // ──────────────────────────────── Getteri ───────────────────────────────

    // K8, K10, K19, K23, K26
    function nagrada(uint256 nagradaId) external view returns (uint256 cijena, uint256 zaliha) {
        require(_nagradaPostoji(nagradaId), "Nagrada ne postoji");
        Nagrada storage n = _nagrade[nagradaId];
        return (n.cijena, n.zaliha);
    }

    // K8, K12, K13, K16, K18, K26
    function kupon(uint256 kuponId)
        external
        view
        returns (uint256 nagradaId, address ucenik, uint256 godina, bool iskoristen, bool istekao)
    {
        require(_kuponPostoji(kuponId), "Kupon ne postoji");
        Kupon storage k = _kuponi[kuponId];
        return (k.nagradaId, k.ucenik, k.godina, k.iskoristen, k.godina < _token.skolskaGodina());
    }

    // ──────────────────────────────── Interno ───────────────────────────────

    function _imaUlogu(address racun) private view returns (bool) {
        return racun == _token.vlasnik() || _token.jeAdministrator(racun) || _token.jeUcitelj(racun);
    }

    function _nagradaPostoji(uint256 nagradaId) private view returns (bool) {
        return nagradaId != 0 && nagradaId <= _brojNagrada;
    }

    function _kuponPostoji(uint256 kuponId) private view returns (bool) {
        return kuponId != 0 && kuponId <= _brojKupona;
    }
}
