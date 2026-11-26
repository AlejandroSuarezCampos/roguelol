# Objetos, reliquias y pociones

Generado con `npm run gen:items` desde `src/data/` y `src/engine/config.ts`; no lo edites a mano.

## Pociones (4)

Cinturón de 3 huecos. No gastan energía. Fuera de combate solo se usan las curativas; ninguna afecta a derribados.

| Poción | Efecto | Precio |
|---|---|---|
| Poción de vida | Un aliado recupera 20 de vida. Se gasta. | 35 oro |
| Poción reutilizable | Un aliado recupera 8 de vida. Se rellena al empezar cada combate. | 40 oro |
| Elixir de hierro | Un aliado gana 15 de bloqueo. Solo en combate. | 50 oro |
| Elixir de brujería | La siguiente carta de daño mágico aplica 2 Marcas. Solo en combate. | 45 oro |

## Reliquias (35)

Las de jefe solo se eligen (1 de 3) tras vencer al jefe de los actos 1 y 2. Precio en la tienda según rareza.

### Común (12) — 120 oro

| Reliquia | Efecto | Desbloqueo |
|---|---|---|
| Corazón incandescente | Al ganar un combate, cada campeón en pie recupera 6 de vida. | — |
| Talismán de piedra | Al empezar el combate, todos los aliados ganan 5 de bloqueo. | — |
| Colmillo del lobo | Cuando un aliado cae, los demás ganan 8 de bloqueo (una vez por turno). | — |
| Lámpara de la Niebla | Al entrar en un nodo, la Niebla sube 2 menos. | — |
| Tótem de guardia | Al empezar el combate, aplica 1 Marca a todos los enemigos. | — |
| Lágrima de la diosa | La primera vez que consumes Marcas o Cargas cada turno, el lanzador gana 5 de bloqueo. | — |
| Chaleco de zarzas | Al recibir un golpe crítico, inflige 6 de daño verdadero al atacante. | — |
| Réplica | Cuando un aliado cae, aplica 1 Vulnerable a todos los enemigos (una vez por turno). | — |
| Segundo aliento | Al recibir un golpe, el campeón golpeado recupera 2 de vida (una vez por turno). | — |
| Revestimiento óseo | El primer golpe que recibe el equipo en cada combate le da 8 de bloqueo al golpeado. | — |
| Lluvia de espadas | Al jugar tu primer ataque del turno, roba 1 carta. | — |
| Galletas de reposición | Al ganar un combate, cada campeón en pie recupera 3 de vida. | — |

### Rara (13) — 170 oro

| Reliquia | Efecto | Desbloqueo |
|---|---|---|
| Emblema del asalto | Al jugar tu tercer ataque del turno, inflige 5 de daño verdadero a todos los enemigos. | 60 Esquirlas |
| Estandarte de la compañía | Al jugar cartas de 3 campeones distintos en un turno, el último gana 6 de bloqueo. | — |
| Reloj roto | Empiezas cada combate con 1 de energía extra en el primer turno. | — |
| Cuenco de plata | Al empezar tu turno, si algún campeón está al límite (75 de estrés o más), todos pierden 5 de estrés. | 60 Esquirlas |
| Destello hextech | Al empezar el combate, roba 1 carta extra. | — |
| Fajín de mercurio | Una vez por combate, cuando un campeón llega a «al límite» (75 de estrés), pierde 15. | — |
| Segador de esencia | Al hacer un crítico, +1 de energía (una vez por turno). | 60 Esquirlas |
| Conquistador | Al jugar tu segundo ataque del turno, el lanzador gana 1 Carga. | — |
| Electrocutar | Al jugar tu segundo ataque del turno, inflige 6 de daño verdadero al enemigo con menos vida. | — |
| Cosecha oscura | Al consumir Marcas o Cargas, el lanzador recupera 3 de vida. | — |
| Inquebrantable | Cuando un campeón llega a «agobiado» (50 de estrés), gana 6 de bloqueo. | — |
| Presencia de espíritu | Al hacer un crítico, el que lo hace pierde 3 de estrés. | — |
| Celo | Al jugar tu primer ataque del turno, aplica 1 Marca al enemigo con menos vida. | — |

### Legendaria (3) — 230 oro

| Reliquia | Efecto | Desbloqueo |
|---|---|---|
| Fragmento del Vacío | Al consumir Marcas o Cargas, inflige 3 de daño verdadero por cada una al enemigo más débil, a cambio de +4 de estrés al campeón. | 90 Esquirlas |
| Égida de fuego solar | Al empezar cada turno, aplica 1 Quemadura a todos los enemigos. | 90 Esquirlas |
| Perspicacia cósmica | A partir del turno 3, robas 1 carta extra cada turno. | — |

### De jefe (7) — no se venden

