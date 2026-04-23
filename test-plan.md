# Test plan — InMoov C2 Console (v1)

**URL**: https://dist-pbvodglh.devinapps.com
**Mode**: browser end-to-end, recorded.

## What changed
Primera versión de la consola de control IA para el robot InMoov. Es un simulador web que imita estar conectado al robot real. Incluye control de 38 servos, simulador 3D sincronizado, modos manual/auto/autónomo/VR, visión con cámara, audio con STT/TTS, IA conversacional, misiones autónomas, geolocalización e integraciones mock.

## Primary flow — adversarial checks

Each assertion below is designed so a broken implementation would visibly produce a different result.

### T1 · Servo slider drives 3D robot in real time
- **Action**: Abrir la app. En el panel "Control de motores" → grupo "Cabeza", mover el slider **Head Yaw** al máximo (>140°).
- **Assert**: En el panel "Simulador 3D", la cabeza del robot debe girar visiblemente hacia un lado (rotación sobre el eje Y del cuello). El valor numérico del slider debe mostrar un ángulo cercano a 160° y el "act" (posición actual) debe converger hacia ese valor en <1s.
- **Why adversarial**: Si el bucle de simulación (`tick`) o el binding Humanoid↔store estuvieran rotos, el robot seguiría en posición home y el valor "act" no cambiaría.

### T2 · Postura preconfigurada "Saludo"
- **Action**: Clic en botón "Saludo" dentro de Posturas preconfiguradas.
- **Assert**: El robot levanta el brazo **derecho** por encima del hombro con la mano abierta (dedos extendidos hacia arriba). Aparece log "POSE — Aplicando postura 'Saludo'" en el Event log. El chip del botón "Saludo" queda marcado como activo.
- **Why adversarial**: Si la acción `applyPose` no mapeara los servos correctos (`shoulder_r_pitch=140`, `elbow_r=30`, dedos=0), el brazo no subiría ni los dedos se abrirían.

### T3 · Cambio de modo + E-STOP
- **Action**: En la top bar, clic en **AUTÓNOMO**. Luego clic en **E-STOP** (botón rojo arriba a la derecha).
- **Assert**:
  - Al pulsar Autónomo: el botón queda resaltado en cian con glow; el StatusStrip inferior muestra `MODE autonomous`; aparece log "MODE — Modo cambiado a AUTONOMOUS".
  - Al pulsar E-STOP: el botón pasa a rojo sólido con texto "STOP ACTIVO" parpadeante; el borde exterior del Simulador 3D muestra marco rojo pulsante; el StatusStrip muestra `E-STOP` rojo; log con nivel error "PARADA DE EMERGENCIA activada".
- **Why adversarial**: Si el E-STOP no congelara la simulación o no emitiera log/estilos, no veríamos los tres indicadores simultáneos.

### T4 · IA conversacional ejecuta comandos
- **Action**: En el panel "IA conversacional", escribir exactamente `saluda` y pulsar Enviar.
- **Assert**:
  1. Aparece un mensaje rol=Operador con texto "saluda".
  2. Aparece respuesta rol=ATLAS-IA que empieza por `Ejecutando postura "Saludo"`.
  3. El robot ejecuta la postura Saludo en el 3D (brazo derecho arriba).
  4. El navegador habla el mensaje en español vía TTS (verificable porque el indicador de síntesis del SO se activa / o audible).
- **Why adversarial**: Si el parser `reply()` no reconociera "saluda" o si `applyPose` no se propagara desde el chat, el robot no se movería y el texto sería el fallback "No reconozco esa orden...".

### T5 · Misión autónoma progresa paso a paso
- **Action**: En panel "Misiones", clic en "Iniciar" de la misión **Patrulla perimetral**.
- **Assert**:
  - Status de la misión pasa a `running`; el modo cambia automáticamente a Autónomo; el primer paso "Inicializar sensores" cambia a circulito cian parpadeante.
  - Tras ~2.5s el paso 1 pasa a verde (done) y el paso 2 "Escaneo 360º del entorno" se vuelve cian parpadeante.
  - Al completarse los 5 pasos, la misión queda en status `done` y el modo vuelve a `auto`.
- **Why adversarial**: Si `advanceMission()` o el `setInterval` del MissionsPanel no se ejecutaran, los pasos permanecerían todos como "pending".

### T6 · Geolocalización real
- **Action**: En panel "Geolocalización · mapa", clic en "Rastrear". Aceptar permiso de geolocalización del navegador.
- **Assert**:
  - El subtítulo del panel muestra coordenadas reales `<lat>, <lon> ±<acc>m` con valores numéricos (no "Sin posición").
  - El iframe de OpenStreetMap se carga y muestra un mapa con marcador.
  - Si el navegador deniega el permiso, se espera log "GEO — <mensaje de error>" y la UI permanece en estado "Sin telemetría GPS".
- **Why adversarial**: Si no se llamara a `watchGeo` o el store no se actualizara, el subtítulo seguiría siendo "Sin posición" y no habría iframe.

### T7 · Telemetría simulada en vivo
- **Action**: Observar el panel "Telemetría" durante 10s tras lanzar la misión.
- **Assert**:
  - CPU sube por encima del baseline (≥40%) cuando está en modo autónomo con cámara/mic desactivados.
  - Uptime incrementa monotónicamente.
  - Packets OK > 0 y aumentando en el StatusStrip.
  - Batería decrece lentamente (al menos 1% tras 30s en autónomo).
- **Why adversarial**: Si `tick()` no corriera, todos los valores serían estáticos.

## Out of scope for this recording
- WebXR Meta Quest (requiere hardware físico; solo verificaré que el botón "Entrar VR" aparece y lanza la API `xrStore.enterVR()`; la aceptación de la sesión requiere HMD).
- Micrófono/cámara interactivos completos (el entorno de test puede no tener dispositivos; se verificará que los botones "Activar" piden permiso y que la UI cambia cuando el permiso se concede o deniega).
- Integraciones OAuth reales (son mock deliberado en v1).

## Expected outcome
Un recording continuo (≤2 min) donde un revisor ve en orden T1→T7 y puede concluir inmediatamente que la consola funciona end-to-end.
