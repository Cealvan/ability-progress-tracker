export enum UserRole {
  Admin = 'Admin',
  Clinician = 'Clinician',
  Parent = 'Parent',
}

export interface User {
  email: string;
  role: UserRole;
  password?: string; // Only used for mock auth
}

export enum TherapyType {
  Speech = 'Speech Therapy',
  OT = 'Occupational Therapy',
  PT = 'Physical Therapy',
  Feeding = 'Feeding Therapy',
}

export enum ParentStatus {
  Active = 'Active',
  Invited = 'Invited',
  NotInvited = 'Not Invited',
}

export enum GoalStatus {
  InProgress = 'In Progress',
  Achieved = 'Achieved',
  OnHold = 'On Hold',
  NotStarted = 'Not Started',
}

export interface ProgressNote {
  id: string;
  date: string;
  progressRating: number;
}

export interface Goal {
  id:string;
  description: string;
  therapyType: TherapyType;
  targetDate: string;
  status: GoalStatus;
  progressNotes: ProgressNote[];
}

export interface Milestone {
    id: string;
    description: string;
    ageCategory: string;
    achieved: boolean;
}

export interface HomePracticeSuggestion {
    title: string;
    description: string;
    materials: string[];
    videoUrl?: string;
    imageUrl?: string;
}

export interface HomePracticeItem {
    id: string;
    dateSent: string;
    goalDescription: string;
    suggestions: HomePracticeSuggestion[];
    read: boolean;
}

export interface Child {
  id: string;
  name: string;
  dob: string; // Format: YYYY-MM-DD
  therapies: TherapyType[];
  clinicianEmail: string;
  parentStatus: ParentStatus;
  parentEmail: string | null;
  goals: Goal[];
  milestones: Milestone[];
  homePractice: HomePracticeItem[];
}