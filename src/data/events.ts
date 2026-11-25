import type { Rarity } from '../engine/types';

export type EventEffect =
  | { type: 'gold'; amount: number }
  | { type: 'healAll'; fraction: number }
  /** Daño a todos los campeones en pie; los eventos nunca derriban (mínimo 1 de vida). */
  | { type: 'damageAll'; amount: number }
  | { type: 'stressAll'; amount: number }
  | { type: 'mist'; amount: number }
  | { type: 'addCard'; rarity?: Rarity }
  | { type: 'addPotion' }
  | { type: 'wound' }
  /** Una reliquia no repetida al azar (si ya se tienen todas, 60 de oro). */
  | { type: 'relic' }
  /** Vida máxima permanente para todos los campeones en pie (y esa misma cantidad de vida actual). */
  | { type: 'maxHpAll'; amount: number }
  /** Mejora `count` cartas del mazo al azar (de las que aún no están mejoradas). */
  | { type: 'upgradeRandom'; count: number }
  /** Un objeto al azar de esa rareza, al inventario. */
  | { type: 'gear'; rarity: 'common' | 'rare' | 'legendary' };

export interface EventChoice {
  label: string;
  /** Lo que se gana y lo que cuesta, tal y como se enseña antes de elegir (ganancia en verde, coste en rojo). */
  gain: string;
  cost: string;
  tone: 'ok' | 'warn' | '';
  effects: EventEffect[];
  requiresGold?: number;
  /** Pide confirmación: no se puede deshacer. */
  irreversible?: boolean;
  /** Texto narrativo tras elegir. */
  result: string;
}

export interface EventDef {
  id: string;
  title: string;
  /** Clave de la imagen de fondo/ilustración (ver `ui/images.ts`). */
  art: 'void' | 'camp' | 'menu';
  text: string[];
  choices: EventChoice[];
}

