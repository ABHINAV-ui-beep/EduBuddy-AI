
export type Subject = 'Math' | 'Science' | 'History' | 'English' | 'Language' | 'Geography' | 'Art' | 'Other' | 'General';
export type View = 'chat' | 'planner' | 'progress';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface StudyPlan {
  title: string;
  tasks: { time: string; activity: string }[];
  tips: string[];
}

export interface Analytics {
  questionsAsked: number;
  subjectsFocus: Record<string, number>;
  lastEvaluation?: string;
}