| Reliquia | Efecto | Desbloqueo |
|---|---|---|
| Mano del Barón | +1 de energía cada turno. Coste: al empezar cada turno, todos ganan 2 de estrés. | — |
| Aliento del Anciano | Al empezar cada turno, inflige 4 de daño verdadero a todos los enemigos. Coste: al empezar cada turno, todos ganan 3 de estrés. | — |
| Corona de la Niebla | +1 de energía cada turno. Coste: al entrar en un nodo, la Niebla sube 3 más. | — |
| Espada del Rey Arruinado | Al hacer un crítico, inflige 10 de daño verdadero a todos los enemigos (una vez por turno). | — |
| Pacto de las Sombras | Roba 1 carta extra cada turno. Coste: al entrar en un nodo, la Niebla sube 2 más. | — |
| Ojo de Atakhan | Al empezar cada turno, aplica 1 Vulnerable a todos los enemigos. Coste: al empezar cada turno, todos ganan 2 de estrés. | — |
| Ojo del Heraldo | Al empezar el combate, inflige 15 de daño verdadero a todos los enemigos. Coste: al entrar en un nodo, la Niebla sube 2 más. | — |

## Objetos de equipo (60)

Cualquier objeto va en cualquiera de los 6 huecos. Los iniciales se eligen en el menú para empezar la expedición con ellos. Las desventajas se muestran en rojo en el juego.

### Iniciales (4)

| Objeto | Estadísticas | Pasiva | Desventaja |
|---|---|---|---|
| Hoja de Doran (desbloqueo: 30 Esquirlas) | +5 AD | — | — |
| Anillo de Doran (desbloqueo: 30 Esquirlas) | +8 AP | — | — |
| Escudo de Doran (desbloqueo: 30 Esquirlas) | +2 Vida máx., +6 Armadura | — | — |
| Atlas mundial (desbloqueo: 30 Esquirlas) | +2 Vida máx., +3 Armadura, +5 Res. mágica | — | — |

### Común (13)

| Objeto | Estadísticas | Pasiva | Desventaja |
|---|---|---|---|
| Espada larga | +6 AD | — | — |
| Tomo amplificador | +10 AP | — | — |
| Armadura de tela | +8 Armadura | — | — |
| Manto antimagia | +8 Res. mágica | — | — |
| Cristal de rubí | +20 Vida máx. | — | — |
| Capa de agilidad | +10% Prob. crítico | — | — |
| Medallón de los Solari de Hierro | +25 Vida máx., +12 Res. mágica | — | — |
| Cota de mallas | +10 Armadura | — | — |
| Manto negatrón | +10 Res. mágica | — | — |
| Cinturón de gigante | +35 Vida máx. | — | — |
| Pico | +8 AD | — | — |
| Espada BF | +11 AD | — | — |
| Gema ígnea | +25 Vida máx., +3 Armadura | — | — |

### Raro (26)

