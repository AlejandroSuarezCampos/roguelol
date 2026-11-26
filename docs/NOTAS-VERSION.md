# Notas de versión

## 1.0.0-rc.1 — candidata a la versión final (2026-11-25)

Todas las fases del [plan de la versión final](PLAN-VERSION-FINAL.md) hechas salvo la validación humana (fase 0), que decide si esta candidata pasa a ser la 1.0 o qué hay que ajustar antes.

**Juego**
- 173 campeones del LoL (todo el catálogo 16.23.1) con 20 cartas cada uno (≈3460), 4 iniciales y el resto desbloqueables. Nuevos: Brand, Swain, Heimerdinger, Locke, Yunara y Zaahen.
- Expedición de 3 actos de 15 pisos con jefe propio (Barón Nashor, Dragón anciano, Viego) y reliquia de jefe a elegir entre actos.
- 26 enemigos con encuentros y élites propias de cada acto: jungla de la Grieta; súbditos y dragones del río; base enemiga con Atakhan, el dragón arruinado y los de hextech y químtech.
- 20 eventos, 8 santuarios, 35 reliquias (runas del LoL incluidas) y 60 objetos con pasivas y desventajas en 6 huecos (lista completa en [`OBJETOS.md`](OBJETOS.md)).
- Ascensión 0–10 (el 10 con muerte permanente) y desafíos diarios.

**Entre expediciones**
- Reglas de campaña: las heridas graves y la mitad del estrés se arrastran; quien no sale descansa; sanatorio por Esquirlas; quien muere para siempre no puede salir en 2 expediciones.
- 16 logros con Esquirlas, desbloqueos y Archivo de bestiario, logros, cartas y reliquias vistas.

**Presentación, sonido y ayuda**
- Fondo de combate pintado por acto, embestida al atacar, daño flotante y sacudida al recibir golpes.
- Música ambiental por zona y efectos generados en el navegador (sin archivos de audio), con volumen y silencio.
- Tutorial de la primera expedición, glosario y ayudas emergentes también al tocar y con el teclado.
- Móvil vertical con cartas legibles, teclado completo, movimiento reducido y alto contraste.

**Técnico**
- Pantallas en trozos con descarga en segundo plano; presupuesto del paquete (`npm run check:bundle`).
- Integración continua: tipos, 917 tests, build, presupuesto y pruebas de punta a punta en Chromium.
- «Copiar diagnóstico» si una pantalla falla.
- Guardado de expedición v7 y progreso permanente v4; las versiones anteriores del progreso se migran sin perder nada.

**Pendiente para la 1.0**
- Jugar 10+ expediciones a mano y ajustar el equilibrio (hoy el bot gana ≈20 % en Ascensión 0).
- Probar en un móvil físico y con lector de pantalla.
- Revisar las decisiones que tomó Claude por su cuenta (ver [`HANDOFF.md`](HANDOFF.md)).

Proyecto fan no comercial. Arte de campeones, objetos y monstruos © Riot Games, enlazado desde Data Dragon y CommunityDragon.
