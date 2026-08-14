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
    clueReward: 'Pista 1: Para hacer un buen trombolo, necesitas herramientas del chabolo.',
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
    question: 'El año es el 2000, el mes, abril, pero que día de este mes, nacio el dueño, vil?',
    acceptedAnswers: ['20'],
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
    clueReward: 'Pista: Y con esta mierda de sorpresa os vaticino, vais en buen camino! ',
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
    clueReward: 'Pista: Si quieres tomar una siesta de puta madre busca una mesa, compadre. Churrasco cerveza y empana a la piedra estoy pegada. Esto hecha de granito no me toques el pito. Cuarzo mica y feldespato mira debajo insensato.',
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
    clueReward: 'De vuelta al hogar podreis encontrar, al doctor liendre, con un buen manjar. La cena esta lista y el juego finalizado, agarrame el que tengo aqui colgado.',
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
    clueReward: 'Pista: Si al guna vez os han dejado colgados, buscad donde secan los trapos mojados.',,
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
    title: 'Sabiduria del tendal',
    locationName: 'Tendal',
    type: 'text-answer',
    instructions: 'TODO',
    question: 'El año es el 2000, el mes, abril, pero que día de este mes, nacio el dueño, vil?',
    acceptedAnswers: ['20'],
    clueReward: 'Pista:  Si quieres tomar una siesta de puta madre busca una mesa, compadre. Churrasco cerveza y empana a la piedra estoy pegada. Esto hecha de granito no me toques el pito. Cuarzo mica y feldespato mira debajo insensato.',
  },
  'b-gyro-station': {
    id: 'b-gyro-station',
    team: 'B',
    title: 'Molino',
    locationName: 'Molino',
    type: 'tilt-maze',
    instructions: 'Inclina el telefono para guiar la bola por el laberinto.',
    clueReward: 'Pista: La dgt me ha colocado y con tus impuestos me has pagado. A mi vera veras un arbol y una casa, joder, por aqui hace anos que nadie pasa. Soy una senal de carretera nacional no veas que percal.',
  },
  'b-cannon-station': {
    id: 'b-cannon-station',
    team: 'B',
    title: 'Artillery Range',
    locationName: 'Sports Field',
    type: 'cannon',
    instructions: 'Manten FIRE para cargar el disparo! Ajusta la direccion y destruye 3 dianas.',
    targetScore: 3,
    clueReward: 'Pista: Y con esta mierda de sorpresa os vaticino, vais en buen camino! ',
  },
  'b-hive-station': {
    id: 'b-hive-station',
    team: 'B',
    title: 'Ahorcado',
    locationName: 'Bosque',
    type: 'hive',
    instructions: 'Rota el escudo para defender la colmena durante 25 segundos!',
    targetTime: 25,
    clueReward: 'Pista: No soy correcaminos ni coyote pero en el cruce de caminos encontraras un peyote. Baja por las pistas y verás que buenas vistas esta noche si tienes suerte quizas a alguien consquistas.',
  },
  'b-asteroid-station': {
    id: 'b-asteroid-station',
    team: 'B',
    title: 'Cruce',
    locationName: 'Cruce',
    type: 'asteroid',
    instructions: 'Destruye 10 asteroides!',
    targetScore: 10,
    clueReward: 'Pista: Si fueras un indigente, vivirias debajo de un puente. Si tuvieses sed y no hubiese fuente correrias a uno de mis afluyentes. Los pies te mancharas de arena ten cuidado no te engatuse una sirena.',
  },
  'b-can-station': {
    id: 'b-can-station',
    team: 'B',
    title: 'Shrek',
    locationName: 'Shrek',
    type: 'bounce-can',
    instructions: 'Manten la lata en el aire durante 30 segundos!',
    targetTime: 30,
    clueReward: 'De vuelta al hogar podreis encontrar, al doctor liendre, con un buen manjar. La cena esta lista y el juego finalizado, agarrame el que tengo aqui colgado.',
  },
  'b-tiles-station': {
    id: 'b-tiles-station',
    team: 'B',
    title: 'Mesa',
    locationName: 'Mesa',
    type: 'tiles',
    instructions: 'Clica las teclas que caen!',
    targetScore: 20,
    clueReward: 'Pista: Si te gusta el olor a amapola, me encontraras, colgado de unha pola. Tendras que coger la primera salida siguiendo la carretera si quieres que tu busqueda sea certera. Este arbol tres o cuatro ramas tiene, y una de ellas me sostiene..',
  },
  'b-barrel-station': {
    id: 'b-barrel-station',
    team: 'B',
    title: 'Indigente',
    locationName: 'Puente',
    type: 'barrel',
    instructions: 'Clica en el barril para hacer canasta. Consigue 3 puntos en un maximo de 10 disparos!',
    targetScore: 3,
    maxShots: 10,
    clueReward: 'Pista: Entre rana y renacuajo me encontraras rio abajo. De camino al molino que no te lleve la corriente, pies firmes y mirada al frente. Si el medio ambiente quieres cuidar, a mi me tendras que reciclar.',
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
    clueReward: 'Pista 1: Donde duerme harry potter me encuentro, buscame pasando dentro.',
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
    title: 'Bajo las escaleras',
    locationName: 'Bajo las escaleras',
    type: 'text-answer',
    instructions: 'TODO',
    question: 'El año es el 2000, el mes, abril, pero que día de este mes, nacio el dueño, vil?',
    acceptedAnswers: ['20'],
    clueReward: 'Pista: No soy correcaminos ni coyote pero en el cruce de caminos encontraras un peyote. Baja por las pistas y verás que buenas vistas esta noche si tienes suerte quizas a alguien consquistas..',
  },
  'c-gyro-station': {
    id: 'c-gyro-station',
    team: 'C',
    title: 'Molino',
    locationName: 'Molino',
    type: 'tilt-maze',
    instructions: 'Inclina el telefono para guiar la bola por el laberinto.',
    clueReward: 'Pista: La dgt me ha colocado y con tus impuestos me has pagado. A mi vera veras un arbol y una casa, joder, por aqui hace anos que nadie pasa. Soy una senal de carretera nacional no veas que percal.',
  },
  'c-cannon-station': {
    id: 'c-cannon-station',
    team: 'C',
    title: 'Artillery Range',
    locationName: 'Sports Field',
    type: 'cannon',
    instructions: 'Manten FIRE para cargar el disparo! Ajusta la direccion y destruye 3 dianas.',
    targetScore: 3,
    clueReward: 'Pista: Y con esta mierda de sorpresa os vaticino, vais en buen camino! ',
  },
  'c-hive-station': {
    id: 'c-hive-station',
    team: 'C',
    title: 'Ahorcado',
    locationName: 'Bosque',
    type: 'hive',
    instructions: 'Rota el escudo para defender la colmena durante 25 segundos!',
    targetTime: 25,
    clueReward: 'De vuelta al hogar podreis encontrar, al doctor liendre, con un buen manjar. La cena esta lista y el juego finalizado, agarrame el que tengo aqui colgado.',
  },
  'c-asteroid-station': {
    id: 'c-asteroid-station',
    team: 'C',
    title: 'Cruce',
    locationName: 'Cruce',
    type: 'asteroid',
    instructions: 'Destruye 10 asteroides!',
    targetScore: 10,
    clueReward: 'Pista: Si fueras un indigente, vivirias debajo de un puente. Si tuvieses sed y no hubiese fuente correrias a uno de mis afluyentes. Los pies te mancharas de arena ten cuidado no te engatuse una sirena.',
  },
  'c-can-station': {
    id: 'c-can-station',
    team: 'C',
    title: 'Shrek',
    locationName: 'Shrek',
    type: 'bounce-can',
    instructions: 'Manten la lata en el aire durante 30 segundos!',
    targetTime: 30,
    clueReward: 'Pista: Si quieres tomar una siesta de puta madre busca una mesa, compadre. Churrasco cerveza y empana a la piedra estoy pegada. Esto hecha de granito no me toques el pito. Cuarzo mica y feldespato mira debajo insensato.',
  },
  'c-tiles-station': {
    id: 'c-tiles-station',
    team: 'C',
    title: 'Mesa',
    locationName: 'Mesa',
    type: 'tiles',
    instructions: 'Clica las teclas que caen!',
    targetScore: 100,
    clueReward: 'Pista: Si te gusta el olor a amapola, me encontraras, colgado de unha pola. Tendras que coger la primera salida siguiendo la carretera si quieres que tu busqueda sea certera. Este arbol tres o cuatro ramas tiene, y una de ellas me sostiene..',
  },
  'c-barrel-station': {
    id: 'c-barrel-station',
    team: 'C',
    title: 'Indigente',
    locationName: 'Puente',
    type: 'barrel',
    instructions: 'Clica en el barril para hacer canasta. Consigue 3 puntos en un maximo de 10 disparos!',
    targetScore: 3,
    maxShots: 10,
    clueReward: 'Pista: Entre rana y renacuajo me encontraras rio abajo. De camino al molino que no te lleve la corriente, pies firmes y mirada al frente. Si el medio ambiente quieres cuidar, a mi me tendras que reciclar.',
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