| Objeto | Estadísticas | Pasiva | Desventaja |
|---|---|---|---|
| Hidra titánica | +30 Vida máx., +12 AD | Al jugar un ataque, inflige 3 de daño verdadero a todos los enemigos (una vez por turno). | — |
| Redención | +15 Vida máx., +22 AP | Al empezar el combate, todos los aliados recuperan 6 de vida. | — |
| Hoja de furia de Guinsoo | +18 AD, +8 Penetración | Cada ataque de su portador le da 1 Carga. | — |
| Cuchilla negra | +20 Vida máx., +14 AD, +8 Penetración | Sus críticos aplican 1 Vulnerable al objetivo. | — |
| Bastón del Vacío | +18 AP, +10 Penetración | Al consumir Marcas o Cargas, +1 de energía (una vez por turno). | — |
| Reloj de arena de Zhonya | +20 AP, +15 Armadura | Una vez por combate, si recibe un golpe con menos de la mitad de vida, gana 20 de bloqueo. | — |
| Semblante espiritual | +25 Vida máx., +15 Res. mágica | Al empezar cada turno, recupera 3 de vida. | — |
| Presagio de Randuin | +20 Vida máx., +20 Armadura | Al recibir un golpe crítico, gana 10 de bloqueo. | — |
| Malla de espinas | +15 Vida máx., +25 Armadura | Al recibir un golpe, inflige 4 de daño verdadero al atacante. | — |
| Velo del hada de la muerte | +10 Vida máx., +25 Res. mágica | Empieza cada combate con 12 de bloqueo. | — |
| Sanguinaria | +18 AD, +10% Prob. crítico | Al hacer crítico, recupera 5 de vida. | — |
| Bebedor de hex | +10 AD, +8 Res. mágica | Empieza cada combate con 8 de bloqueo. | — |
| Danzante espectral | +10 AD, +15% Prob. crítico | Al hacer crítico, gana 3 de bloqueo. | — |
| Cimitarra mercurial | +10 Vida máx., +12 AD | Al empezar cada turno, pierde 3 de estrés. | — |
| Fajín de mercurio | +10 Vida máx., +14 Res. mágica | Al empezar el combate, pierde 10 de estrés. | — |
| Corazón helado | +10 Vida máx., +22 Armadura | La primera vez que recibe un golpe en un combate, aturde al atacante. | — |
| Voto del caballero | +25 Vida máx., +12 Armadura | Al recibir un golpe, los demás aliados ganan 3 de bloqueo (una vez por turno). | — |
| Placa de gárgola | +18 Armadura, +12 Res. mágica | Una vez por combate, si recibe un golpe con menos de la mitad de vida, recupera 10 de vida. | — |
| Égida del sol | +30 Vida máx., +10 Armadura | Al empezar cada turno, inflige 2 de daño verdadero a todos los enemigos. | — |
| Cetro de cristal de Rylai | +20 Vida máx., +14 AP | Su primera carta de cada turno aplica 1 Vulnerable al enemigo con menos vida. | — |
| Cuchilla electrizante de Statikk | +10 AD, +10% Prob. crítico | Al jugar un ataque, inflige 4 de daño verdadero al enemigo con menos vida (una vez por turno). | — |
| Incensario ardiente | +10 Vida máx., +14 AP | Al jugar una carta de apoyo, todos los aliados ganan 4 de bloqueo (una vez por turno). | — |
| Diente de Nashor | +16 AP | Su primera carta de cada turno aplica 1 Quemadura al enemigo con menos vida. | — |
| Morellonomicón | +18 AP | Al consumir Marcas o Cargas, recupera 3 de vida. | — |
| Bastión de Sterak | +25 Vida máx., +12 AD | Una vez por combate, si recibe un golpe con menos de la mitad de vida, gana 2 Cargas. | — |
| Último suspiro | +10 AD, +12 Penetración | Al empezar el combate, aplica 1 Marca a todos los enemigos. | — |

### Legendario (17)

| Objeto | Estadísticas | Pasiva | Desventaja |
|---|---|---|---|
| Filo infinito | +25 AD, +20% Prob. crítico, +50% Daño crítico, −10 Armadura | Al hacer crítico, gana 1 Carga. | −10 de armadura (ya descontada). |
| Sombrero mortal de Rabadon | +45 AP | — | Cada carta de su portador le da +2 de estrés. |
| Armadura de Warmog | +60 Vida máx., +8 Armadura | Al ganar un combate, su portador recupera 12 de vida. | — |
| Ángel de la guarda | +20 Vida máx., +15 AD, +15 Armadura | Una vez por expedición, al caer, se levanta con el 30 % de su vida. | — |
| Tormento de Liandry | +20 Vida máx., +30 AP | Cada carta de su portador aplica 1 Quemadura al enemigo con menos vida. | — |
| Recuerdos de Lord Dominik | +20 AD, +10% Prob. crítico, +15 Penetración | Sus críticos infligen 6 de daño verdadero extra al objetivo. | Cada crítico le da +3 de estrés. |
| Fuerza de la Trinidad | +25 Vida máx., +18 AD | Al empezar el combate, gana 2 Cargas y 10 de bloqueo. | — |
| Abrazo del serafín | +25 Vida máx., +25 AP | Al empezar cada turno, gana 6 de bloqueo. | — |
| Bastón del arcángel | +30 AP | Su primera carta de cada turno cura 3 de vida a todos los aliados. | — |
| Perdición de Lich | +28 AP | Al jugar un ataque, inflige 6 de daño verdadero al enemigo con menos vida (una vez por turno). | — |
| Muramana | +10 Vida máx., +20 AD | Cada ataque inflige 2 de daño verdadero al enemigo con menos vida. | Cada ataque le da +1 de estrés. |
| Matakrakens | +22 AD, +10% Prob. crítico | Al jugar el tercer ataque del turno, inflige 10 de daño verdadero al enemigo con menos vida. | — |
| Arco escudo inmortal | +20 Vida máx., +20 AD, +10% Prob. crítico | Una vez por combate, si recibe un golpe con menos de la mitad de vida, gana 20 de bloqueo y recupera 8. | — |
| Fuerza de la galerna | +22 AD, +15% Prob. crítico | Al hacer crítico, roba 1 carta (una vez por turno). | — |
| Corazón de acero | +50 Vida máx., +6 Armadura | Al empezar cada turno, todos los aliados ganan 3 de bloqueo. | — |
| Danza de la muerte | +22 AD, +15 Armadura | Al recibir un golpe, recupera 3 de vida. | — |
| Lanza de Shojin | +20 Vida máx., +18 AD | Al jugar su primer ataque del combate, +1 de energía. | — |
