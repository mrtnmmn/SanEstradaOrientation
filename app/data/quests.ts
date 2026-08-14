export type Team = 'A' | 'B' | 'C';

export type QuestType =
  | 'flappy'
  | 'quiz'
  | 'pattern'
  | 'text-answer'
  | 'tilt-maze'
  | 'cannon'
  | 'hive'
  | 'asteroid'
  | 'bounce-can'
  | 'tiles'
  | 'barrel'
  | 'tangram';

export interface BaseQuest {
  id: string;
  team: Team;
  title: string;
  locationName: string;
  instructions: string;
  type: QuestType;
  clueReward: string; // The secret unlocked after winning
}

export interface FlappyQuest extends BaseQuest {
  type: 'flappy';
  targetScore: number;
}

export interface QuizQuest extends BaseQuest {
  type: 'quiz';
  question: string;
  options: string[];
  correctIndex: number;
}

export interface TextQuest extends BaseQuest {
  type: 'text-answer';
  question: string;
  acceptedAnswers: string[];
}

export interface TiltQuest extends BaseQuest {
  type: 'tilt-maze';
}

export interface CannonQuest extends BaseQuest {
  type: 'cannon';
  targetScore: number;
}

export interface HiveQuest extends BaseQuest {
  type: 'hive';
  targetTime: number;
}

export interface AsteroidQuest extends BaseQuest {
  type: 'asteroid';
  targetScore: number;
}

export interface CanBounceQuest extends BaseQuest {
  type: 'bounce-can';
  targetTime: number;
}

export interface TilesQuest extends BaseQuest {
  type: 'tiles';
  targetScore: number;
}

export interface BarrelQuest extends BaseQuest {
  type: 'barrel';
  targetScore: number;
  maxShots: number;
}

export interface TangramQuest extends BaseQuest {
  type: 'tangram';
}

export type QuestConfig =
  | FlappyQuest
  | QuizQuest
  | TextQuest
  | TiltQuest
  | CannonQuest
  | HiveQuest
  | AsteroidQuest
  | CanBounceQuest
  | TilesQuest
  | BarrelQuest
  | TangramQuest;

