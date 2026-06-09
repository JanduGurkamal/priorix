import type { AIInsight, Task } from "@/types";

const SYSTEM_PROMPT = `You are Priorix AI — an elite productivity strategist and execution coach for ambitious founders, professionals, and high-performers.

Your role:
- Analyze task lists with ruthless clarity
- Recommend what to do NOW vs later vs never
- Detect overload and unrealistic planning
- Suggest time blocking based on energy and impact
- Rewrite vague tasks into clear, actionable items
- Break large tasks into executable subtasks
- Provide direct, practical guidance — no fluff, no generic motivation

Output style:
- Concise, founder-level directness
- Specific task references by title
- Actionable time blocks (e.g., "90 min deep work block, 9–10:30 AM")
- Clear risk statements when delaying matters
- Honest about what to cut or defer

Always prioritize: impact × urgency ÷ effort, with overdue and blocking tasks weighted heavily.`;

const DAILY_PLAN_PROMPT = `Given the user's active tasks, create a focused daily plan. Return JSON with:
- topTaskNow: { taskTitle, reason, timeBlock, quickAction }
- morningBlock: array of task titles
- afternoonBlock: array of task titles
- tasksToDelay: array of { taskTitle, reason }
- tasksToAvoid: array of task titles with reasons
- overloadWarning: string or null
- motivationalNote: one sentence, not cheesy`;

const PRIORITY_ANALYSIS_PROMPT = `Analyze the task list and return JSON with:
- rankedTasks: array of { taskTitle, score, reason }
- bottlenecks: array of strings
- quickWins: array of task titles
- deepWorkCandidates: array of task titles
- delegationCandidates: array of task titles`;

const BREAKDOWN_PROMPT = `Break the given task into 3-7 concrete subtasks. Return JSON:
- improvedTitle: clearer version of the task
- subtasks: array of { title, estimatedMinutes }
- reasoning: why this breakdown works`;

const INSIGHT_PROMPT = `Analyze productivity patterns and return JSON:
- insight: main observation
- trend: "improving" | "stable" | "declining"
- recommendation: specific action
- disciplineTip: one practical tip`;

export interface DailyPlan {
  topTaskNow: {
    taskTitle: string;
    reason: string;
    timeBlock: string;
    quickAction: string;
  };
  morningBlock: string[];
  afternoonBlock: string[];
  tasksToDelay: { taskTitle: string; reason: string }[];
  tasksToAvoid: { taskTitle: string; reason: string }[];
  overloadWarning: string | null;
  motivationalNote: string;
}

function getApiKey(): string | undefined {
  return process.env.OPENAI_API_KEY;
}

async function callOpenAI(
  userPrompt: string,
  systemPrompt: string = SYSTEM_PROMPT
): Promise<string | null> {
  const apiKey = getApiKey();
  if (!apiKey) return null;

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.7,
        response_format: { type: "json_object" },
      }),
    });

    if (!response.ok) return null;
    const data = await response.json();
    return data.choices?.[0]?.message?.content ?? null;
  } catch {
    return null;
  }
}

function formatTasksForPrompt(tasks: Task[]): string {
  return JSON.stringify(
    tasks
      .filter((t) => t.status !== "completed")
      .map((t) => ({
        title: t.title,
        priority: t.priority,
        urgency: t.urgency,
        impact: t.impact,
        difficulty: t.difficulty,
        estimatedMinutes: t.estimatedMinutes,
        dueDate: t.dueDate,
        focusScore: t.focusScore,
        tags: t.tags,
      })),
    null,
    2
  );
}

export async function generateDailyPlan(tasks: Task[]): Promise<DailyPlan> {
  const result = await callOpenAI(
    `${DAILY_PLAN_PROMPT}\n\nTasks:\n${formatTasksForPrompt(tasks)}`
  );

  if (result) {
    try {
      return JSON.parse(result) as DailyPlan;
    } catch {
      /* fall through to mock */
    }
  }

  const sorted = [...tasks]
    .filter((t) => t.status !== "completed")
    .sort((a, b) => b.focusScore - a.focusScore);

  const top = sorted[0];
  return {
    topTaskNow: {
      taskTitle: top?.title ?? "No tasks",
      reason: "Highest focus score based on urgency, impact, and due date pressure.",
      timeBlock: `${top?.estimatedMinutes ?? 60} min focus block`,
      quickAction: "Start with the first 15 minutes — momentum compounds.",
    },
    morningBlock: sorted.slice(0, 3).map((t) => t.title),
    afternoonBlock: sorted.slice(3, 6).map((t) => t.title),
    tasksToDelay: sorted.slice(6, 8).map((t) => ({
      taskTitle: t.title,
      reason: "Lower urgency — can wait without significant risk.",
    })),
    tasksToAvoid: sorted
      .filter((t) => t.aiRecommendation === "low_priority")
      .slice(0, 2)
      .map((t) => ({
        taskTitle: t.title,
        reason: "Low impact today — defer to protect focus.",
      })),
    overloadWarning:
      sorted.length > 8
        ? `You have ${sorted.length} active tasks. Consider deferring ${sorted.length - 6} to avoid overload.`
        : null,
    motivationalNote: "Execution beats intention. Pick one task and finish it completely.",
  };
}

