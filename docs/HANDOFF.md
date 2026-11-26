# Traspaso — dónde estamos y cómo seguir

Léelo entero antes de tocar nada en un chat nuevo.

## Estado

**Fecha:** 2026-10-23. El MVP de la spec §3 está completo; ver la auditoría punto por punto en [`AUDITORIA-MVP.md`](AUDITORIA-MVP.md).

| Pieza | Estado |
|---|---|
| Prototipo visual (`design/`) | HTML/CSS/JS sin build; referencia visual. Arte de Riot solo enlazado. |
| Motor (`src/engine`) | Determinista con semilla: posiciones, intercambio, estrés/crisis/virtud, Presagio, Niebla Negra, botín, cinturón de pociones, intenciones, daño §5.4, gear con pasivas, reliquias con cola de eventos y tope anti-bucle, tienda, eventos, cofres, metaprogresión. |
| App React (`src/screens`, `src/state`) | Menú → Preparación → Mapa → Combate/Élite/Jefe → Botín → Descanso/Comerciante/Evento/Tesoro/Santuario → Resultado, con Equipo, Archivo y Equipo del menú. |
| Contenido | 173 campeones (los 167 de antes más Brand, Swain, Heimerdinger, Locke, Yunara y Zaahen; todos desbloqueables salvo los 4 iniciales), 3460 cartas (20 por campeón), 60 objetos (lista completa en [`OBJETOS.md`](OBJETOS.md)) en 6 huecos con pasivas y desventajas, 35 reliquias (7 de jefe), 26 enemigos con encuentros y élites propias de cada acto (jungla; súbditos y dragones; base enemiga con Atakhan, el dragón arruinado y los de hextech y químtech), 20 eventos y 8 santuarios; mapas de 15 pisos en 3 actos (Barón, Dragón anciano, Viego). |
| Dificultad y meta | Ascensión 0–10 (nivel 10 = muerte permanente); Esquirlas y desbloqueos; **reglas de campaña** (heridas y la mitad del estrés se arrastran, quien no sale descansa, sanatorio por Esquirlas, 2 expediciones de bloqueo tras morir); 16 logros con Esquirlas; Archivo de logros, cartas y reliquias vistas; desafíos diarios. |
| Guardado | Expedición v7 (punto seguro + diario de acciones, reanuda exacto) y progreso permanente v4 (v1–v3 se migran); los datos dañados se apartan. |
| Pruebas | **917 tests en verde (48 ficheros)**, typecheck, build y presupuesto del paquete (`npm run check:bundle`) limpios; e2e con Playwright (`tests/e2e`: funciones, teclado, móvil, diario y expedición completa) sin errores, también en la integración continua (`.github/workflows/ci.yml`). |
| Equilibrio | Bot (`npm run balance`): gana ≈20 % en Ascensión 0 y ≈3 % en Ascensión 10. Un humano debería ganar más; falta validación humana. |
| Presentación, audio y ayuda | Fondo de combate pintado por acto y embestida al atacar; música ambiental por zona y efectos generados con Web Audio (sin archivos ni licencias), con volumen y silencio; tutorial de la primera expedición (8 pasos) y glosario; ayudas emergentes al tocar y con teclado; «Copiar diagnóstico» si una pantalla falla. |
| Git | Todo en `main`; ver `git log origin/main..main` para lo que aún no se haya subido. |

Planes y specs de cada pieza (todos hechos): ver la carpeta `docs/superpowers/` (`specs/` y `plans/`).

## Documentos (orden de autoridad, de más a menos)

1. [`specs/2026-10-19-modelo-cartas-design.md`](superpowers/specs/2026-10-19-modelo-cartas-design.md): cartas, estadísticas, ruta de daño, estados nuevos y enmienda del arte (§19).
2. [`specs/2026-10-19-reglas-nucleo-design.md`](superpowers/specs/2026-10-19-reglas-nucleo-design.md): reglas del núcleo.
3. [`handoff/CLAUDE_CODE_SPEC.md`](handoff/CLAUDE_CODE_SPEC.md) y [`handoff/PROMPT_CLAUDE_DESIGN.md`](handoff/PROMPT_CLAUDE_DESIGN.md): diseño preliminar original. Manda donde los dos de arriba no digan nada.

## Reglas de trabajo con el usuario

- **Consultar antes de cualquier decisión que cambie lo que ya existe** (reglas, estructura, arte, dependencias).
- Arte de Riot: solo enlazado, con crédito; **nunca** se descarga al repo. Uso personal; si se publica, se sustituye.
- Números ajustables solo en `src/engine/config.ts`.
- Flujo usado: brainstorming → spec → plan TDD → ejecución con subagentes (una tarea cada uno, revisión entre tareas).
- El usuario escribe en español; documentos y mensajes de commit también.

