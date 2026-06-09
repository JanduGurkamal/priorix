import type { DailyQuote } from "@/types";

export const QUOTES: DailyQuote[] = [
  {
    id: "q1",
    text: "We are what we repeatedly do. Excellence, then, is not an act, but a habit.",
    author: "Aristotle",
    category: "Discipline",
  },
  {
    id: "q2",
    text: "The successful warrior is the average man, with laser-like focus.",
    author: "Bruce Lee",
    category: "Focus",
  },
  {
    id: "q3",
    text: "Revenue is the best validation. Everything else is vanity.",
    author: "Paul Graham",
    category: "Business",
  },
  {
    id: "q4",
    text: "Small daily improvements are the key to staggering long-term results.",
    author: "Robin Sharma",
    category: "Consistency",
  },
  {
    id: "q5",
    text: "Your mindset is everything. What you think, you become.",
    author: "Buddha",
    category: "Mindset",
  },
  {
    id: "q6",
    text: "Done is better than perfect. Ship, learn, iterate.",
    author: "Sheryl Sandberg",
    category: "Execution",
  },
  {
    id: "q7",
    text: "Discipline equals freedom. The more disciplined you are, the more options you create.",
    author: "Jocko Willink",
    category: "Discipline",
  },
  {
    id: "q8",
    text: "Concentrate all your thoughts upon the work at hand. The sun's rays do not burn until brought to a focus.",
    author: "Alexander Graham Bell",
    category: "Focus",
  },
  {
    id: "q9",
    text: "The way to get started is to quit talking and begin doing.",
    author: "Walt Disney",
    category: "Execution",
  },
  {
    id: "q10",
    text: "Build something people want. Everything else follows.",
    author: "Marc Andreessen",
    category: "Business",
  },
  {
    id: "q11",
    text: "Success is the sum of small efforts, repeated day in and day out.",
    author: "Robert Collier",
    category: "Consistency",
  },
  {
    id: "q12",
    text: "Whether you think you can or you think you can't, you're right.",
    author: "Henry Ford",
    category: "Mindset",
  },
  {
    id: "q13",
    text: "The pain of discipline is far less than the pain of regret.",
    author: "Sarah Bombell",
    category: "Discipline",
  },
  {
    id: "q14",
    text: "Focus on being productive instead of busy.",
    author: "Tim Ferriss",
    category: "Focus",
  },
  {
    id: "q15",
    text: "Move fast and break things — unless you are breaking stuff, you are not moving fast enough.",
    author: "Mark Zuckerberg",
    category: "Execution",
  },
  {
    id: "q16",
    text: "The best time to plant a tree was 20 years ago. The second best time is now.",
    author: "Chinese Proverb",
    category: "Mindset",
  },
  {
    id: "q17",
    text: "Revenue solves all known problems. Cash flow is the oxygen of business.",
    author: "Mark Cuban",
    category: "Business",
  },
  {
    id: "q18",
    text: "Motivation gets you going, but discipline keeps you growing.",
    author: "John C. Maxwell",
    category: "Discipline",
  },
];

export function getDailyQuote(date: Date = new Date()): DailyQuote {
  const dayOfYear = Math.floor(
    (date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000
  );
  return QUOTES[dayOfYear % QUOTES.length];
}
