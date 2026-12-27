const firebaseConfig = {
  apiKey: "AIzaSyDWgXc815SSOV4N41DttykiOl3WM_0CR_I",
  authDomain: "nuestro-marcador.firebaseapp.com",
  projectId: "nuestro-marcador",
  storageBucket: "nuestro-marcador.firebasestorage.app",
  messagingSenderId: "275810663996",
  appId: "1:275810663996:web:f0ef79ff21df86abe88d39",
  measurementId: "G-L1T46RTH6V"
};

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getAuth, signInAnonymously } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import {
  getFirestore, doc, onSnapshot, setDoc, updateDoc, runTransaction
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
let roomId = params.get("sala");
if (!roomId) {
  roomId = Math.random().toString(36).slice(2, 10);
  params.set("sala", roomId);
  history.replaceState({}, "", `${location.pathname}?${params.toString()}`);
}
$("roomLabel").textContent = `Sala: ${roomId}`;

const isConfigured = firebaseConfig.apiKey !== "PEGA_AQUI_TU_API_KEY" &&
                     firebaseConfig.projectId !== "PEGA_AQUI_TU_PROJECT_ID";
let state = { name1: "Jugador 1", name2: "Jugador 2", score1: 0, score2: 0, round: 1 };
let roomRef, db, busy = false;

function render() {
  $("name1").value = state.name1;
  $("name2").value = state.name2;
  $("score1").textContent = state.score1;
  $("score2").textContent = state.score2;
  $("roundLabel").textContent = `Ronda ${state.round}`;
  const leader = state.score1 === state.score2 ? "¡Van empatados!" :
    state.score1 > state.score2 ? `${state.name1} va ganando ♡` : `${state.name2} va ganando ♡`;
  $("leader").textContent = leader;
}
function showStatus(message) { $("connection").textContent = message; }

async function save(patch) {
  if (!roomRef || busy) return;
  busy = true;
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      const current = snap.exists() ? snap.data() : state;
      tx.set(roomRef, { ...current, ...patch, updatedAt: Date.now() });
    });
  } catch (e) {
    console.error(e); showStatus("No se pudo guardar. Revisa la conexión y la configuración.");
  } finally { busy = false; }
}

function bind() {
  $("plus1").onclick = () => save({ score1: state.score1 + 1 });
  $("minus1").onclick = () => save({ score1: Math.max(0, state.score1 - 1) });
  $("plus2").onclick = () => save({ score2: state.score2 + 1 });
  $("minus2").onclick = () => save({ score2: Math.max(0, state.score2 - 1) });
  $("name1").addEventListener("change", e => save({ name1: e.target.value.trim() || "Jugador 1" }));
  $("name2").addEventListener("change", e => save({ name2: e.target.value.trim() || "Jugador 2" }));
  $("nextRound").onclick = () => save({ round: state.round + 1 });
  $("reset").onclick = () => $("confirmReset").showModal();
  $("confirmReset").addEventListener("close", () => {
    if ($("confirmReset").returnValue === "confirm")
      save({ score1: 0, score2: 0, round: 1 });
  });
  $("copyLink").onclick = async () => {
    await navigator.clipboard.writeText(location.href);
    $("copyLink").textContent = "¡Copiado!";
    setTimeout(() => $("copyLink").textContent = "Copiar enlace", 1600);
  };
  $("accent").onchange = e => {
    document.body.classList.remove("accent-lavender", "accent-peach", "accent-mint");
    if (e.target.value !== "rose") document.body.classList.add(`accent-${e.target.value}`);
  };
}

bind();
render();

if (!isConfigured) {
  showStatus("Vista de diseño: configura Firebase siguiendo el archivo LEEME para activar la sincronización.");
} else {
  try {
    const app = initializeApp(firebaseConfig);
    const auth = getAuth(app);
    db = getFirestore(app);
    await signInAnonymously(auth);
    roomRef = doc(db, "rooms", roomId);
    const first = await import("https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js");
    await runTransaction(db, async tx => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) tx.set(roomRef, { ...state, updatedAt: Date.now() });
    });
    onSnapshot(roomRef, snap => {
      if (snap.exists()) { state = { ...state, ...snap.data() }; render(); }
      showStatus("Conectado y sincronizado ♡");
    }, error => {
      console.error(error); showStatus("Error de conexión o permisos de Firebase.");
    });
  } catch (error) {
    console.error(error);
    showStatus("Firebase no está listo. Revisa la configuración del archivo LEEME.");
  }
}
