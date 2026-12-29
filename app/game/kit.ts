import { heroIds, spellIds, standard, type Expedition } from "./campaign";

const slot="tearfall.armory.2";
type Equipment=Pick<Expedition,"hero"|"deck"|"level"|"autoAim">;
export function validKit(raw:unknown):raw is Equipment {
  if(!raw||typeof raw!=="object")return false;
  const kit=raw as Equipment;
  return heroIds.includes(kit.hero)&&["normal","relaxed","heroic"].includes(kit.level)&&
    Array.isArray(kit.deck)&&kit.deck.length===3&&new Set(kit.deck).size===3&&
    kit.deck.every(id=>spellIds.includes(id))&&[true,false,undefined].includes(kit.autoAim);
}
export function readKit():Expedition {
  try {
    const parsed:unknown=JSON.parse(localStorage.getItem(slot)??"{}");
    if(validKit(parsed)){
      const {hero,deck,level,autoAim}=parsed;
      return {...standard,hero,deck,level,autoAim};
    }
  } catch { /* Unsupported storage only affects the next session. */ }
  return standard;
}

export function saveKit({hero,deck,level,autoAim}: Expedition) {
  try { localStorage.setItem(slot,JSON.stringify({hero,deck,level,autoAim})); }
  catch { /* React retains the in-session selection. */ }
}