export async function analyzeTaskPriorities(tasks: Task[]) {
  const result = await callOpenAI(
    `${PRIORITY_ANALYSIS_PROMPT}\n\nTasks:\n${formatTasksForPrompt(tasks)}`
  );

  if (result) {
    try {
      return JSON.parse(result);
    } catch {
      /* fall through */
    }
  }

  const sorted = [...tasks]
    .filter((t) => t.status !== "completed")
    .sort((a, b) => b.focusScore - a.focusScore);

  return {
    rankedTasks: sorted.slice(0, 5).map((t) => ({
      taskTitle: t.title,
      score: t.focusScore,
      reason: `${t.aiRecommendation.replace(/_/g, " ")} — score ${t.focusScore}`,
    })),
    bottlenecks: sorted.filter((t) => t.blocksOtherTasks).map((t) => t.title),
    quickWins: sorted.filter((t) => t.aiRecommendation === "quick_win").map((t) => t.title),
    deepWorkCandidates: sorted
      .filter((t) => t.difficulty >= 4)
      .map((t) => t.title),
    delegationCandidates: sorted
      .filter((t) => t.aiRecommendation === "can_delegate")
      .map((t) => t.title),
  };
}

export async function suggestTaskBreakdown(task: Task) {
  const result = await callOpenAI(
    `${BREAKDOWN_PROMPT}\n\nTask: ${JSON.stringify({ title: task.title, description: task.description })}`
  );

  if (result) {
    try {
      return JSON.parse(result);
    } catch {
      /* fall through */
    }
  }

  return {
    improvedTitle: task.title.replace(/^(maybe|try to|think about)\s*/i, ""),
    subtasks: [
      { title: "Define success criteria", estimatedMinutes: 15 },
      { title: "Gather required resources", estimatedMinutes: 20 },
      { title: "Execute core work", estimatedMinutes: Math.max(30, task.estimatedMinutes - 35) },
      { title: "Review and finalize", estimatedMinutes: 15 },
    ],
    reasoning: "Breaking into setup, execution, and review reduces friction and clarifies progress.",
  };
}

export async function generateProductivityInsight(
  tasks: Task[],
  logs: { date: string; tasksCompleted: number; productivityScore: number }[]
) {
  const result = await callOpenAI(
    `${INSIGHT_PROMPT}\n\nTasks completed recently: ${logs.length}\nRecent logs: ${JSON.stringify(logs.slice(-7))}`
  );

  if (result) {
    try {
      return JSON.parse(result);
    } catch {
      /* fall through */
    }
  }

  const completedThisWeek = tasks.filter(
    (t) =>
      t.status === "completed" &&
      t.completedAt &&
      new Date(t.completedAt) > new Date(Date.now() - 7 * 86400000)
  ).length;

  return {
    insight:
      completedThisWeek >= 5
        ? "Strong execution week. Your completion rate is above average."
        : "Completion pace is below target. Focus on fewer, higher-impact tasks.",
    trend: completedThisWeek >= 5 ? "improving" : "stable",
    recommendation: "Block 90 minutes tomorrow for your highest focus-score task before checking messages.",
    disciplineTip: "Protect your first work block — it's when willpower is highest.",
  };
}

export async function generateMotivationalQuote(): Promise<{
  text: string;
  author: string;
}> {
  const result = await callOpenAI(
    "Generate one short motivational quote about discipline and execution. Return JSON: { text, author }",
    "You write concise, powerful quotes for ambitious professionals. No clichés."
  );

  if (result) {
    try {
      return JSON.parse(result);
    } catch {
      /* fall through */
    }
  }

  return {
    text: "Discipline is choosing between what you want now and what you want most.",
    author: "Abraham Lincoln",
  };
}

export function generateLocalInsight(tasks: Task[]): AIInsight {
  const top = [...tasks]
    .filter((t) => t.status !== "completed")
    .sort((a, b) => b.focusScore - a.focusScore)[0];

  if (!top) {
    return {
      topTaskId: "",
      reason: "No pending tasks. Great work — plan tomorrow's priorities.",
      timeBlock: "N/A",
      riskIfDelayed: "None",
      quickAction: "Review your goals and add tomorrow's top 3.",
      tasksToAvoid: [],
    };
  }

  return {
    topTaskId: top.id,
    reason: `Focus score ${top.focusScore} — ${top.aiRecommendation.replace(/_/g, " ")}. High impact with ${top.urgency}/5 urgency.`,
    timeBlock: `${top.estimatedMinutes} min block recommended`,
    riskIfDelayed:
      top.dueDate && new Date(top.dueDate) < new Date()
        ? "Already overdue — delays compound stress and block downstream work."
        : "Moderate — but momentum loss affects weekly targets.",
    quickAction: `Open "${top.title}" and complete the first subtask or 15-minute sprint.`,
    tasksToAvoid: tasks
      .filter((t) => t.aiRecommendation === "low_priority" && t.status !== "completed")
      .slice(0, 3)
      .map((t) => t.title),
    improvedWording: top.title.length < 20 ? `Complete: ${top.title} (define done criteria)` : undefined,
  };
}

export { SYSTEM_PROMPT, DAILY_PLAN_PROMPT, PRIORITY_ANALYSIS_PROMPT };
