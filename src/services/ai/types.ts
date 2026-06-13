export type MatchExplanationInput = {
  sourceUser: { name: string; title?: string | null; interests: string[] };
  targetUser: { name: string; title?: string | null; interests: string[] };
  sharedEvents: string[];
  sharedTopics: string[];
  score: number;
};

export type MatchExplanationOutput = {
  explanation: string;
  suggestedOpener: string;
};

export type DiscussionSummaryInput = {
  title: string;
  posts: Array<{ author: string; content: string }>;
};

export type EventRecapInput = {
  title: string;
  description?: string | null;
  sessions: Array<{ title: string; speaker?: string | null }>;
  topTopics: string[];
};

export type KeyTakeawaysInput = {
  title: string;
  content: string;
};
