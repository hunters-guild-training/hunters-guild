import {Quest} from "./quest.model";

export enum HunterClass {
  WARRIOR = 'Warrior',
  MAGE = 'Mage'
}

export enum HunterStatus {
  AVAILABLE = 'AVAILABLE',
  BUSY = 'BUSY',
  INJURED = 'INJURED'
}

export interface Hunter {
  id: number;
  name: string;
  hunterClass: HunterClass;
  rank: number;
  status: HunterStatus;
  strength?: number;
  mana?: number;
  experience?:number;
  quests: Quest[];
}
