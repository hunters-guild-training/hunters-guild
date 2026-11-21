export enum QuestDifficulty {
  EASY = 'EASY',
  MEDIUM = 'MEDIUM',
  HARD = 'HARD',
  LEGENDARY = 'LEGENDARY'
}

export enum HunterType {
    WARRIOR = 'Warrior',
    MAGE = 'Mage',
    MIXTE = 'Mixte'
}

export interface Quest {
  id?: number;
  title: string;
  description: string;
  dangerLevel: number;
  status: string;
  hunterType: HunterType;
  goldReward: number;
  experienceReward: number;
  hunterId?: number;
}
