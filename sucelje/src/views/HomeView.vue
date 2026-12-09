<script setup>
import { ref } from 'vue'
import { useWalletStore } from '@/stores/wallet'
import { TOKEN_ADRESA } from '@/contracts'

const wallet = useWalletStore()

const poruka = ref('')   // uspjeh
const greska = ref('')   // poruka iz ugovora kad transakcija pada
const radi = ref(false)

// Saldo
const saldoAdresa = ref('')
const saldo = ref('')

// Stvori grupu
const gradivo = ref('Arduino')
const najvise = ref(20)

// Dodijeli bodove
const grupaId = ref(1)
const ucenik = ref('')
const iznos = ref(15)

function ocisti() {
  poruka.value = ''
  greska.value = ''
}

// Poruka greske iz ugovora (npr. "Nisi ucitelj") je u e.reason
function prikaziGresku(e) {
  greska.value = e.reason || e.shortMessage || e.message
}

// Citanje: ne trazi potpis
async function procitajSaldo() {
  ocisti()
  try {
    const s = await wallet.token().balanceOf(saldoAdresa.value || wallet.adresa)
    saldo.value = s.toString()
  } catch (e) {
    prikaziGresku(e)
  }
}

// Pisanje: trazi potpis u MetaMasku i ceka potvrdu
async function stvoriGrupu() {
  ocisti()
  radi.value = true
  try {
    const tx = await wallet.token().stvoriGrupu(gradivo.value, BigInt(najvise.value))
    await tx.wait()
    poruka.value = `Grupa stvorena. Transakcija: ${tx.hash}`
  } catch (e) {
    prikaziGresku(e)
  } finally {
    radi.value = false
  }
}

async function dodijeliBodove() {
  ocisti()
  radi.value = true
  try {
    const tx = await wallet.token().dodijeliBodove(BigInt(grupaId.value), ucenik.value, BigInt(iznos.value))
    await tx.wait()
    poruka.value = `Bodovi dodijeljeni. Transakcija: ${tx.hash}`
  } catch (e) {
    prikaziGresku(e)
  } finally {
    radi.value = false
  }
}
</script>

<template>
  <main class="stranica">
    <h1>SMART Token – školska nagradna trgovina</h1>
    <p class="mala">Token: {{ TOKEN_ADRESA }}</p>

    <section>
      <button @click="wallet.spoji">Spoji MetaMask</button>
      <p v-if="wallet.adresa">Spojen račun: {{ wallet.adresa }}</p>
      <p v-if="wallet.greska" class="greska">{{ wallet.greska }}</p>
    </section>

    <template v-if="wallet.adresa">
      <section>
        <h2>Saldo (balanceOf)</h2>
        <input v-model="saldoAdresa" placeholder="adresa (prazno = moj račun)" />
        <button @click="procitajSaldo">Pročitaj saldo</button>
        <p v-if="saldo !== ''">Saldo: {{ saldo }} SMT</p>
      </section>

      <section>
        <h2>Stvori grupu zadataka (stvoriGrupu)</h2>
        <input v-model="gradivo" placeholder="gradivo" />
        <input v-model="najvise" type="number" placeholder="najveći broj bodova" />
        <button :disabled="radi" @click="stvoriGrupu">Stvori grupu</button>
      </section>

      <section>
        <h2>Dodijeli bodove (dodijeliBodove)</h2>
        <input v-model="grupaId" type="number" placeholder="ID grupe" />
        <input v-model="ucenik" placeholder="adresa učenika" />
        <input v-model="iznos" type="number" placeholder="iznos" />
        <button :disabled="radi" @click="dodijeliBodove">Dodijeli</button>
      </section>

      <p v-if="radi">Čekam potvrdu transakcije...</p>
      <p v-if="poruka" class="uspjeh">{{ poruka }}</p>
      <p v-if="greska" class="greska">Greška: {{ greska }}</p>
    </template>
  </main>
</template>

<style scoped>
.stranica { max-width: 640px; margin: 2rem auto; font-family: sans-serif; }
section { margin: 1.5rem 0; padding: 1rem; border: 1px solid #ccc; border-radius: 8px; }
input { display: block; width: 100%; margin: 0.3rem 0; padding: 0.4rem; }
button { margin-top: 0.4rem; padding: 0.4rem 1rem; cursor: pointer; }
.greska { color: #c00; font-weight: bold; }
.uspjeh { color: #070; word-break: break-all; }
.mala { font-size: 0.8rem; color: #666; }
</style>