/** Eventos provisionales: formato del prototipo, `[Acción] ganancia · coste`. */
export const EVENTS: EventDef[] = [
  {
    id: 'void_altar', title: 'Santuario del Vacío', art: 'void',
    text: ['La niebla se abre sobre un altar de coral negro. En su centro late una esquirla que no refleja la luz: la absorbe.', 'Alguien del equipo se estremece. «Me susurra… pero no sé si quiero entenderlo».'],
    choices: [
      { label: 'Conservar la esquirla', gain: 'Una carta épica al azar', cost: '+15 de estrés a todos', tone: 'warn', effects: [{ type: 'addCard', rarity: 'epic' }, { type: 'stressAll', amount: 15 }], result: 'La esquirla se funde con vuestras armas. El susurro no se detiene.' },
      { label: 'Purificarla', gain: '−15 de estrés a todos', cost: '60 de oro', tone: 'ok', requiresGold: 60, effects: [{ type: 'gold', amount: -60 }, { type: 'stressAll', amount: -15 }], result: 'El coral se deshace en ceniza blanca. El aire se aligera.' },
      { label: 'Abandonarla', gain: 'Nada', cost: 'Pierdes la oportunidad', tone: '', irreversible: true, effects: [], result: 'Dais la espalda al altar. La niebla se cierra tras vosotros.' },
    ],
  },
  {
    id: 'ghost_ferryman', title: 'El barquero fantasma', art: 'menu',
    text: ['Un barquero translúcido espera junto a un canal de agua negra. Sostiene una linterna que no da calor.', '«Cruzad conmigo y descansad. O sentaos y escuchad lo que vi al fondo».'],
    choices: [
      { label: 'Pagar el pasaje', gain: 'Cura el 25% a todos', cost: '30 de oro', tone: 'ok', requiresGold: 30, effects: [{ type: 'gold', amount: -30 }, { type: 'healAll', fraction: 0.25 }], result: 'El barco avanza sin ruido. Al otro lado, las heridas duelen menos.' },
      { label: 'Escuchar su historia', gain: 'Una carta rara al azar', cost: '+12 de niebla', tone: 'warn', effects: [{ type: 'addCard', rarity: 'rare' }, { type: 'mist', amount: 12 }], result: 'Lo que cuenta os enseña algo… y la niebla se espesa a vuestro alrededor.' },
      { label: 'Ignorarlo', gain: 'Nada', cost: 'Nada', tone: '', effects: [], result: 'El barquero os ve marchar sin decir palabra.' },
    ],
  },
  {
    id: 'fallen_altar', title: 'Altar de los Caídos', art: 'void',
    text: ['Un círculo de lápidas rodea un altar manchado. Alguien ha dejado monedas de oro oxidado en la piedra.', 'Cada lápida lleva el nombre de un campeón que no volvió.'],
    choices: [
      { label: 'Ofrenda de sangre', gain: '60 de oro', cost: '−8 de vida a todos', tone: 'warn', effects: [{ type: 'damageAll', amount: 8 }, { type: 'gold', amount: 60 }], result: 'La piedra bebe. Las monedas brillan un instante y pasan a vuestras manos.' },
      { label: 'Rezar por los caídos', gain: '−12 de estrés a todos', cost: '+8 de niebla', tone: 'warn', effects: [{ type: 'stressAll', amount: -12 }, { type: 'mist', amount: 8 }], result: 'El silencio pesa menos. Algo, a lo lejos, ha tomado nota.' },
      { label: 'Marcharse', gain: 'Nada', cost: 'Nada', tone: '', effects: [], result: 'No es vuestro altar.' },
    ],
  },
  {
    id: 'chained_chest', title: 'Cofre encadenado', art: 'camp',
    text: ['Un cofre cubierto de cadenas cuelga de un árbol muerto. Las cadenas se mueven sin viento.', 'Del interior llega un tintineo de monedas… y algo más.'],
    choices: [
      { label: 'Romper las cadenas', gain: '90 de oro', cost: 'Una herida grave a un campeón', tone: 'warn', effects: [{ type: 'gold', amount: 90 }, { type: 'wound' }], result: 'Las cadenas se rompen con un grito. Alguien del equipo no volverá a ser el mismo.' },
      { label: 'Forzar la cerradura', gain: 'Una poción', cost: '−6 de vida a todos', tone: 'warn', effects: [{ type: 'addPotion' }, { type: 'damageAll', amount: 6 }], result: 'La cerradura cede con una descarga. Dentro hay un frasco intacto.' },
      { label: 'Dejarlo', gain: 'Nada', cost: 'Nada', tone: '', effects: [], result: 'Las cadenas se aquietan cuando os alejáis.' },
    ],
  },
  {
    id: 'abandoned_camp', title: 'Campamento abandonado', art: 'camp',
    text: ['Una hoguera aún tibia, tiendas rasgadas y ni rastro de sus dueños.', 'Todo está dispuesto como si fueran a volver enseguida.'],
    choices: [
      { label: 'Registrar las tiendas', gain: 'Una poción y 25 de oro', cost: '+10 de niebla', tone: 'warn', effects: [{ type: 'addPotion' }, { type: 'gold', amount: 25 }, { type: 'mist', amount: 10 }], result: 'Encontráis algo útil. Tenéis la sensación de que os miran.' },
      { label: 'Dormir junto a las brasas', gain: 'Cura el 20% y −10 de estrés a todos', cost: '+15 de niebla', tone: 'warn', effects: [{ type: 'healAll', fraction: 0.2 }, { type: 'stressAll', amount: -10 }, { type: 'mist', amount: 15 }], result: 'Dormís mejor de lo que deberíais. La niebla entra con el sueño.' },
      { label: 'Seguir camino', gain: 'Nada', cost: 'Nada', tone: '', effects: [], result: 'Dejáis el campamento tal y como estaba.' },
    ],
  },  {
    id: 'poro_den', title: 'Madriguera de poros', art: 'camp',
    text: ['Una docena de poros os rodea con los ojos muy abiertos. Uno lleva una galleta a medio comer.', 'Parecen esperar algo de vosotros.'],
    choices: [
      { label: 'Repartir provisiones', gain: '−15 de estrés a todos', cost: '25 de oro', tone: 'ok', requiresGold: 25, effects: [{ type: 'gold', amount: -25 }, { type: 'stressAll', amount: -15 }], result: 'Los poros chillan de alegría. Es difícil no sonreír.' },
      { label: 'Seguir al más gordo', gain: 'Una poción', cost: '+6 de niebla', tone: 'warn', effects: [{ type: 'addPotion' }, { type: 'mist', amount: 6 }], result: 'Os guía hasta un frasco olvidado entre las raíces.' },
      { label: 'Seguir camino', gain: 'Nada', cost: 'Nada', tone: '', effects: [], result: 'Los poros os ven marchar, decepcionados.' },
    ],
  },
  {
    id: 'hextech_cache', title: 'Alijo hextech', art: 'camp',
    text: ['Una caja de Piltóver, sellada con un cristal hextech que zumba. Alguien la perdió en plena huida.', 'El cristal parece inestable.'],
    choices: [
      { label: 'Forzar el sello', gain: 'Un objeto raro', cost: '−8 de vida a todos', tone: 'warn', effects: [{ type: 'gear', rarity: 'rare' }, { type: 'damageAll', amount: 8 }], result: 'La descarga os sacude, pero dentro hay algo valioso.' },
      { label: 'Vender el cristal', gain: '70 de oro', cost: 'Nada', tone: 'ok', effects: [{ type: 'gold', amount: 70 }], result: 'Un mercader de paso paga sin preguntar.' },
      { label: 'Dejarla', gain: 'Nada', cost: 'Nada', tone: '', effects: [], result: 'El zumbido se pierde a vuestras espaldas.' },
    ],
  },
  {
    id: 'blue_buff', title: 'El centinela dormido', art: 'void',
    text: ['Un centinela azul duerme junto a un manantial. Su runa brilla con un azul profundo.', 'Si lo despertáis, no lo hará de buen humor.'],
    choices: [
      { label: 'Tomar la runa con cuidado', gain: 'Mejora 2 cartas al azar', cost: '+20 de estrés a todos', tone: 'warn', effects: [{ type: 'upgradeRandom', count: 2 }, { type: 'stressAll', amount: 20 }], result: 'La runa os aclara la mente… y os deja temblando.' },
      { label: 'Beber del manantial', gain: 'Cura el 15% a todos', cost: 'Nada', tone: 'ok', effects: [{ type: 'healAll', fraction: 0.15 }], result: 'El agua está helada y sabe a magia.' },
      { label: 'Dejarlo dormir', gain: 'Nada', cost: 'Nada', tone: '', effects: [], result: 'El centinela ronca. Mejor así.' },
    ],
  },
  {
    id: 'noxian_deserter', title: 'Desertor noxiano', art: 'menu',
    text: ['Un soldado de Noxus, sin estandarte, os corta el paso. Tiene una herida fea y una bolsa pesada.', '«Llevadme fuera de la Niebla y os pagaré bien».'],
    choices: [
      { label: 'Escoltarlo', gain: '80 de oro', cost: '+12 de niebla', tone: 'warn', effects: [{ type: 'gold', amount: 80 }, { type: 'mist', amount: 12 }], result: 'Cumple su palabra. El rodeo os ha metido más en la Niebla.' },
      { label: 'Curar su herida', gain: 'Una carta rara al azar', cost: '30 de oro', tone: 'ok', requiresGold: 30, effects: [{ type: 'gold', amount: -30 }, { type: 'addCard', rarity: 'rare' }], result: 'Agradecido, os enseña un truco de las academias de guerra.' },
      { label: 'Ignorarlo', gain: 'Nada', cost: 'Nada', tone: '', effects: [], result: 'Se queda atrás, maldiciendo en voz baja.' },
    ],
  },
  {
    id: 'harrowing_bell', title: 'La campana de la Sombra', art: 'void',
    text: ['Una campana de bronce cuelga sobre un pozo sin fondo. Sobre ella, alguien grabó: «No la toquéis durante la Sombra».', 'La cuerda está al alcance de la mano.'],
    choices: [
      { label: 'Tocar la campana', gain: 'Una reliquia al azar', cost: '+18 de niebla y +10 de estrés a todos', tone: 'warn', irreversible: true, effects: [{ type: 'relic' }, { type: 'mist', amount: 18 }, { type: 'stressAll', amount: 10 }], result: 'El tañido se oye en toda la isla. Algo ha despertado.' },
      { label: 'Cortar la cuerda', gain: '−10 de niebla', cost: '−5 de vida a todos', tone: 'warn', effects: [{ type: 'mist', amount: -10 }, { type: 'damageAll', amount: 5 }], result: 'La campana cae al pozo sin hacer ruido. La niebla retrocede un poco.' },
      { label: 'Alejarse', gain: 'Nada', cost: 'Nada', tone: '', effects: [], result: 'Nadie lo sabrá nunca.' },
    ],
  },
  {
    id: 'yordle_portal', title: 'Portal yordle', art: 'camp',
    text: ['Un aro de luz aparece entre dos setas. Una vocecita grita desde dentro: «¡Rápido, que se cierra!».', 'Huele a pastel y a pólvora.'],
    choices: [
      { label: 'Asomarse', gain: 'Una carta al azar y 20 de oro', cost: '+8 de estrés a todos', tone: 'warn', effects: [{ type: 'addCard' }, { type: 'gold', amount: 20 }, { type: 'stressAll', amount: 8 }], result: 'Os lanzan cosas desde el otro lado. Algunas son útiles.' },
      { label: 'Cambiar pociones', gain: 'Una poción', cost: '15 de oro', tone: 'ok', requiresGold: 15, effects: [{ type: 'gold', amount: -15 }, { type: 'addPotion' }], result: 'Un yordle con gafas os vende un frasco sospechosamente brillante.' },
      { label: 'Esperar a que se cierre', gain: 'Nada', cost: 'Nada', tone: '', effects: [], result: 'El portal se cierra con un «¡pop!».' },
    ],
  },
  {
    id: 'ruined_armory', title: 'Armería arruinada', art: 'menu',
    text: ['Bajo la niebla asoman los restos de una armería de Camavor. Las armaduras siguen de pie, vacías.', 'Una de ellas tiene las manos alrededor de una espada intacta.'],
    choices: [
      { label: 'Arrancar la espada', gain: 'Un objeto legendario', cost: 'Una herida grave a un campeón', tone: 'warn', irreversible: true, effects: [{ type: 'gear', rarity: 'legendary' }, { type: 'wound' }], result: 'La armadura se cierra sobre un brazo antes de ceder. El precio se paga en carne.' },
      { label: 'Rebuscar entre los restos', gain: 'Un objeto común y 20 de oro', cost: '+8 de niebla', tone: 'warn', effects: [{ type: 'gear', rarity: 'common' }, { type: 'gold', amount: 20 }, { type: 'mist', amount: 8 }], result: 'Algo aprovechable entre tanto óxido.' },
      { label: 'No tocar nada', gain: 'Nada', cost: 'Nada', tone: '', effects: [], result: 'Las armaduras os siguen con la mirada vacía.' },
    ],
  },
  {
    id: 'spirit_blossom', title: 'Florecer espiritual', art: 'void',
    text: ['Pétalos rosados caen sobre un claro donde la Niebla no entra. Faroles flotan sobre un estanque.', 'Los espíritus de este lugar parecen en paz.'],
    choices: [
      { label: 'Meditar junto al estanque', gain: '−20 de estrés a todos', cost: '+6 de niebla', tone: 'warn', effects: [{ type: 'stressAll', amount: -20 }, { type: 'mist', amount: 6 }], result: 'Por un momento, nada duele.' },
      { label: 'Ofrecer un farol', gain: '+3 de vida máxima permanente a todos', cost: '40 de oro', tone: 'ok', requiresGold: 40, effects: [{ type: 'gold', amount: -40 }, { type: 'maxHpAll', amount: 3 }], result: 'El farol se eleva y los espíritus os bendicen.' },
      { label: 'Seguir camino', gain: 'Nada', cost: 'Nada', tone: '', effects: [], result: 'Los pétalos siguen cayendo cuando os vais.' },
    ],
  },
  {
    id: 'scuttle_crab', title: 'El cangrejo del río', art: 'camp',
    text: ['Un cangrejo del río corretea en círculos, perdido. Su caparazón brilla con un aura de rapidez.', 'Si lo seguís, quizá os lleve a algún sitio.'],
    choices: [
      { label: 'Seguirlo', gain: '−12 de niebla', cost: 'Nada', tone: 'ok', effects: [{ type: 'mist', amount: -12 }], result: 'Os saca por un atajo hacia un aire más limpio.' },
      { label: 'Cazarlo', gain: '45 de oro', cost: '+10 de estrés a todos', tone: 'warn', effects: [{ type: 'gold', amount: 45 }, { type: 'stressAll', amount: 10 }], result: 'Es más rápido de lo que parece. Al final lo conseguís, agotados.' },
      { label: 'Dejarlo', gain: 'Nada', cost: 'Nada', tone: '', effects: [], result: 'El cangrejo se pierde en el río.' },
    ],
  },
  {
    id: 'mist_wraith', title: 'Espectro de la Niebla', art: 'void',
    text: ['Una figura de niebla con la cara de alguien que conocéis os llama por vuestro nombre.', 'No pide nada. Solo quiere que os quedéis.'],
    choices: [
      { label: 'Escucharlo', gain: 'Una carta épica al azar', cost: '+25 de estrés a todos', tone: 'warn', effects: [{ type: 'addCard', rarity: 'epic' }, { type: 'stressAll', amount: 25 }], result: 'Os cuenta cómo murió. Lo que aprendéis no se olvida.' },
      { label: 'Desafiarlo', gain: '50 de oro', cost: '−10 de vida a todos', tone: 'warn', effects: [{ type: 'gold', amount: 50 }, { type: 'damageAll', amount: 10 }], result: 'Se deshace entre golpes y deja caer un puñado de monedas viejas.' },
      { label: 'Huir', gain: 'Nada', cost: 'Nada', tone: '', effects: [], result: 'Su voz os persigue un buen rato.' },
    ],
  },
  {
    id: 'blacksmith', title: 'Herrero errante', art: 'camp',
    text: ['Un herrero de Freljord ha montado su yunque bajo un árbol muerto. Golpea el metal sin mirar.', '«Afilo lo que traigáis. Si pagáis».'],
    choices: [
      { label: 'Afilar el mazo', gain: 'Mejora 2 cartas al azar', cost: '45 de oro', tone: 'ok', requiresGold: 45, effects: [{ type: 'gold', amount: -45 }, { type: 'upgradeRandom', count: 2 }], result: 'Cada golpe del martillo suena como un juramento.' },
      { label: 'Pedirle un trabajo rápido', gain: 'Mejora 1 carta al azar', cost: '+10 de estrés a todos', tone: 'warn', effects: [{ type: 'upgradeRandom', count: 1 }, { type: 'stressAll', amount: 10 }], result: 'Lo hace a regañadientes, sin dejar de gruñir.' },
      { label: 'Marcharse', gain: 'Nada', cost: 'Nada', tone: '', effects: [], result: 'El martillo sigue sonando detrás de vosotros.' },
    ],
  },
  {
    id: 'void_rift', title: 'Grieta del Vacío', art: 'void',
    text: ['El suelo se abre en una grieta violeta. Del otro lado llegan chasquidos y algo que parece hambre.', 'Al borde, una esquirla de cristal brilla.'],
    choices: [
      { label: 'Coger la esquirla', gain: 'Una reliquia al azar', cost: 'Una herida grave a un campeón', tone: 'warn', irreversible: true, effects: [{ type: 'relic' }, { type: 'wound' }], result: 'Algo muerde desde la grieta antes de que se cierre.' },
      { label: 'Sellar la grieta', gain: '−15 de niebla', cost: '+15 de estrés a todos', tone: 'warn', effects: [{ type: 'mist', amount: -15 }, { type: 'stressAll', amount: 15 }], result: 'Cuesta, pero la grieta se cierra.' },
      { label: 'Rodearla', gain: 'Nada', cost: 'Nada', tone: '', effects: [], result: 'Los chasquidos se apagan a lo lejos.' },
    ],
  },
  {
    id: 'smugglers', title: 'Contrabandistas de Aguasturbias', art: 'menu',
    text: ['Una barca de contrabandistas ha encallado en la orilla. Su capitán os mira con una sonrisa de dientes de oro.', '«Tengo de todo. Y de todo cobro».'],
    choices: [
      { label: 'Comprar su mejor pieza', gain: 'Un objeto raro', cost: '75 de oro', tone: 'ok', requiresGold: 75, effects: [{ type: 'gold', amount: -75 }, { type: 'gear', rarity: 'rare' }], result: 'Es robado, seguro. Pero funciona.' },
      { label: 'Venderle información', gain: '40 de oro', cost: '+10 de niebla', tone: 'warn', effects: [{ type: 'gold', amount: 40 }, { type: 'mist', amount: 10 }], result: 'Le contáis por dónde habéis venido. Él os mira con demasiado interés.' },
      { label: 'No tratar con piratas', gain: 'Nada', cost: 'Nada', tone: '', effects: [], result: 'El capitán se encoge de hombros.' },
    ],
  },
  {
    id: 'targon_star', title: 'Estrella caída', art: 'void',
    text: ['Un fragmento de estrella humea en un cráter. Su luz hace retroceder la Niebla varios pasos.', 'Está demasiado caliente para tocarlo con las manos.'],
    choices: [
      { label: 'Llevarse el fragmento', gain: 'Cura el 30% a todos', cost: '−10 de oro', tone: 'ok', effects: [{ type: 'healAll', fraction: 0.3 }, { type: 'gold', amount: -10 }], result: 'Lo envolvéis en tela vieja. Su calor reconforta.' },
      { label: 'Estudiar su luz', gain: 'Una carta rara y −8 de niebla', cost: '+12 de estrés a todos', tone: 'warn', effects: [{ type: 'addCard', rarity: 'rare' }, { type: 'mist', amount: -8 }, { type: 'stressAll', amount: 12 }], result: 'La luz enseña cosas que la mente no quiere guardar.' },
      { label: 'Dejarlo enfriar', gain: 'Nada', cost: 'Nada', tone: '', effects: [], result: 'Cuando os vais, todavía brilla.' },
    ],
  },
  {
    id: 'wounded_scout', title: 'Explorador herido', art: 'camp',
    text: ['Un explorador de Demacia yace contra un árbol, con una flecha en el hombro. Sujeta un mapa manchado de sangre.', '«Las rutas… están marcadas. Ayudadme».'],
    choices: [
      { label: 'Atenderlo', gain: 'Una poción y −8 de niebla', cost: '−5 de vida a todos', tone: 'warn', effects: [{ type: 'addPotion' }, { type: 'mist', amount: -8 }, { type: 'damageAll', amount: 5 }], result: 'Os da su poción de repuesto y os enseña un paso seguro.' },
      { label: 'Quedarse el mapa', gain: '35 de oro', cost: '+12 de estrés a todos', tone: 'warn', effects: [{ type: 'gold', amount: 35 }, { type: 'stressAll', amount: 12 }], result: 'Lo dejáis atrás. Nadie habla durante un buen rato.' },
      { label: 'Seguir camino', gain: 'Nada', cost: 'Nada', tone: '', effects: [], result: 'Su voz se apaga entre la niebla.' },
    ],
  },
];

