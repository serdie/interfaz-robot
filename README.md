# INMOOV · ATLAS-C2

> AI-driven command & control console for the [InMoov](https://inmoov.fr/) open-source humanoid robot.

Una consola web de grado profesional — estética *military / corporate command center* — que **simula el robot InMoov completo** y permite controlarlo, hablarle, verlo a través de sus ojos, asignarle misiones autónomas o pilotarlo en realidad virtual desde un Meta Quest. Cuando quieras pasar al robot real solo tienes que cambiar el transporte (WebSocket / Serial / MyRobotLab) — la lógica y el UI ya están listos.

> **Live demo:** https://dist-pbvodglh.devinapps.com  · ábrela en PC, móvil o directamente en el navegador del Meta Quest y pulsa **ENTRAR VR**.

---

## ✦ Por qué existe

InMoov es un humanoide increíble pero el control estándar vive en [MyRobotLab](http://myrobotlab.org/). Este proyecto construye **la cabina del operador** que siempre quisiste: un puesto de mando con telemetría HUD, visión computacional, IA conversacional, misiones autónomas y soporte WebXR, listo para conectarse a cualquier backend del robot.

Ahora mismo todo el código frontend funciona como **gemelo digital** — sin hardware — pero está preparado para funcionar exactamente igual contra un robot físico: los mismos 38 servos, las mismas posturas, los mismos modos, la misma IA.

---

## ✦ Características

### Control y simulación
- **38 servos** del InMoov mapeados a su placa `NERVO`, con rangos `min/max/home` y agrupados por zona (cabeza, cuello, ojos, mandíbula, hombros, brazos, muñecas, manos, torso, piernas).
- **Gemelo digital 3D** procedural (three.js + react-three-fiber) sincronizado 60 fps con las posiciones reales de cada servo.
- **4 modos** de operación: `MANUAL` · `AUTO` · `AUTÓNOMO` · `VR`, con efectos visuales distintos y afectación de la telemetría simulada.
- **E-STOP** de emergencia que congela toda actuación, pinta el simulador en rojo y pinta el StatusStrip inferior en `E-STOP`.
- **Posturas preconfiguradas**: Home, Saludo, Apuntar, Puño, Manos abiertas, Reposo, Pensativo, Alerta, Escaneo.
- **Radar perimetral** (LIDAR 36 rayos + sonar 8 direcciones) girando con blips animados según los objetos detectados.
- **Telemetría**: CPU, RAM, temperatura, batería, voltaje, corriente, uptime, latencia y contadores de paquetes OK/KO, con degradación realista según modo y carga.

### Visión
- **Cámara real** del dispositivo (frontal/trasera) con preview fullscreen y HUD overlays.
- **Detección facial** nativa mediante `FaceDetector` (cuando el navegador la expone).
- **Detección de objetos** heurística con motion-map + bounding boxes en la imagen.

### Audio e IA
- **STT** (Web Speech API) en español con intermedios y finales.
- **TTS** (SpeechSynthesis) en español, voz configurable.
- **Visualizador** de espectro en vivo del micrófono.
- **Chat ATLAS-IA** que entiende órdenes naturales (`saluda`, `escanea`, `modo autónomo`, `patrulla`, `recibe visita`…) y las traduce en acciones que ejecuta el gemelo digital.
- **Control de autonomía** 0→100 % con deslizador.

### Misiones autónomas
- Misión **Patrulla perimetral** (5 pasos).
- Misión **Recepción de visitantes** (4 pasos).
- Misión **Inspección y dictado** (4 pasos).
- Cada paso avanza cada 2.5 s, actualiza telemetría y queda reflejado en el log.

### Mapa e integraciones
- **Mapa** OpenStreetMap embebido con **geolocalización real** del navegador (lat, lon, altitud, heading, velocidad, precisión).
- **Integraciones** con datos en vivo cuando metes tus propias credenciales (GitHub PAT, Google Drive OAuth, X Bearer, Instagram token) y mock lists cuando no. Feeds reales de GitHub (repos, PRs, events) y Drive (últimos ficheros) cuando conectas.

### Ajustes (nuevo)
- **Multi-proveedor de IA**: OpenAI, Anthropic (Claude), Google Gemini, Groq y **endpoint OpenAI-compatible** (Ollama, LM Studio, Together, etc.).
- Guarda **varias configuraciones** y elige cuál es la activa en cada momento. Botón **Probar** para verificar la clave sin gastar tokens.
- Las claves se guardan **únicamente en tu navegador** (`localStorage`) — nunca llegan a un servidor nuestro. Van directamente del browser al proveedor que elijas.

### WebXR
- Botón **ENTRAR VR** lanza la sesión WebXR directamente desde el navegador del Meta Quest. No necesitas app nativa: se abre la URL y el robot se renderiza en VR.

---

## ✦ Arquitectura

```
src/
├── App.tsx                 # Layout principal (sidebar + dashboard + router de paneles)
├── store/
│   ├── robot.ts            # Estado global del robot (zustand) — servos, sensores, misiones, chat
│   └── config.ts           # Configuración persistida — proveedores IA y credenciales (localStorage)
├── data/
│   ├── servos.ts           # 38 servos del InMoov con pin/board/min/max/home
│   └── poses.ts            # Posturas preconfiguradas
├── lib/
│   ├── ai.ts               # Parser de acciones + cerebro simulado (fallback)
│   ├── providers.ts        # Adaptadores unificados para OpenAI/Anthropic/Gemini/Groq/compat
│   ├── speech.ts           # STT + TTS (Web Speech API)
│   ├── vision.ts           # Detección facial + motion map + objetos
│   ├── geo.ts              # Watcher geolocalización del navegador
│   ├── github.ts           # Fetch /user, /repos, /events
│   ├── drive.ts            # Fetch Drive v3
│   └── googleOAuth.ts      # Implicit flow client-side
├── three/
│   ├── Scene.tsx           # Escena three.js + WebXR
│   └── Humanoid.tsx        # Modelo 3D procedural sincronizado con servos
└── components/             # 13 paneles HUD (servos, visión, audio, chat, mapa, misiones, radar,
                            #                telemetría, logs, integraciones, ajustes, topbar, robot)
```

### Flujo end-to-end
```
┌──────────────┐   ┌───────────┐   ┌──────────────┐   ┌─────────────────┐
│ Operador     │──▶│ ChatPanel │──▶│ parseActions │──▶│ store/robot     │
│ voz o texto  │   │           │   │ (lib/ai.ts)  │   │ .applyPose/mode │
└──────────────┘   └─────┬─────┘   └──────────────┘   │ .startMission   │
                         │                             └────────┬────────┘
                         ▼                                      ▼
                   ┌──────────────┐                     ┌───────────────┐
                   │ Proveedor IA │                     │ tick(dt)      │
                   │ (opcional)   │                     │ lerps servos  │
                   └──────┬───────┘                     │ telemetry etc │
                          │                             └───────┬───────┘
                          ▼                                     ▼
                   ┌──────────────┐                     ┌───────────────┐
                   │ TTS (Spanish)│                     │ Humanoid.tsx  │
                   └──────────────┘                     │ anima huesos  │
                                                        └───────────────┘
```

---

## ✦ Empezar en local

```bash
# Node 20+
npm install
npm run dev          # http://localhost:5173
```

Scripts:
- `npm run dev`     – Vite con HMR.
- `npm run build`   – build de producción en `dist/`.
- `npm run preview` – sirve el build localmente.
- `npm run lint`    – ESLint.

---

## ✦ Conectar una IA real

1. Entra en la pestaña **Ajustes** de la consola.
2. Pulsa **Nuevo** y elige proveedor: OpenAI, Anthropic, Gemini, Groq o OpenAI-compatible.
3. Pega tu API key (enlaces a la página oficial incluidos en cada opción).
4. Elige el círculo `○` a la izquierda para marcar el proveedor activo.
5. Pulsa **Probar** para verificar que responde.
6. Vuelve al chat: ahora el icono pasa a wifi verde (`LIVE`) y las respuestas vienen del LLM real. El parser de acciones (`saluda`, `patrulla`, …) sigue ejecutándose siempre antes, así que el robot responde a las órdenes incluso si el LLM va mal.

Puedes guardar **múltiples** proveedores y cambiar de uno a otro con un clic.

> **Ollama local:** elige *OpenAI-compatible*, base URL `http://localhost:11434/v1`, modelo el que tengas tirando (ej. `llama3.1`). Sin clave.

---

## ✦ Conectar integraciones

### GitHub
1. Crea un [Personal Access Token (fine-grained)](https://github.com/settings/tokens?type=beta) con permiso `repo`.
2. Pégalo en **Ajustes → GitHub** y pulsa **Conectar**.
3. El panel *Integraciones* del dashboard listará tus repos y actividad reales.

### Google Drive
1. Crea un OAuth 2.0 Client ID tipo *Web application* en [Google Cloud Console](https://console.cloud.google.com/apis/credentials).
2. Añade como **Authorized redirect URI** la URL mostrada en *Ajustes → Drive* (`https://TU-HOST/`).
3. Pega el Client ID en *Ajustes → Drive* y pulsa **Conectar** → te redirige a Google y vuelve con un token de sesión.
4. El panel lista los ficheros reales de tu Drive.

### X / Twitter e Instagram
Pega el Bearer / Access Token correspondiente en *Ajustes*. La publicación real requiere backend; la v1 enseña el flujo y registra el intent.

---

## ✦ Pasar al robot real

La arquitectura está preparada. En `src/store/robot.ts` hay un campo `connection` y un loop `tick()` que lerpa las posiciones. Para atacar hardware real:

1. Sustituye el mock de conexión por un WebSocket a tu bridge (MyRobotLab, ROS2 Humble con rosbridge-server, Arduino con WebSerial, Johnny-Five…).
2. Al cambiar `target[id]`, publica `{servo_id, angle}` por el socket.
3. En el callback de telemetría recibida, actualiza `position`, `sensors`, `geo` y `telemetry` vía los setters del store.
4. Opcional: integra MediaPipe Tasks / YOLO en WebGPU para sustituir la detección heurística.

El resto de la UI (posturas, misiones, chat, VR) seguirá funcionando exactamente igual.

---

## ✦ Stack

| Capa | Tecnología |
|---|---|
| Build | Vite 8 · React 19 · TypeScript 5 |
| Estado | Zustand + persist middleware |
| 3D | three.js · @react-three/fiber · @react-three/xr |
| UI | Tailwind 3 · Lucide icons · Rajdhani/Orbitron/JetBrains Mono |
| IA | Fetch directo a OpenAI, Anthropic, Gemini, Groq, OpenAI-compat |
| Speech | Web Speech API (STT + SpeechSynthesis) |
| Visión | Canvas + native FaceDetector + heurística |
| Mapa | OpenStreetMap embed + Geolocation API |
| VR | WebXR via @react-three/xr |

---

## ✦ Capturas

| Dashboard | Simulador 3D |
|---|---|
| ![dashboard](https://app.devin.ai/attachments/61ec1370-52cf-4c49-8d83-aa45f01681cf/demo.png) | *Se genera en tiempo real en el navegador* |

---

## ✦ Licencia

MIT — úsalo, fórkalo, despliégalo.

## ✦ Créditos

- [InMoov](https://inmoov.fr/) por Gaël Langevin — el hardware que inspira todo esto.
- three.js, React Three Fiber y @react-three/xr.
- OpenAI, Anthropic, Google, Groq y la comunidad open-source detrás de Ollama / LM Studio.

---

Hecho con IA para controlar a otra IA. 🤖
