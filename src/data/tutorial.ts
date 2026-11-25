import type { Screen } from '../state/gameStore';

export interface TutorialStep {
  /** Pantalla en la que aparece. */
  screen: Screen;
  title: string;
  text: string;
}

/**
 * Tutorial de la primera expedición: un consejo por momento clave (posiciones, Presagio, mapa y Niebla, combate, intercambio, estrés,
 * botín y descanso). Cada paso aparece al llegar a su pantalla y se puede saltar entero. Enlaza con el glosario.
 */
export const TUTORIAL: TutorialStep[] = [
  { screen: 'prep', title: 'Orden de combate', text: 'La posición 1 es el frente: recibe la mayoría de los golpes. Cada campeón tiene su punto fuerte (sus cartas ganan un bonus ahí). Reordena gratis antes de salir.' },
  { screen: 'prep', title: 'Presagio de los caídos', text: 'Cada expedición tiene un Presagio fijo: un castigo por jugar cartas de un campeón derribado. Léelo antes de empezar.' },
  { screen: 'map', title: 'El mapa', text: 'Elige un nodo conectado: combates, élites, descansos, tiendas, eventos… Cada paso espesa la Niebla Negra, que endurece a los enemigos. Hay 3 actos de 15 pisos, cada uno con su jefe.' },
  { screen: 'battle', title: 'Energía y cartas', text: 'Tienes 3 de energía y una mano de 5 cartas compartida por los cuatro campeones (máximo 3 cartas de cada uno por turno). Elige una carta y luego su objetivo, o usa las teclas 1–5.' },
  { screen: 'battle', title: 'Intenciones', text: 'Sobre cada enemigo ves lo que hará al terminar tu turno, y a quién. Bloquea los golpes peligrosos o acaba antes con quien los da.' },
  { screen: 'battle', title: 'Intercambiar y estrés', text: 'Por 1 de energía puedes intercambiar a dos aliados contiguos una vez por turno. El estrés sube con los golpes y las caídas: al llegar a 100, crisis o virtud.' },
  { screen: 'reward', title: 'Botín', text: 'Elige una carta para el mazo (o salta: un mazo pequeño es más constante). Los objetos se equipan en Equipo, desde el mapa.' },
  { screen: 'rest', title: 'Descanso', text: 'Una acción por hoguera: curar, calmar el estrés, tratar una herida o mejorar una carta. Avivar la hoguera baja la Niebla aparte.' },
];
