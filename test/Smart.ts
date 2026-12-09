import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.connect();

const NEOGRANICENO = ethers.MaxUint256;

describe("Smart i SmartModul", function () {
  let token: any;
  let modul: any;
  let vlasnik: any;
  let admin: any;
  let ucitelj: any;
  let ucitelj2: any;
  let ucenik: any;
  let ucenik2: any;
  let posjetitelj: any;

  beforeEach(async function () {
    [vlasnik, admin, ucitelj, ucitelj2, ucenik, ucenik2, posjetitelj] = await ethers.getSigners();
    token = await ethers.deployContract("Smart");
    modul = await ethers.deployContract("SmartModul", [await token.getAddress()]);
    await token.postaviModul(await modul.getAddress());
    await token.dodajUcitelja(ucitelj.address);
    await token.dodajUcitelja(ucitelj2.address);
    await token.postaviAdministratora(admin.address, true);
  });

  // Pomocne funkcije: identifikatori pocinju od 1.
  async function grupa(maks: number): Promise<number> {
    await token.connect(ucitelj).stvoriGrupu("Gradivo", maks);
    return Number(await brojGrupa());
  }
  let _grupe = 0;
  async function brojGrupa() {
    return ++_grupe;
  }
  beforeEach(function () {
    _grupe = 0;
  });

  async function daj(racun: any, iznos: number): Promise<number> {
    const g = await grupa(Math.max(iznos, 1));
    await token.connect(ucitelj).dodijeliBodove(g, racun.address, iznos);
    return g;
  }

  let _nagrade = 0;
  let _kuponi = 0;
  beforeEach(function () {
    _nagrade = 0;
    _kuponi = 0;
  });
  async function nagrada(cijena: number, zaliha: bigint | number): Promise<number> {
    await modul.connect(ucitelj).dodajNagradu(cijena, zaliha);
    return ++_nagrade;
  }
  async function kupi(racun: any, nagradaId: number): Promise<number> {
    await modul.connect(racun).kupiNagradu(nagradaId);
    return ++_kuponi;
  }

  // ─────────────────────────────── Dodjela ───────────────────────────────

  it("K1: ucitelj dodijeli 15 bodova u grupi s najvise 20", async function () {
    const g = await grupa(20);
    await expect(token.connect(ucitelj).dodijeliBodove(g, ucenik.address, 15))
      .to.emit(token, "BodoviDodijeljeni")
      .withArgs(g, ucenik.address, ucitelj.address, 15);
    expect(await token.balanceOf(ucenik.address)).to.equal(15n);
  });

  it("K2: dodjela iznad najveceg broja bodova pada", async function () {
    const g = await grupa(20);
    await expect(token.connect(ucitelj).dodijeliBodove(g, ucenik.address, 25)).to.be.revertedWith(
      "Iznos prelazi najveci broj bodova grupe",
    );
    expect(await token.balanceOf(ucenik.address)).to.equal(0n);
  });

  it("K3: ucenik ne smije dodijeliti bodove", async function () {
    const g = await grupa(20);
    await expect(token.connect(ucenik).dodijeliBodove(g, ucenik.address, 5)).to.be.revertedWith("Nisi ucitelj");
    expect(await token.balanceOf(ucenik.address)).to.equal(0n);
  });

  it("K4: druga dodjela za isti par ucenik i grupa pada", async function () {
    const g = await grupa(20);
    await token.connect(ucitelj).dodijeliBodove(g, ucenik.address, 5);
    await expect(token.connect(ucitelj).dodijeliBodove(g, ucenik.address, 5)).to.be.revertedWith(
      "Ucenik je vec dobio bodove za ovu grupu",
    );
  });

  // ─────────────────────────────── Ispravak ──────────────────────────────

  it("K5: isti ucitelj ispravi 15 na 18 uz trag", async function () {
    const g = await grupa(20);
    await token.connect(ucitelj).dodijeliBodove(g, ucenik.address, 15);
    const tx = await token.connect(ucitelj).ispraviBodove(g, ucenik.address, 18);
    const blok = await ethers.provider.getBlock((await tx.wait()).blockNumber);
    await expect(tx)
      .to.emit(token, "BodoviIspravljeni")
      .withArgs(g, ucenik.address, ucitelj.address, 15, 18, blok!.timestamp);
    expect(await token.balanceOf(ucenik.address)).to.equal(18n);
  });

  it("K6: ispravak nakon kupnje pada", async function () {
    const g = await daj(ucenik, 30);
    const n = await nagrada(10, 5);
    await kupi(ucenik, n);
    await expect(token.connect(ucitelj).ispraviBodove(g, ucenik.address, 20)).to.be.revertedWith(
      "Ucenik je vec potrosio bodove",
    );
  });

  it("K7: drugi ucitelj ne smije ispraviti tudu dodjelu", async function () {
    const g = await grupa(20);
    await token.connect(ucitelj).dodijeliBodove(g, ucenik.address, 15);
    await expect(token.connect(ucitelj2).ispraviBodove(g, ucenik.address, 18)).to.be.revertedWith(
      "Nisi ovlasten za ispravak",
    );
    await expect(token.connect(posjetitelj).ispraviBodove(g, ucenik.address, 18)).to.be.revertedWith(
      "Nisi ovlasten za ispravak",
    );
  });

  // ──────────────────────────────── Kupnja ───────────────────────────────

  it("K8: kupnja spaljuje 20, smanjuje zalihu i izdaje kupon", async function () {
    await daj(ucenik, 30);
    const n = await nagrada(20, 3);
    const ukupnoPrije = await token.totalSupply();
    await expect(modul.connect(ucenik).kupiNagradu(n))
      .to.emit(modul, "NagradaKupljena")
      .withArgs(1, n, ucenik.address, 20);
    expect(await token.balanceOf(ucenik.address)).to.equal(10n);
    expect(await token.totalSupply()).to.equal(ukupnoPrije - 20n);
    expect((await modul.nagrada(n)).zaliha).to.equal(2n);
    const k = await modul.kupon(1);
    expect(k.nagradaId).to.equal(BigInt(n));
    expect(k.ucenik).to.equal(ucenik.address);
    expect(k.iskoristen).to.equal(false);
  });

  it("K9: kupnja bez dovoljno bodova pada", async function () {
    await daj(ucenik, 10);
    const n = await nagrada(20, 3);
    await expect(modul.connect(ucenik).kupiNagradu(n)).to.be.revertedWith("Nedovoljno bodova");
    expect(await token.balanceOf(ucenik.address)).to.equal(10n);
    expect((await modul.nagrada(n)).zaliha).to.equal(3n);
  });

  it("K10: kupnja nagrade sa zalihom 0 pada", async function () {
    await daj(ucenik, 30);
    const n = await nagrada(20, 0);
    await expect(modul.connect(ucenik).kupiNagradu(n)).to.be.revertedWith("Nagrada nije na zalihi");
    expect(await token.balanceOf(ucenik.address)).to.equal(30n);
  });

  // ─────────────────────────── Prijenos tokena ───────────────────────────

  it("K11: transfer i transferFrom padaju", async function () {
    await daj(ucenik, 10);
    await expect(token.connect(ucenik).transfer(ucenik2.address, 5)).to.be.revertedWith(
      "Prijenos tokena nije dopusten",
    );
    await expect(token.connect(ucenik2).transferFrom(ucenik.address, ucenik2.address, 5)).to.be.revertedWith(
      "Prijenos tokena nije dopusten",
    );
    expect(await token.balanceOf(ucenik.address)).to.equal(10n);
    expect(await token.balanceOf(ucenik2.address)).to.equal(0n);
  });

  // ──────────────────────────────── Kuponi ───────────────────────────────

  it("K12: ucitelj oznaci kupon iskoristenim", async function () {
    await daj(ucenik, 30);
    const k = await kupi(ucenik, await nagrada(10, 5));
    await expect(modul.connect(ucitelj).oznaciKupon(k)).to.emit(modul, "KuponOznacen").withArgs(k, ucitelj.address);
    expect((await modul.kupon(k)).iskoristen).to.equal(true);
  });

  it("K13: ponovno oznacavanje kupona pada", async function () {
    await daj(ucenik, 30);
    const k = await kupi(ucenik, await nagrada(10, 5));
    await modul.connect(ucitelj).oznaciKupon(k);
    await expect(modul.connect(ucitelj).oznaciKupon(k)).to.be.revertedWith("Kupon je vec iskoristen");
    await expect(modul.connect(admin).oznaciKupon(k)).to.be.revertedWith("Kupon je vec iskoristen");
  });

  // ─────────────────────────── Uloge i vlasnistvo ────────────────────────

  it("K14: ne-vlasnik ne smije dodati ucitelja", async function () {
    await expect(token.connect(posjetitelj).dodajUcitelja(posjetitelj.address)).to.be.revertedWith("Nisi vlasnik");
    expect(await token.jeUcitelj(posjetitelj.address)).to.equal(false);
  });

  it("K15: prijedlog novog vlasnika, stari i dalje vlasnik", async function () {
    await token.prenesiVlasnistvo(posjetitelj.address);
    expect(await token.predlozeniVlasnik()).to.equal(posjetitelj.address);
    expect(await token.vlasnik()).to.equal(vlasnik.address);
    await token.dodajUcitelja(ucenik2.address);
    expect(await token.jeUcitelj(ucenik2.address)).to.equal(true);
  });

  // ─────────────────────────── Kraj skolske godine ───────────────────────

  it("K16: administrator zavrsi godinu, saldi 0 i kupon istekao", async function () {
    await daj(ucenik, 30);
    await daj(ucenik2, 12);
    const k = await kupi(ucenik, await nagrada(10, 5));
    await expect(token.connect(admin).zavrsiSkolskuGodinu()).to.emit(token, "SkolskaGodinaZavrsena");
    expect(await token.balanceOf(ucenik.address)).to.equal(0n);
    expect(await token.balanceOf(ucenik2.address)).to.equal(0n);
    expect(await token.totalSupply()).to.equal(0n);
    expect((await modul.kupon(k)).istekao).to.equal(true);
  });

  it("K17: ucitelj ne smije zavrsiti godinu", async function () {
    await daj(ucenik, 30);
    const k = await kupi(ucenik, await nagrada(10, 5));
    await expect(token.connect(ucitelj).zavrsiSkolskuGodinu()).to.be.revertedWith("Nisi ovlasten");
    expect(await token.balanceOf(ucenik.address)).to.equal(20n);
    expect((await modul.kupon(k)).istekao).to.equal(false);
  });

  it("K18: oznacavanje isteklog kupona pada", async function () {
    await daj(ucenik, 30);
    const k = await kupi(ucenik, await nagrada(10, 5));
    await token.zavrsiSkolskuGodinu();
    await expect(modul.connect(ucitelj).oznaciKupon(k)).to.be.revertedWith("Kupon je istekao");
  });

  it("K19: kupnja nagrade s neogranicenom zalihom", async function () {
    await daj(ucenik, 30);
    const n = await nagrada(10, NEOGRANICENO);
    const k = await kupi(ucenik, n);
    expect(await token.balanceOf(ucenik.address)).to.equal(20n);
    expect((await modul.kupon(k)).ucenik).to.equal(ucenik.address);
    expect((await modul.nagrada(n)).zaliha).to.equal(NEOGRANICENO);
  });

  // ──────────────────────────────── Granice ──────────────────────────────

  it("K20: dodjela tocno najveceg broja bodova prolazi", async function () {
    const g = await grupa(20);
    await token.connect(ucitelj).dodijeliBodove(g, ucenik.address, 20);
    expect(await token.balanceOf(ucenik.address)).to.equal(20n);
  });

  it("K21: dodjela 0 bodova prolazi i trosi jedinu dodjelu", async function () {
    const g = await grupa(20);
    await token.connect(ucitelj).dodijeliBodove(g, ucenik.address, 0);
    expect(await token.balanceOf(ucenik.address)).to.equal(0n);
    expect((await token.dodjela(g, ucenik.address)).postoji).to.equal(true);
    await expect(token.connect(ucitelj).dodijeliBodove(g, ucenik.address, 5)).to.be.revertedWith(
      "Ucenik je vec dobio bodove za ovu grupu",
    );
    await token.connect(ucitelj).ispraviBodove(g, ucenik.address, 7);
    expect(await token.balanceOf(ucenik.address)).to.equal(7n);
    await expect(token.connect(ucitelj).ispraviBodove(g, ucenik.address, 8)).to.be.revertedWith(
      "Ispravak je vec jednom napravljen",
    );
  });

  it("K22: grupa s najvecim brojem bodova 0 pada", async function () {
    await expect(token.connect(ucitelj).stvoriGrupu("Gradivo", 0)).to.be.revertedWith(
      "Najveci broj bodova mora biti veci od nule",
    );
    expect((await token.grupa(1)).najveciBrojBodova).to.equal(0n);
  });

  it("K23: cijena 0 pri dodavanju i promjeni pada", async function () {
    await expect(modul.connect(ucitelj).dodajNagradu(0, 5)).to.be.revertedWith("Cijena mora biti veca od nule");
    await expect(modul.nagrada(1)).to.be.revertedWith("Nagrada ne postoji");
    const n = await nagrada(10, 5);
    await expect(modul.connect(ucitelj).promijeniCijenu(n, 0)).to.be.revertedWith("Cijena mora biti veca od nule");
    expect((await modul.nagrada(n)).cijena).to.equal(10n);
    await expect(modul.connect(ucitelj).promijeniCijenu(n, 15))
      .to.emit(modul, "CijenaPromijenjena")
      .withArgs(n, ucitelj.address, 10, 15);
  });

  it("K36: posjetitelj ne smije dodati nagradu ni promijeniti cijenu", async function () {
    await expect(modul.connect(posjetitelj).dodajNagradu(10, 5)).to.be.revertedWith("Nisi ovlasten");
    const n = await nagrada(10, 5);
    await expect(modul.connect(posjetitelj).promijeniCijenu(n, 15)).to.be.revertedWith("Nisi ovlasten");
    await expect(modul.connect(admin).dodajNagradu(10, 5)).to.emit(modul, "NagradaDodana");
    await expect(modul.connect(vlasnik).dodajNagradu(10, 5)).to.emit(modul, "NagradaDodana");
  });

  // ─────────────────────────── Nepostojeci podaci ────────────────────────

  it("K24: dodjela za nepostojecu grupu 999 pada", async function () {
    await expect(token.connect(ucitelj).dodijeliBodove(999, ucenik.address, 5)).to.be.revertedWith(
      "Grupa ne postoji",
    );
    expect(await token.balanceOf(ucenik.address)).to.equal(0n);
  });

  it("K25: ispravak nepostojece dodjele pada", async function () {
    const g = await grupa(20);
    await expect(token.connect(ucitelj).ispraviBodove(g, ucenik.address, 5)).to.be.revertedWith(
      "Dodjela ne postoji",
    );
    expect(await token.balanceOf(ucenik.address)).to.equal(0n);
  });

  it("K26: nepostojeca nagrada ili kupon", async function () {
    await daj(ucenik, 30);
    await expect(modul.connect(ucenik).kupiNagradu(999)).to.be.revertedWith("Nagrada ne postoji");
    await expect(modul.connect(ucenik).kupiNagradu(0)).to.be.revertedWith("Nagrada ne postoji");
    await expect(modul.connect(ucitelj).promijeniCijenu(999, 5)).to.be.revertedWith("Nagrada ne postoji");
    await expect(modul.connect(ucitelj).oznaciKupon(999)).to.be.revertedWith("Kupon ne postoji");
    await expect(modul.kupon(999)).to.be.revertedWith("Kupon ne postoji");
    expect(await token.balanceOf(ucenik.address)).to.equal(30n);
  });

  // ──────────────────────────── Vlasnistvo (2) ───────────────────────────

  it("K27: novi vlasnik prihvati, stari pada s Nisi vlasnik", async function () {
    await token.prenesiVlasnistvo(posjetitelj.address);
    await expect(token.connect(posjetitelj).prihvatiVlasnistvo())
      .to.emit(token, "VlasnistvoPreneseno")
      .withArgs(vlasnik.address, posjetitelj.address);
    expect(await token.vlasnik()).to.equal(posjetitelj.address);
    await expect(token.dodajUcitelja(ucenik2.address)).to.be.revertedWith("Nisi vlasnik");
    await expect(token.ukloniUcitelja(ucitelj.address)).to.be.revertedWith("Nisi vlasnik");
    await expect(token.postaviAdministratora(ucenik2.address, true)).to.be.revertedWith("Nisi vlasnik");
    await expect(token.postaviModul(ucenik2.address)).to.be.revertedWith("Nisi vlasnik");
    await expect(token.prenesiVlasnistvo(vlasnik.address)).to.be.revertedWith("Nisi vlasnik");
  });

  it("K28: druga adresa ne moze prihvatiti vlasnistvo", async function () {
    await token.prenesiVlasnistvo(posjetitelj.address);
    await expect(token.connect(ucenik).prihvatiVlasnistvo()).to.be.revertedWith("Nisi predlozeni vlasnik");
    expect(await token.vlasnik()).to.equal(vlasnik.address);
  });

  it("K29: uklonjeni ucitelj ne moze dodijeliti bodove", async function () {
    const g = await grupa(20);
    await token.ukloniUcitelja(ucitelj.address);
    expect(await token.jeUcitelj(ucitelj.address)).to.equal(false);
    await expect(token.connect(ucitelj).dodijeliBodove(g, ucenik.address, 5)).to.be.revertedWith("Nisi ucitelj");
  });

  it("K30: ne-vlasnik ne smije postaviti administratora ni modul", async function () {
    await expect(token.connect(admin).postaviAdministratora(posjetitelj.address, true)).to.be.revertedWith(
      "Nisi vlasnik",
    );
    await expect(token.connect(admin).postaviModul(posjetitelj.address)).to.be.revertedWith("Nisi vlasnik");
    expect(await token.jeAdministrator(posjetitelj.address)).to.equal(false);
    expect(await token.modul()).to.equal(await modul.getAddress());
  });

  it("K31: approve pada, allowance ostaje 0", async function () {
    await daj(ucenik, 10);
    await expect(token.connect(ucenik).approve(ucenik2.address, 5)).to.be.revertedWith(
      "Prijenos tokena nije dopusten",
    );
    expect(await token.allowance(ucenik.address, ucenik2.address)).to.equal(0n);
  });

  it("K32: adresa koja nije modul ne smije spaljivati", async function () {
    await daj(ucenik, 10);
    await expect(token.connect(vlasnik).spaliZaKupnju(ucenik.address, 5)).to.be.revertedWith("Nisi ovlasten");
    expect(await token.balanceOf(ucenik.address)).to.equal(10n);
  });

  it("K33: transferOwnership i renounceOwnership padaju", async function () {
    await expect(token.transferOwnership(posjetitelj.address)).to.be.revertedWith("Koristi prenesiVlasnistvo");
    await expect(token.renounceOwnership()).to.be.revertedWith("Koristi prenesiVlasnistvo");
    expect(await token.vlasnik()).to.equal(vlasnik.address);
  });

  // ───────────────────────────── Modul (novo) ────────────────────────────

  it("K34: ucitelj, administrator i vlasnik ne smiju kupovati", async function () {
    const n = await nagrada(10, 5);
    for (const racun of [ucitelj, admin, vlasnik]) {
      await daj(racun, 30);
      await expect(modul.connect(racun).kupiNagradu(n)).to.be.revertedWith("Nisi ucenik");
      expect(await token.balanceOf(racun.address)).to.equal(30n);
    }
    expect((await modul.nagrada(n)).zaliha).to.equal(5n);
    await expect(modul.kupon(1)).to.be.revertedWith("Kupon ne postoji");
  });

  it("K35: deploy modula s adresom tokena 0 pada", async function () {
    await expect(ethers.deployContract("SmartModul", [ethers.ZeroAddress])).to.be.revertedWith(
      "Adresa tokena ne smije biti nula",
    );
  });
});