/** Santuarios: más poder y más coste que un evento. Usan la misma pantalla y el mismo formato de opciones. */
export const SHRINES: EventDef[] = [
  {
    id: 'shrine_light', title: 'Santuario de la Luz Rota', art: 'void',
    text: ['Un pedestal de cristal agrietado guarda un resplandor dorado. La niebla se aparta de él como de una llama.', 'Una voz sin boca ofrece un trato: poder a cambio de algo.'],
    choices: [
      { label: 'Rezar ante la luz', gain: 'Una reliquia al azar', cost: '+20 de estrés a todos', tone: 'warn', effects: [{ type: 'relic' }, { type: 'stressAll', amount: 20 }], result: 'La luz se posa en vuestras manos. Os cuesta respirar.' },
      { label: 'Dejar una ofrenda', gain: '+4 de vida máxima permanente a todos', cost: '50 de oro', tone: 'ok', requiresGold: 50, effects: [{ type: 'gold', amount: -50 }, { type: 'maxHpAll', amount: 4 }], result: 'El oro se deshace en polvo brillante. Os sentís más firmes.' },
      { label: 'Marcharse', gain: 'Nada', cost: 'Nada', tone: '', effects: [], result: 'El resplandor se apaga a vuestras espaldas.' },
    ],
  },
  {
    id: 'shrine_hunter', title: 'Santuario del Cazador', art: 'camp',
    text: ['Entre raíces negras, una fuente mana agua clara. Sobre una roca descansa un colmillo enorme, todavía caliente.', 'Algo os observa desde la espesura, paciente.'],
    choices: [
      { label: 'Beber de la fuente', gain: 'Cura completa a todos', cost: '+25 de niebla', tone: 'warn', effects: [{ type: 'healAll', fraction: 1 }, { type: 'mist', amount: 25 }], result: 'El agua sabe a hierro y a invierno. Las heridas se cierran; la niebla se espesa.' },
      { label: 'Tomar el colmillo', gain: 'Una carta rara al azar', cost: 'Una herida grave a un campeón', tone: 'warn', effects: [{ type: 'addCard', rarity: 'rare' }, { type: 'wound' }], result: 'El colmillo os enseña un golpe nuevo. Alguien pagará su precio.' },
      { label: 'Marcharse', gain: 'Nada', cost: 'Nada', tone: '', effects: [], result: 'La presencia de la espesura os deja ir.' },
    ],
  },
  {
    id: 'shrine_silence', title: 'Santuario del Silencio', art: 'void',
    text: ['Un círculo de piedras sin sonido. Dentro, ni el viento ni vuestros pasos suenan.', 'Es el sitio más tranquilo de las Islas… y eso, aquí, da miedo.'],
    choices: [
      { label: 'Guardar silencio', gain: '−30 de estrés a todos', cost: '−6 de vida a todos', tone: 'warn', effects: [{ type: 'stressAll', amount: -30 }, { type: 'damageAll', amount: 6 }], result: 'Dejáis de oír vuestros pensamientos. Algo os ha cobrado el silencio.' },
      { label: 'Romper el silencio gritando', gain: '+4 de vida máxima permanente a todos', cost: '+30 de estrés a todos', tone: 'warn', effects: [{ type: 'maxHpAll', amount: 4 }, { type: 'stressAll', amount: 30 }], result: 'El grito os devuelve algo que no sabíais que habíais perdido.' },
      { label: 'Marcharse', gain: 'Nada', cost: 'Nada', tone: '', effects: [], result: 'Salís del círculo. El mundo vuelve a hacer ruido.' },
    ],
  },  {
    id: 'shrine_ascension', title: 'Santuario de la Ascensión', art: 'void',
    text: ['Un disco solar de Shurima flota sobre arena dorada en mitad de la Niebla.', 'Promete gloria a quien soporte su calor.'],
    choices: [
      { label: 'Ponerse bajo el disco', gain: 'Mejora 3 cartas al azar', cost: '−10 de vida a todos', tone: 'warn', effects: [{ type: 'upgradeRandom', count: 3 }, { type: 'damageAll', amount: 10 }], result: 'El sol quema, pero lo que queda es más fuerte.' },
      { label: 'Ofrecer oro al sol', gain: 'Un objeto legendario', cost: '90 de oro', tone: 'ok', requiresGold: 90, effects: [{ type: 'gold', amount: -90 }, { type: 'gear', rarity: 'legendary' }], result: 'La arena devuelve algo forjado hace milenios.' },
      { label: 'Marcharse', gain: 'Nada', cost: 'Nada', tone: '', effects: [], result: 'El disco se apaga cuando le dais la espalda.' },
    ],
  },
  {
    id: 'shrine_frost', title: 'Santuario de hielo verdadero', art: 'camp',
    text: ['Un pilar de hielo que no se derrite, con runas de la Vigía de Hielo.', 'Tocarlo congela el miedo… y algo más.'],
    choices: [
      { label: 'Tocar el pilar', gain: '−35 de estrés a todos', cost: '+20 de niebla', tone: 'warn', effects: [{ type: 'stressAll', amount: -35 }, { type: 'mist', amount: 20 }], result: 'El miedo se congela. La niebla aprovecha para entrar.' },
      { label: 'Tallar una runa', gain: 'Una reliquia al azar', cost: '+25 de estrés a todos', tone: 'warn', effects: [{ type: 'relic' }, { type: 'stressAll', amount: 25 }], result: 'La runa se os queda grabada en la piel.' },
      { label: 'Marcharse', gain: 'Nada', cost: 'Nada', tone: '', effects: [], result: 'El frío os sigue unos pasos.' },
    ],
  },
  {
    id: 'shrine_blood', title: 'Altar de sangre', art: 'void',
    text: ['Un altar noxiano todavía húmedo. «La fuerza se paga con sangre», dice la inscripción.', 'Las cuchillas del altar brillan, limpias.'],
    choices: [
      { label: 'Pagar con sangre', gain: '+6 de vida máxima permanente a todos', cost: 'Una herida grave a un campeón', tone: 'warn', irreversible: true, effects: [{ type: 'maxHpAll', amount: 6 }, { type: 'wound' }], result: 'El altar bebe. Todos os sentís más duros; alguien, mucho más débil.' },
      { label: 'Pagar con oro', gain: 'Una carta épica al azar', cost: '70 de oro', tone: 'ok', requiresGold: 70, effects: [{ type: 'gold', amount: -70 }, { type: 'addCard', rarity: 'epic' }], result: 'Noxus acepta el oro… esta vez.' },
      { label: 'Marcharse', gain: 'Nada', cost: 'Nada', tone: '', effects: [], result: 'Las cuchillas siguen esperando.' },
    ],
  },
  {
    id: 'shrine_ionia', title: 'Santuario del Equilibrio', art: 'camp',
    text: ['Un jardín de piedras jonio donde todo está en su sitio. Hasta la Niebla parece ordenada.', 'Un cuenco vacío espera en el centro.'],
    choices: [
      { label: 'Llenar el cuenco de agua', gain: 'Cura completa a todos', cost: '+15 de estrés a todos', tone: 'warn', effects: [{ type: 'healAll', fraction: 1 }, { type: 'stressAll', amount: 15 }], result: 'El agua se lleva las heridas y deja inquietud.' },
      { label: 'Vaciar la mente', gain: '−20 de estrés y −10 de niebla', cost: '−8 de vida a todos', tone: 'warn', effects: [{ type: 'stressAll', amount: -20 }, { type: 'mist', amount: -10 }, { type: 'damageAll', amount: 8 }], result: 'El equilibrio pide algo a cambio. Es justo.' },
      { label: 'Marcharse', gain: 'Nada', cost: 'Nada', tone: '', effects: [], result: 'El jardín sigue en orden sin vosotros.' },
    ],
  },
  {
    id: 'shrine_zaun', title: 'Laboratorio químtech', art: 'menu',
    text: ['Tanques burbujeantes de químtech verde iluminan un laboratorio abandonado en la Niebla.', 'Una jeringa llena descansa sobre la mesa. La etiqueta dice: «Experimental».'],
    choices: [
      { label: 'Inyectarse el químtech', gain: 'Una reliquia y +4 de vida máxima permanente a todos', cost: '+35 de estrés a todos', tone: 'warn', irreversible: true, effects: [{ type: 'relic' }, { type: 'maxHpAll', amount: 4 }, { type: 'stressAll', amount: 35 }], result: 'Funciona. Demasiado bien. Nadie quiere hablar de cómo se siente.' },
      { label: 'Saquear los tanques', gain: 'Dos pociones', cost: '−8 de vida a todos', tone: 'warn', effects: [{ type: 'addPotion' }, { type: 'addPotion' }, { type: 'damageAll', amount: 8 }], result: 'Los vapores queman, pero las pociones son buenas.' },
      { label: 'Marcharse', gain: 'Nada', cost: 'Nada', tone: '', effects: [], result: 'Las burbujas siguen subiendo en silencio.' },
    ],
  },
];