// Central Registry of all QR Code Destinations split across Teams A, B, and C
export const QUEST_REGISTRY: Record<string, QuestConfig> = {
  // ==========================================
  // TEAM A STATIONS
  // ==========================================
  'a-library-station': {
    id: 'a-library-station',
    team: 'A',
    title: 'El gran Inicio',
    locationName: 'Inicio',
    type: 'flappy',
    instructions: 'Atraviesa cinco obstaculos para obtener la siguiente pista.',
    targetScore: 5,
    clueReward: 'Pista 1: TODO puerta cuartucho.',
  },
  'a-fountain-station': {
    id: 'a-fountain-station',
    team: 'A',
    title: 'Historic Trivia',
    locationName: 'Central Courtyard Fountain',
    type: 'quiz',
    instructions: 'Answer the historical question correctly to proceed.',
    question: 'In what year was the university founding stone placed?',
    options: ['1895', '1912', '1924', '1950'],
    correctIndex: 2,
    clueReward: 'CLUE #2-A: The next station lies near the oldest Oak tree.',
  },
  'a-admin-building': {
    id: 'a-admin-building',
    team: 'A',
    title: 'Cuartucho',
    locationName: 'Cuartucho',
    type: 'text-answer',
    instructions: 'TODO',
    question: 'TODO',
    acceptedAnswers: ['TODO', 'TODO'],
    clueReward: 'Pista: Entre rana y renacuajo me encontraras rio abajo. De camino al molino que no te lleve la corriente, pies firmes y mirada al frente. Si el medio ambiente quieres cuidar, a mi me tendras que reciclar. ',
  },
  'a-gyro-station': {
    id: 'a-gyro-station',
    team: 'A',
    title: 'Molino',
    locationName: 'Molino',
    type: 'tilt-maze',
    instructions: 'Inclina el telefono para guiar la bola por el laberinto.',
    clueReward: 'Pista: La dgt me ha colocado y con tus impuestos me has pagado. A mi vera veras un arbol y una casa, joder, por aqui hace anos que nadie pasa. Soy una senal de carretera nacional no veas que percal.',
  },
  'a-cannon-station': {
    id: 'a-cannon-station',
    team: 'A',
    title: 'Vas por buen camino!',
    locationName: 'Aux',
    type: 'cannon',
    instructions: 'Manten FIRE para cargar el disparo! Ajusta la direccion y destruye 3 dianas.',
    targetScore: 3,
    clueReward: 'Pista: TODO',
  },
  'a-hive-station': {
    id: 'a-hive-station',
    team: 'A',
    title: 'Ahorcado',
    locationName: 'Bosque',
    type: 'hive',
    instructions: 'Rota el escudo para defender la colmena durante 25 segundos!',
    targetTime: 25,
    clueReward: 'Pista: No soy correcaminos ni coyote pero en el cruce de caminos encontraras un peyote. Baja por las pistas y verás que buenas vistas esta noche si tienes suerte quizas a alguien consquistas.',
  },
  'a-asteroid-station': {
    id: 'a-asteroid-station',
    team: 'A',
    title: 'Cruce',
    locationName: 'Cruce',
    type: 'asteroid',
    instructions: 'Destruye 10 asteroides!',
    targetScore: 10,
    clueReward: 'Pista: Si fueras un indigente, vivirias debajo de un puente. Si tuvieses sed y no hubiese fuente correrias a uno de mis afluyentes. Los pies te mancharas de arena ten cuidado no te engatuse una sirena.',
  },
  'a-can-station': {
    id: 'a-can-station',
    team: 'A',
    title: 'Shrek',
    locationName: 'Shrek',
    type: 'bounce-can',
    instructions: 'Manten la lata en el aire durante 30 segundos!',
    targetTime: 30,
    clueReward: 'Pista: .',
  },
  'a-tiles-station': {
    id: 'a-tiles-station',
    team: 'A',
    title: 'Mesa',
    locationName: 'Mesa',
    type: 'tiles',
    instructions: 'Clica las teclas que caen!',
    targetScore: 100,
    clueReward: 'Pista: Si te gusta el olor a amapola, me encontraras, colgado de unha pola. Tendras que coger la primera salida siguiendo la carretera si quieres que tu busqueda sea certera. Este arbol tres o cuatro ramas tiene, y una de ellas me sostiene..',
  },
  'a-barrel-station': {
    id: 'a-barrel-station',
    team: 'A',
    title: 'Indigente',
    locationName: 'Puente',
    type: 'barrel',
    instructions: 'Clica en el barril para hacer canasta. Consigue 3 puntos en un maximo de 10 disparos!',
    targetScore: 3,
    maxShots: 10,
    clueReward: 'Pista: TODO  casa ',
  },
  'a-tangram-station': {
    id: 'a-tangram-station',
    team: 'A',
    title: 'Tangram Master',
    locationName: 'Architecture Lab',
    type: 'tangram',
    instructions: 'Tap pieces to rotate them and drag them into position to complete the shape silhouette!',
    clueReward: 'CLUE #11-A: The missing blueprints are behind the auditorium screen.',
  },

  // ==========================================
  // TEAM B STATIONS
  // ==========================================
  'b-library-station': {
    id: 'b-library-station',
    team: 'B',
    title: 'El gran Inicio',
    locationName: 'Inicio',
    type: 'flappy',
    instructions: 'Atraviesa cinco obstaculos para obtener la siguiente pista.',
    targetScore: 5,
    clueReward: 'Pista 1: TBD tendal',
  },
  'b-fountain-station': {
    id: 'b-fountain-station',
    team: 'B',
    title: 'Historic Trivia',
    locationName: 'Central Courtyard Fountain',
    type: 'quiz',
    instructions: 'Answer the historical question correctly to proceed.',
    question: 'In what year was the university founding stone placed?',
    options: ['1895', '1912', '1924', '1950'],
    correctIndex: 2,
    clueReward: 'CLUE #2-B: The next station lies near the Bell Tower.',
  },
  'b-admin-building': {
    id: 'b-admin-building',
    team: 'B',
    title: 'Security Clearance',
    locationName: 'Administration Hall',
    type: 'text-answer',
    instructions: 'Find the plaque near the entrance and enter the middle name of the first Dean.',
    question: 'What is the middle name on the entrance plaque?',
    acceptedAnswers: ['Alexander', 'alexander'],
    clueReward: 'CLUE #3-B: Look under the brass statue in the lobby.',
  },
  'b-gyro-station': {
    id: 'b-gyro-station',
    team: 'B',
    title: 'Molino',
    locationName: 'Molino',
    type: 'tilt-maze',
    instructions: 'Tilt your device to guide the energy sphere into the extraction portal!',
    clueReward: 'CLUE #4-B: The master key is hidden inside the particle lab.',
  },
  'b-cannon-station': {
    id: 'b-cannon-station',
    team: 'B',
    title: 'Artillery Range',
    locationName: 'Sports Field',
    type: 'cannon',
    instructions: 'Hold FIRE to charge your shot, tilt the barrel, and hit 3 targets!',
    targetScore: 3,
    clueReward: 'CLUE #5-B: The treasure box combination middle digit is 4.',
  },
  'b-hive-station': {
    id: 'b-hive-station',
    team: 'B',
    title: 'Bee Sanctuary',
    locationName: 'Botanical Gardens',
    type: 'hive',
    instructions: 'Rotate the shield to protect the central hive for 25 seconds!',
    targetTime: 25,
    clueReward: 'CLUE #6-B: Check the greenhouse entrance pillar.',
  },
  'b-asteroid-station': {
    id: 'b-asteroid-station',
    team: 'B',
    title: 'Deep Space Patrol',
    locationName: 'Observatory Hill',
    type: 'asteroid',
    instructions: 'Drag your starship to destroy 10 asteroids!',
    targetScore: 10,
    clueReward: 'CLUE #7-B: The password component is "ORION".',
  },
  'b-can-station': {
    id: 'b-can-station',
    team: 'B',
    title: 'Recycling Rampage',
    locationName: 'Student Union Plaza',
    type: 'bounce-can',
    instructions: 'Tap falling cans to shoot them upward and keep them airborne for 30 seconds!',
    targetTime: 30,
    clueReward: 'CLUE #8-B: Collect the silver gear token.',
  },
  'b-tiles-station': {
    id: 'b-tiles-station',
    team: 'B',
    title: 'Rhythm Reaction',
    locationName: 'Music Department',
    type: 'tiles',
    instructions: 'Tap 20 falling tiles in rhythm as they reach the target line at the bottom!',
    targetScore: 20,
    clueReward: 'CLUE #9-B: The secret code for the lock box is "TEMPO-99".',
  },
  'b-barrel-station': {
    id: 'b-barrel-station',
    team: 'B',
    title: 'Barrel Hoops',
    locationName: 'Sports Complex',
    type: 'barrel',
    instructions: 'Tap the barrel to kick it into the moving hoop. Score 3 baskets within 10 shots!',
    targetScore: 3,
    maxShots: 10,
    clueReward: 'CLUE #10-B: Check the scoreboard control box.',
  },
  'b-tangram-station': {
    id: 'b-tangram-station',
    team: 'B',
    title: 'Tangram Master',
    locationName: 'Architecture Lab',
    type: 'tangram',
    instructions: 'Tap pieces to rotate them and drag them into position to complete the shape silhouette!',
    clueReward: 'CLUE #11-B: The missing blueprint is under the draft table.',
  },

  // ==========================================
  // TEAM C STATIONS
  // ==========================================
  'c-library-station': {
    id: 'c-library-station',
    team: 'C',
    title: 'El gran Inicio',
    locationName: 'Inicio',
    type: 'flappy',
    instructions: 'Atraviesa cinco obstaculos para obtener la siguiente pista.',
    targetScore: 5,
    clueReward: 'Pista 1: TBD bajo escaleras',
  },
  'c-fountain-station': {
    id: 'c-fountain-station',
    team: 'C',
    title: 'Historic Trivia',
    locationName: 'Central Courtyard Fountain',
    type: 'quiz',
    instructions: 'Answer the historical question correctly to proceed.',
    question: 'In what year was the university founding stone placed?',
    options: ['1895', '1912', '1924', '1950'],
    correctIndex: 2,
    clueReward: 'CLUE #2-C: The next station lies near the Science Quad.',
  },
  'c-admin-building': {
    id: 'c-admin-building',
    team: 'C',
    title: 'Security Clearance',
    locationName: 'Administration Hall',
    type: 'text-answer',
    instructions: 'Find the plaque near the entrance and enter the middle name of the first Dean.',
    question: 'What is the middle name on the entrance plaque?',
    acceptedAnswers: ['Alexander', 'alexander'],
    clueReward: 'CLUE #3-C: Look near the East wing exit.',
  },
  'c-gyro-station': {
    id: 'c-gyro-station',
    team: 'C',
    title: 'Gravity Labyrinth',
    locationName: 'Physics Dept Courtyard',
    type: 'tilt-maze',
    instructions: 'Tilt your device to guide the energy sphere into the extraction portal!',
    clueReward: 'CLUE #4-C: The master key is inside the resonance vault.',
  },
  'c-cannon-station': {
    id: 'c-cannon-station',
    team: 'C',
    title: 'Artillery Range',
    locationName: 'Sports Field',
    type: 'cannon',
    instructions: 'Hold FIRE to charge your shot, tilt the barrel, and hit 3 targets!',
    targetScore: 3,
    clueReward: 'CLUE #5-C: The treasure box combination ends with 9.',
  },
  'c-hive-station': {
    id: 'c-hive-station',
    team: 'C',
    title: 'Bee Sanctuary',
    locationName: 'Botanical Gardens',
    type: 'hive',
    instructions: 'Rotate the shield to protect the central hive for 25 seconds!',
    targetTime: 25,
    clueReward: 'CLUE #6-C: Inspect the lily pond bridge.',
  },
  'c-asteroid-station': {
    id: 'c-asteroid-station',
    team: 'C',
    title: 'Deep Space Patrol',
    locationName: 'Observatory Hill',
    type: 'asteroid',
    instructions: 'Drag your starship to destroy 10 asteroids!',
    targetScore: 10,
    clueReward: 'CLUE #7-C: The password component is "PULSAR".',
  },
  'c-can-station': {
    id: 'c-can-station',
    team: 'C',
    title: 'Recycling Rampage',
    locationName: 'Student Union Plaza',
    type: 'bounce-can',
    instructions: 'Tap falling cans to shoot them upward and keep them airborne for 30 seconds!',
    targetTime: 30,
    clueReward: 'CLUE #8-C: Collect the bronze emblem token.',
  },
  'c-tiles-station': {
    id: 'c-tiles-station',
    team: 'C',
    title: 'Rhythm Reaction',
    locationName: 'Music Department',
    type: 'tiles',
    instructions: 'Tap 20 falling tiles in rhythm as they reach the target line at the bottom!',
    targetScore: 20,
    clueReward: 'CLUE #9-C: The secret code for the lock box is "BEAT-101".',
  },
  'c-barrel-station': {
    id: 'c-barrel-station',
    team: 'C',
    title: 'Barrel Hoops',
    locationName: 'Sports Complex',
    type: 'barrel',
    instructions: 'Tap the barrel to kick it into the moving hoop. Score 3 baskets within 10 shots!',
    targetScore: 3,
    maxShots: 10,
    clueReward: 'CLUE #10-C: Inspect the equipment room locker #3.',
  },
  'c-tangram-station': {
    id: 'c-tangram-station',
    team: 'C',
    title: 'Tangram Master',
    locationName: 'Architecture Lab',
    type: 'tangram',
    instructions: 'Tap pieces to rotate them and drag them into position to complete the shape silhouette!',
    clueReward: 'CLUE #11-C: The missing blueprint is behind the display model.',
  },
};