// Fondos originales del repo (pintados por código en design/tools). Vite los empaqueta con hash.
import menuBg from '../../design/assets/menu-bg.jpg';
import mapPaper from '../../design/assets/map-shadow-isles.jpg';
import camp from '../../design/assets/scenes/camp.jpg';
import shop from '../../design/assets/scenes/shop.jpg';
import voidArt from '../../design/assets/regions/void.jpg';
import battle1 from '../../design/assets/battle/act1.jpg';
import battle2 from '../../design/assets/battle/act2.jpg';
import battle3 from '../../design/assets/battle/act3.jpg';

export const IMG = { menuBg, mapPaper, camp, shop, void: voidArt };

/** Fondo de combate de cada acto (jungla, río de los dragones, base enemiga en ruinas). */
export const BATTLE_BG = [battle1, battle2, battle3];
