// Adrese ugovora na Sepoliji i ABI (iz Hardhat artifacts)
export const TOKEN_ADRESA = '0xc7d2141b0691992d48eeb442df68fcca92a506f4'
export const MODUL_ADRESA = '0xb16526ffda804ff991a750e7624fc79bf1bc8bc1'

export const TOKEN_ABI = [
  {
    "inputs": [],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "spender",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "allowance",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "needed",
        "type": "uint256"
      }
    ],
    "name": "ERC20InsufficientAllowance",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "sender",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "balance",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "needed",
        "type": "uint256"
      }
    ],
    "name": "ERC20InsufficientBalance",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "approver",
        "type": "address"
      }
    ],
    "name": "ERC20InvalidApprover",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "receiver",
        "type": "address"
      }
    ],
    "name": "ERC20InvalidReceiver",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "sender",
        "type": "address"
      }
    ],
    "name": "ERC20InvalidSender",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "spender",
        "type": "address"
      }
    ],
    "name": "ERC20InvalidSpender",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "owner",
        "type": "address"
      }
    ],
    "name": "OwnableInvalidOwner",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "account",
        "type": "address"
      }
    ],
    "name": "OwnableUnauthorizedAccount",
    "type": "error"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "administrator",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "bool",
        "name": "aktivan",
        "type": "bool"
      }
    ],
    "name": "AdministratorPostavljen",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "owner",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "spender",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "value",
        "type": "uint256"
      }
    ],
    "name": "Approval",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "grupaId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "ucenik",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "dodijelio",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "iznos",
        "type": "uint256"
      }
    ],
    "name": "BodoviDodijeljeni",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "grupaId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "ucenik",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "ispravio",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "stariIznos",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "noviIznos",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "vrijeme",
        "type": "uint256"
      }
    ],
    "name": "BodoviIspravljeni",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "grupaId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "stvorio",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "string",
        "name": "gradivo",
        "type": "string"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "najveciBrojBodova",
        "type": "uint256"
      }
    ],
    "name": "GrupaStvorena",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "modul",
        "type": "address"
      }
    ],
    "name": "ModulPostavljen",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "previousOwner",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "newOwner",
        "type": "address"
      }
    ],
    "name": "OwnershipTransferred",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "trenutniVlasnik",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "predlozeniVlasnik",
        "type": "address"
      }
    ],
    "name": "PrijenosVlasnistvaPredlozen",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "pokrenuo",
        "type": "address"
      }
    ],
    "name": "SkolskaGodinaZavrsena",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "from",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "to",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "value",
        "type": "uint256"
      }
    ],
    "name": "Transfer",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "ucitelj",
        "type": "address"
      }
    ],
    "name": "UciteljDodan",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "ucitelj",
        "type": "address"
      }
    ],
    "name": "UciteljUklonjen",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "stariVlasnik",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "noviVlasnik",
        "type": "address"
      }
    ],
    "name": "VlasnistvoPreneseno",
    "type": "event"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "name": "allowance",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "pure",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "name": "approve",
    "outputs": [
      {
        "internalType": "bool",
        "name": "",
        "type": "bool"
      }
    ],
    "stateMutability": "pure",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "account",
        "type": "address"
      }
    ],
    "name": "balanceOf",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "decimals",
    "outputs": [
      {
        "internalType": "uint8",
        "name": "",
        "type": "uint8"
      }
    ],
    "stateMutability": "pure",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "ucitelj",
        "type": "address"
      }
    ],
    "name": "dodajUcitelja",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "grupaId",
        "type": "uint256"
      },
      {
        "internalType": "address",
        "name": "ucenik",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "iznos",
        "type": "uint256"
      }
    ],
    "name": "dodijeliBodove",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "grupaId",
        "type": "uint256"
      },
      {
        "internalType": "address",
        "name": "ucenik",
        "type": "address"
      }
    ],
    "name": "dodjela",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "iznos",
        "type": "uint256"
      },
      {
        "internalType": "address",
        "name": "dodijelio",
        "type": "address"
      },
      {
        "internalType": "bool",
        "name": "postoji",
        "type": "bool"
      },
      {
        "internalType": "bool",
        "name": "ispravljena",
        "type": "bool"
      },
      {
        "internalType": "bool",
        "name": "potrosio",
        "type": "bool"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "grupaId",
        "type": "uint256"
      }
    ],
    "name": "grupa",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "najveciBrojBodova",
        "type": "uint256"
      },
      {
        "internalType": "address",
        "name": "stvorio",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "grupaId",
        "type": "uint256"
      },
      {
        "internalType": "address",
        "name": "ucenik",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "noviIznos",
        "type": "uint256"
      }
    ],
    "name": "ispraviBodove",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "racun",
        "type": "address"
      }
    ],
    "name": "jeAdministrator",
    "outputs": [
      {
        "internalType": "bool",
        "name": "",
        "type": "bool"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "racun",
        "type": "address"
      }
    ],
    "name": "jeUcitelj",
    "outputs": [
      {
        "internalType": "bool",
        "name": "",
        "type": "bool"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "modul",
    "outputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "name",
    "outputs": [
      {
        "internalType": "string",
        "name": "",
        "type": "string"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "owner",
    "outputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "administrator",
        "type": "address"
      },
      {
        "internalType": "bool",
        "name": "aktivan",
        "type": "bool"
      }
    ],
    "name": "postaviAdministratora",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "modul_",
        "type": "address"
      }
    ],
    "name": "postaviModul",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "predlozeniVlasnik",
    "outputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "noviVlasnik",
        "type": "address"
      }
    ],
    "name": "prenesiVlasnistvo",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "prihvatiVlasnistvo",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "renounceOwnership",
    "outputs": [],
    "stateMutability": "pure",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "skolskaGodina",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "ucenik",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "iznos",
        "type": "uint256"
      }
    ],
    "name": "spaliZaKupnju",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "string",
        "name": "gradivo",
        "type": "string"
      },
      {
        "internalType": "uint256",
        "name": "najveciBrojBodova",
        "type": "uint256"
      }
    ],
    "name": "stvoriGrupu",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "grupaId",
        "type": "uint256"
      }
    ],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "symbol",
    "outputs": [
      {
        "internalType": "string",
        "name": "",
        "type": "string"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "totalSupply",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "name": "transfer",
    "outputs": [
      {
        "internalType": "bool",
        "name": "",
        "type": "bool"
      }
    ],
    "stateMutability": "pure",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "name": "transferFrom",
    "outputs": [
      {
        "internalType": "bool",
        "name": "",
        "type": "bool"
      }
    ],
    "stateMutability": "pure",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "name": "transferOwnership",
    "outputs": [],
    "stateMutability": "pure",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "ucitelj",
        "type": "address"
      }
    ],
    "name": "ukloniUcitelja",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "vlasnik",
    "outputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "zavrsiSkolskuGodinu",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  }
]

