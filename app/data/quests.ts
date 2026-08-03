export type QuestType = 'flappy' 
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
  // Optional: add a grid size or time limit later if needed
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

export type QuestConfig = FlappyQuest 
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

// Central Registry of all QR Code Destinations
export const QUEST_REGISTRY: Record<string, QuestConfig> = {
  'library-station': {
    id: 'library-station',
    title: 'The Great Archives',
    locationName: 'Main Library - 2nd Floor',
    type: 'flappy',
    instructions: 'Navigate through 5 obstacles to unlock the archive vault key!',
    targetScore: 5,
    clueReward: 'CLUE #1: The secret word is "DISCOVERY"',
  },
  'fountain-station': {
    id: 'fountain-station',
    title: 'Historic Trivia',
    locationName: 'Central Courtyard Fountain',
    type: 'quiz',
    instructions: 'Answer the historical question correctly to proceed.',
    question: 'In what year was the university founding stone placed?',
    options: ['1895', '1912', '1924', '1950'],
    correctIndex: 2,
    clueReward: 'CLUE #2: The next station lies near the oldest Oak tree.',
  },
  'admin-building': {
    id: 'admin-building',
    title: 'Security Clearance',
    locationName: 'Administration Hall',
    type: 'text-answer',
    instructions: 'Find the plaque near the entrance and enter the middle name of the first Dean.',
    question: 'What is the middle name on the entrance plaque?',
    acceptedAnswers: ['Alexander', 'alexander'],
    clueReward: 'CLUE #3: Look behind the grand staircase.',
  },
  'gyro-station': {
    id: 'gyro-station',
    title: 'Gravity Labyrinth',
    locationName: 'Physics Dept Courtyard',
    type: 'tilt-maze',
    instructions: 'Tilt your device to guide the energy sphere into the extraction portal!',
    clueReward: 'CLUE #4: The master key is hidden inside the solar array.',
  },
  'cannon-station': {
    id: 'cannon-station',
    title: 'Artillery Range',
    locationName: 'Sports Field',
    type: 'cannon',
    instructions: 'Hold FIRE to charge your shot, tilt the barrel up and down, and hit 3 targets!',
    targetScore: 3,
    clueReward: 'CLUE #5: The treasure box combination starts with 7.',
  },
  'hive-station': {
    id: 'hive-station',
    title: 'Bee Sanctuary',
    locationName: 'Botanical Gardens',
    type: 'hive',
    instructions: 'Rotate the shield to protect the central hive from incoming bees for 25 seconds!',
    targetTime: 25,
    clueReward: 'CLUE #6: The final clue is hidden under the sun dial.',
  },
  'asteroid-station': {
    id: 'asteroid-station',
    title: 'Deep Space Patrol',
    locationName: 'Observatory Hill',
    type: 'asteroid',
    instructions: 'Use the left and right buttons to steer your starship and destroy 10 asteroids!',
    targetScore: 10,
    clueReward: 'CLUE #7: The final vault password is "NEBULA-42".',
  },
  'can-station': {
    id: 'can-station',
    title: 'Recycling Rampage',
    locationName: 'Student Union Plaza',
    type: 'bounce-can',
    instructions: 'Tap falling cans to shoot them upward and keep them airborne for 30 seconds!',
    targetTime: 30,
    clueReward: 'CLUE #8: The secret emblem is located under the grand arches.',
  },
  'tiles-station': {
    id: 'tiles-station',
    title: 'Rhythm Reaction',
    locationName: 'Music Department',
    type: 'tiles',
    instructions: 'Tap 20 falling tiles in rhythm as they reach the target line at the bottom!',
    targetScore: 100,
    clueReward: 'CLUE #9: The secret code for the lock box is "HARMONY-88".',
  },
  'barrel-station': {
    id: 'barrel-station',
    title: 'Barrel Hoops',
    locationName: 'Sports Complex',
    type: 'barrel',
    instructions: 'Tap the barrel to kick it into the moving hoop. Score 3 baskets within 10 shots!',
    targetScore: 3,
    maxShots: 10,
    clueReward: 'CLUE #10: Look under the bleachers for the final keyhole.',
  },
  'tangram-station': {
    id: 'tangram-station',
    title: 'Tangram Master',
    locationName: 'Architecture Lab',
    type: 'tangram',
    instructions: 'Tap pieces to rotate them and drag them into position to complete the shape silhouette!',
    clueReward: 'CLUE #11: The missing blueprints are hidden behind the auditorium screen.',
  },
};