## Siguientes pasos

Las fases 1–7 de [`PLAN-VERSION-FINAL.md`](PLAN-VERSION-FINAL.md) están hechas en todo lo que se puede hacer sin una persona delante (ver el estado de cada fase en ese documento). Lo que queda:

1. **Validación humana (fase 0, bloqueante):** jugar 10+ expediciones a mano (A0, A3, A6, A10), ver el arte real de Riot, probar en un móvil físico y con lector de pantalla. Anotar lo que aburre, lo que mata sin entender por qué y lo que domina, en `docs/superpowers/specs/2026-xx-validacion.md`.
2. **Ajustar el equilibrio con esos datos (fase 1):** hoy el bot gana ≈20 % en A0 y ≈3 % en A10; el objetivo orientativo es un humano medio en ≈35–45 % en A0. Todo vive en `src/data/` y `src/engine/config.ts`; medir con `npm run balance`.
3. **Revisar las decisiones** que tomó Claude por su cuenta: tablas «Decisiones de Claude» de [`specs/2026-10-20-revision-fase1.md`](superpowers/specs/2026-10-20-revision-fase1.md) y de [`specs/2026-10-20-contenido-fase2.md`](superpowers/specs/2026-10-20-contenido-fase2.md), y los números de la campaña (`CONFIG.campaign`) y de los logros (`data/achievements.ts`).
4. **Etiquetar la 1.0** cuando la validación humana no encuentre bloqueantes.

Opcional: más contenido por acto (tras cambiar objetos, reliquias o pociones, `npm run gen:items` regenera `OBJETOS.md`). Para añadir un campeón: tipo en `ChampionId`, `CHAMPIONS`, `CRISIS`, `LANES`, 8 cartas con mejora, 5 en `STARTER_DECK`, `u('champion', …)` en `unlocks.ts`, pesos en `tests/balance/bot.ts` y `npm run gen:cards` para las 12 extra.

## Decisiones pendientes y temas aparcados

- **Vulnerable por ronda (confirmado por el usuario el 2026-10-19):** la regla aprobada («−1 al final del turno del afectado») hacía que el vulnerable de un aliado caducase antes de que atacasen los enemigos. El plan usa: aliados pierden 1 al empezar su siguiente turno; enemigos, justo después de actuar.
- Guardado: punto seguro en el mapa/Equipo + **diario** de acciones del nodo en curso (`save/saveManager.ts`, `state/gameStore.ts`); al continuar se reproducen con el motor determinista. Cualquier acción nueva que cambie el estado dentro de un nodo debe llamar a `record(...)` y estar en `JOURNAL_ACTIONS`. Si cambias la forma de `Expedition`, sube `SAVE_VERSION` y escribe una migración o los guardados viejos se descartan.
- Deriva (Presagio) combinada con revivir: comportamiento sin especificar.
- El `CLAUDE_CODE_SPEC.md` original pide listar sus reglas ambiguas antes de programar cada fase: se hizo la fase 1 sin esa ronda de preguntas (el usuario delegó); hacerla antes del resto de la fase 3 (campaña §14, logros, Archivo ampliado). Ya está hecha la parte de desafíos diarios (`tests/e2e/daily.mjs`).
- Equilibrio: ver la tabla de estado; cotas anchas en `tests/balance/balance.test.ts`; afinar en `src/data/` con `npm run balance`.
- **Skills de Claude Code:** `superpowers`, `ui-ux-pro-max` y las demás no están preinstaladas en las sesiones en la nube; hay que volver a subirlas o instalarlas desde sus repos (`obra/superpowers`, `nextlevelbuilder/ui-ux-pro-max-skill`, `DietrichGebert/ponytail`, `nutlope/hallmark`, `microsoft/playwright-cli`, `vercel-labs/agent-skills`).

## Cómo ejecutar

```bash
npm install
```

```bash
npm test
```

```bash
npm run typecheck
```

```bash
npm run dev
```

Pruebas de punta a punta (tras `npm run build`; con el Chrome instalado en Windows o el que da `npx playwright-core install chromium`):

```bash
CHROMIUM_PATH="/c/Program Files/Google/Chrome/Application/chrome.exe" node tests/e2e/features.mjs shots
```

```bash
npm run check:bundle
```

```bash
python -m http.server 5188 --directory design
```

Luego abre <http://localhost:5188>. En Claude Code: servidor `design` de `.claude/launch.json`. Requisitos y plugins: ver [`README.md`](../README.md).