export const MODUL_ABI = [
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "token_",
        "type": "address"
      }
    ],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "nagradaId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "promijenio",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "staraCijena",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "novaCijena",
        "type": "uint256"
      }
    ],
    "name": "CijenaPromijenjena",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "kuponId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "oznacio",
        "type": "address"
      }
    ],
    "name": "KuponOznacen",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "nagradaId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "dodao",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "cijena",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "zaliha",
        "type": "uint256"
      }
    ],
    "name": "NagradaDodana",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "kuponId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "nagradaId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "ucenik",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "cijena",
        "type": "uint256"
      }
    ],
    "name": "NagradaKupljena",
    "type": "event"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "cijena",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "zaliha",
        "type": "uint256"
      }
    ],
    "name": "dodajNagradu",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "nagradaId",
        "type": "uint256"
      }
    ],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "nagradaId",
        "type": "uint256"
      }
    ],
    "name": "kupiNagradu",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "kuponId",
        "type": "uint256"
      }
    ],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "kuponId",
        "type": "uint256"
      }
    ],
    "name": "kupon",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "nagradaId",
        "type": "uint256"
      },
      {
        "internalType": "address",
        "name": "ucenik",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "godina",
        "type": "uint256"
      },
      {
        "internalType": "bool",
        "name": "iskoristen",
        "type": "bool"
      },
      {
        "internalType": "bool",
        "name": "istekao",
        "type": "bool"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "nagradaId",
        "type": "uint256"
      }
    ],
    "name": "nagrada",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "cijena",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "zaliha",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "kuponId",
        "type": "uint256"
      }
    ],
    "name": "oznaciKupon",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "nagradaId",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "novaCijena",
        "type": "uint256"
      }
    ],
    "name": "promijeniCijenu",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  }
]
