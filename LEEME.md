# Nuestro marcador ♡ — guía para Windows

Este proyecto contiene una página editable. Para que dos personas vean los mismos puntos en tiempo real, debes conectar Firebase una sola vez y publicarla en internet.

## 1. Editar el diseño
1. Descarga y descomprime `marcador_dos.zip`.
2. Abre la carpeta `marcador_dos`.
3. Instala Visual Studio Code desde https://code.visualstudio.com/ (es gratuito).
4. En VS Code, selecciona **Archivo > Abrir carpeta** y elige `marcador_dos`.
5. Edita `index.html` (textos y estructura) y `styles.css` (colores, tamaños y apariencia).
6. `app.js` contiene la lógica de los puntos y la conexión a Firebase.

Puedes cambiar los colores desde el menú “Personalizar marcador” de la propia página. Los nombres se editan directamente en las tarjetas.

## 2. Crear el proyecto Firebase gratuito
1. Entra a https://console.firebase.google.com/ e inicia sesión con Google.
2. Pulsa **Crear un proyecto**. Ponle un nombre, por ejemplo `nuestro-marcador`.
3. Cuando esté creado, pulsa el icono web `</>` para registrar una aplicación web. Ponle un nombre y registra la app.
4. Firebase mostrará un bloque `firebaseConfig`. Copia los valores `apiKey`, `authDomain`, `projectId` y `appId`.
5. Abre `app.js` en VS Code y reemplaza los cuatro textos `PEGA_AQUI...` por los valores reales. Conserva las comillas.

## 3. Activar inicio de sesión anónimo
1. En Firebase, abre **Authentication > Get started**.
2. En **Sign-in method**, activa **Anonymous** y guarda.

## 4. Crear la base de datos
1. Abre **Firestore Database > Create database**.
2. Elige una ubicación cercana, si está disponible.
3. Inicia en modo producción.
4. En la pestaña **Rules**, reemplaza las reglas por estas y pulsa **Publish**:

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /rooms/{roomId} {
      allow read, write: if request.auth != null;
    }
  }
}
```

IMPORTANTE: cualquier persona que tenga el enlace de una sala podrá ver y modificar su marcador. No guardes información personal. El inicio anónimo evita accesos sin sesión, pero el enlace funciona como invitación.

## 5. Probarlo en tu computador
La página usa módulos JavaScript y debe abrirse desde un servidor web, no haciendo doble clic en `index.html`.
Una forma sencilla:
1. Instala Visual Studio Code.
2. En VS Code abre **Extensiones** y busca **Live Server** (autor: Ritwick Dey).
3. Instálala y pulsa **Go Live**.
4. Se abrirá la página en el navegador. La primera vez, revisa que abajo diga “Conectado y sincronizado ♡”.

## 6. Publicarla para compartirla
Puedes usar Firebase Hosting:
1. Instala Node.js LTS desde https://nodejs.org/.
2. Abre PowerShell en la carpeta `marcador_dos`.
3. Ejecuta:

```powershell
npm install -g firebase-tools
firebase login
firebase init hosting
```

Cuando pregunte:
- Usa el proyecto Firebase que creaste.
- Public directory: `.` (un punto).
- Configure as a single-page app: `No`.
- Set up automatic builds: `No`.
- Si pregunta si `index.html` existe y si quieres sobrescribirlo, responde `No`.

Luego ejecuta:

```powershell
firebase deploy
```

Firebase te mostrará una dirección web. Ábrela, copia el enlace completo que incluye `?sala=...` y envíaselo a la otra persona. Ambos deben usar exactamente el mismo enlace para compartir el marcador.

## Nota sobre cuotas
El plan gratuito de Firebase tiene límites de uso. Para un marcador de dos personas el uso normal suele ser pequeño, pero revisa las cuotas vigentes en la consola. No actives facturación para este proyecto si quieres mantenerlo estrictamente gratuito.
