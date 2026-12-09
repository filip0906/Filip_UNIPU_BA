# SMART Token – školska nagradna trgovina

Autor: Filip Marić

JMBAG: 0314020904

Oblik: Online

## Što aplikacija radi

Aplikacija za privatnu STEAM školu u kojoj učitelji za riješene grupe zadataka dodjeljuju učenicima SMT tokene, koje učenici troše u školskoj nagradnoj trgovini.

Učitelji stvaraju grupe zadataka i svakom učeniku jednom dodjeljuju bodove, najviše do najvećeg broja bodova grupe. Učenici bodove ne mogu slati jedni drugima, nego ih troše na nagrade u školskoj trgovini, a pri kupnji dobivaju kupon i tokeni se spaljuju. Na kraju školske godine administrator briše sve tokene, a neiskorišteni kuponi istječu, pa svi učenici kreću od nule. Sve dodjele i ispravci ostaju zapisani na blockchainu, pa se ne mogu tajno mijenjati.

## Ugovori na Sepoliji

- Token (Smart): [0xc7d2141b0691992d48eeb442df68fcca92a506f4](https://sepolia.etherscan.io/address/0xc7d2141b0691992d48eeb442df68fcca92a506f4)
- Modul (SmartModul): [0xb16526ffda804ff991a750e7624fc79bf1bc8bc1](https://sepolia.etherscan.io/address/0xb16526ffda804ff991a750e7624fc79bf1bc8bc1)

## Pokretanje sučelja

```
cd sucelje
npm install
npm run dev
```

Zatim otvori http://localhost:5173 i spoji MetaMask na mrežu Sepolia.

## Testovi

```
npm install
npx hardhat test
```

## Refleksija

Najteže mi je bilo razumjeti kako funkcionira sam ugovor i koje su stvari bitne i na što treba obratiti pozornost. Naučio sam koliko su određene stvari bitne i međusobno povezane. Također sam naučio da AI nekad ne napravi posao najbolje te ga je potrebno kontrolirati. Sljedeći put bih za izradu samog projekta uzeo puno više vremena da se mogu posvetiti određenim detaljima.

## Okruženje

node -v: v22.16.0

git --version: git version 2.56.1.windows.1
