import { TherapyType } from '../types';

export interface GoalTemplate {
  description: string;
}

export const GOAL_TEMPLATES_BY_TYPE: Partial<Record<TherapyType, GoalTemplate[]>> = {
  [TherapyType.Speech]: [
    { description: 'Will use 3-4 word sentences to make requests or share ideas in 80% of opportunities.' },
    { description: 'Will correctly produce /s/, /z/, and /f/ sounds in the initial position of words with 90% accuracy.' },
    { description: 'Will answer "who," "what," and "where" questions about a short story with 4/5 accuracy.' },
    { description: 'Will take appropriate conversational turns with a peer for at least 3 exchanges.' },
  ],
  [TherapyType.OT]: [
    { description: 'Will be able to cut along a straight line for 6 inches with appropriate scissor grasp.' },
    { description: 'Will independently don/doff socks and shoes in 4 out of 5 trials.' },
    { description: 'Will demonstrate a functional pencil grasp for 3 minutes without verbal cues.' },
    { description: 'Will tolerate touching 5 different wet textures (e.g., shaving cream, finger paint) without signs of distress.' },
  ],
  [TherapyType.PT]: [
    { description: 'Will be able to hop on one foot 5 times consecutively without losing balance.' },
    { description: 'Will ascend and descend 10 stairs using alternating feet without rail support.' },
    { description: 'Will catch a large ball thrown from 5 feet away using two hands in 4/5 trials.' },
    { description: 'Will walk on a 4-inch line for 10 feet without stepping off more than once.' },
  ],
  [TherapyType.Feeding]: [
      { description: 'Will try a new, non-preferred food item by touching it to their lips without protest in 3 out of 5 opportunities.' },
      { description: 'Will chew food with a rotary chew pattern for 10 seconds before swallowing.' },
      { description: 'Will drink from an open cup without spilling more than 1 oz per attempt.' },
      { description: 'Will accept at least 5 different foods from each food group (protein, grain, fruit, vegetable).'},
  ]
};
