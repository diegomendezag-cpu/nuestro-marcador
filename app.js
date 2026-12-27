
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getAuth, signInAnonymously } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import {
  getFirestore, doc, onSnapshot, runTransaction
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDWgXc815SSOV4N41DttykiOl3WM_0CR_I",
  authDomain: "nuestro-marcador.firebaseapp.com",
  projectId: "nuestro-marcador",
  storageBucket: "nuestro-marcador.firebasestorage.app",
  messagingSenderId: "275810663996",
  appId: "1:275810663996:web:f0ef79ff21df86abe88d39",
  measurementId: "G-L1T46RTH6V"
};

const $ = (id) => document.getElementById(id);

const params = new URLSearchParams(location.search);
let roomId = params.get("sala");

if (!roomId) {
  roomId = Math.random().toString(36).slice(2, 10);
  params.set("sala", roomId);
  history.replaceState({}, "", `${location.pathname}?${params.toString()}`);
}

$("roomLabel").textContent = `Sala: ${roomId}`;

let state = {
  name1: "Jugador 1",
  name2: "Jugador 2",
  score1: 0,
  score2: 0,
  round: 1
};

let db = null;
let roomRef = null;
let connected = false;

function showStatus(message) {
  $("connection").textContent = message;
}

function render() {
  $("name1").value = state.name1;
  $("name2").value = state.name2;
  $("score1").textContent = state.score1;
  $("score2").textContent = state.score2;
  $("roundLabel").textContent = `Ronda ${state.round}`;

  const leader = state.score1 === state.score2
    ? "¡Van empatados!"
    : state.score1 > state.score2
      ? `${state.name1} va ganando ♡`
      : `${state.name2} va ganando ♡`;

  $("leader").textContent = leader;
}

// Actualiza primero la pantalla y después intenta sincronizar.
async function save(change) {
  const previous = { ...state };

  state = {
    ...state,
    ...(typeof change === "function" ? change(state) : change)
  };

  render();

  if (!db || !roomRef || !connected) {
    showStatus("Marcador en modo local. Esperando conexión con Firebase.");
    return;
  }

  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      const current = snap.exists()
        ? snap.data()
        : previous;

      const updates = typeof change === "function"
        ? change(current)
        : change;

      tx.set(roomRef, {
        ...current,
        ...updates,
        updatedAt: Date.now()
      });
    });

    showStatus("Conectado y sincronizado ♡");
  } catch (error) {
    console.error("Error al guardar:", error);
    showStatus("No se pudo sincronizar. Revisa Firebase.");
  }
}

function bind() {
  $("plus1").onclick = () => save(s => ({ score1: s.score1 + 1 }));
  $("minus1").onclick = () => save(s => ({ score1: Math.max(0, s.score1 - 1) }));

  $("plus2").onclick = () => save(s => ({ score2: s.score2 + 1 }));
  $("minus2").onclick = () => save(s => ({ score2: Math.max(0, s.score2 - 1) }));

  $("name1").addEventListener("change", e => {
    save({ name1: e.target.value.trim() || "Jugador 1" });
  });

  $("name2").addEventListener("change", e => {
    save({ name2: e.target.value.trim() || "Jugador 2" });
  });

  $("nextRound").onclick = () => save(s => ({ round: s.round + 1 }));

  $("reset").onclick = () => $("confirmReset").showModal();

  $("confirmReset").addEventListener("close", () => {
    if ($("confirmReset").returnValue === "confirm") {
      save({ score1: 0, score2: 0, round: 1 });
    }
  });

  $("copyLink").onclick = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      $("copyLink").textContent = "¡Copiado!";
      setTimeout(() => {
        $("copyLink").textContent = "Copiar enlace";
      }, 1600);
    } catch (error) {
      showStatus("No se pudo copiar el enlace.");
    }
  };

  $("accent").onchange = e => {
    document.body.classList.remove(
      "accent-lavender",
      "accent-peach",
      "accent-mint"
    );

    if (e.target.value !== "rose") {
      document.body.classList.add(`accent-${e.target.value}`);
    }
  };
}

bind();
render();
showStatus("Iniciando marcador...");

try {
  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  db = getFirestore(app);

  await signInAnonymously(auth);

  roomRef = doc(db, "rooms", roomId);

  await runTransaction(db, async (tx) => {
    const snap = await tx.get(roomRef);

    if (!snap.exists()) {
      tx.set(roomRef, {
        ...state,
        updatedAt: Date.now()
      });
    }
  });

  connected = true;

  onSnapshot(roomRef, (snap) => {
    if (snap.exists()) {
      state = { ...state, ...snap.data() };
      render();
    }

    showStatus("Conectado y sincronizado ♡");
  }, (error) => {
    console.error("Error de sincronización:", error);
    connected = false;
    showStatus("Error de conexión o permisos de Firebase.");
  });

} catch (error) {
  console.error("Error de Firebase:", error);
  connected = false;
  showStatus("Modo local: Firebase no pudo conectarse.");
}

