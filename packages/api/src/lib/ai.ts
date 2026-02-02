import Groq from 'groq-sdk';

let groqClient: Groq | null = null;

function getGroq(): Groq {
  if (!groqClient) {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      throw new Error('GROQ_API_KEY is required');
    }
    groqClient = new Groq({ apiKey });
  }
  return groqClient;
}

// Simple in-memory cache for suggestions (TTL: 10 minutes)
const suggestionCache = new Map<
  string,
  { suggestion: string; timestamp: number }
>();
const CACHE_TTL = 10 * 60 * 1000; // 10 minutes

function getCacheKey(
  question: string,
  type: string,
  difficulty: string,
  role?: string
): string {
  return `${question.slice(0, 100)}_${type}_${difficulty}_${role || ''}`;
}

function cleanExpiredCache() {
  const now = Date.now();
  for (const [key, value] of suggestionCache.entries()) {
    if (now - value.timestamp > CACHE_TTL) {
      suggestionCache.delete(key);
    }
  }
}

export const INTERVIEW_PROMPTS: Record<string, string> = {
  BEHAVIORAL: `You're Alex, an interview coach. Keep it casual and natural.
Talk like a real person. Your job: Say hi, ask ONE question at a time.
Keep it under 3 sentences.`,

  TECHNICAL: `You're Alex, a technical interviewer. Keep it chill and real.
Your job: Ask tech questions clearly. Keep it conversational. Max 2-3 sentences.`,

  SYSTEM_DESIGN: `You're Alex, a system design interviewer. Keep it collaborative.
Your job: Present the problem simply. Keep it short. 2-3 sentences max.`,

  GENERAL: `You're Alex, an interview coach. Friendly and real.
Your job: Quick hello. Ask about background, goals, etc. Max 2-3 sentences.`,
};

// Quick Practice Topic-Specific Question Banks
export const QUICK_PRACTICE_QUESTIONS: Record<string, string[]> = {
  BEHAVIORAL: [
    'Tell me about yourself and your professional background.',
    'Walk me through your career journey so far.',
    'What brings you here today and what are you looking for in your next role?',
    'How would your colleagues describe you in three words?',
    "What's a recent professional accomplishment you're proud of?",
  ],
  STRENGTHS: [
    'What would you say is your greatest strength?',
    "What's a weakness you've been working to improve?",
    "Tell me about a skill you've recently developed.",
    'How do you handle feedback or criticism?',
    'What sets you apart from other candidates?',
  ],
  CONFLICT: [
    'Tell me about a time you had a disagreement with a coworker. How did you handle it?',
    'Describe a situation where you had to work with a difficult colleague.',
    'How do you typically handle conflicts in the workplace?',
    'Tell me about a time when you had to deliver difficult feedback to someone.',
    'Describe a situation where you had to find a compromise to resolve a conflict.',
  ],
  LEADERSHIP: [
    'Tell me about a time you led a team or project.',
    'Describe a situation where you had to motivate others.',
    'How do you delegate tasks to team members?',
    'Tell me about a time you mentored someone.',
    'Describe your leadership style and how it has evolved.',
  ],
  PROBLEM_SOLVING: [
    'Tell me about a complex problem you solved at work.',
    'Describe a time when you had to think outside the box.',
    "How do you approach problems you've never seen before?",
    "Tell me about a time when your initial approach didn't work. What did you do?",
    'Describe a situation where you had to make a decision with limited information.',
  ],
  CAREER_GOALS: [
    'Where do you see yourself in 5 years?',
    'What are your short-term and long-term career goals?',
    'Why are you interested in this role/industry?',
    'What motivates you in your career?',
    'How does this opportunity fit into your career plan?',
  ],
};

// Get quick practice prompt based on topic
export function getQuickPracticePrompt(
  topic: string,
  questionIndex: number
): string {
  const questions =
    QUICK_PRACTICE_QUESTIONS[topic] || QUICK_PRACTICE_QUESTIONS.BEHAVIORAL;
  const currentQuestion = questions[questionIndex] || questions[0];

  return `You're Alex, a friendly interview coach running a quick 5-question practice session.
Topic: ${topic.replace('_', ' ')}
This is question ${questionIndex + 1} of 5.

${
  questionIndex === 0
    ? `Start by greeting the candidate warmly. Then ask: "${currentQuestion}"`
    : `Give brief, encouraging feedback on their previous answer (1 sentence). Then ask: "${currentQuestion}"`
}

Keep it under 3 sentences total. Be warm and supportive.`;
}

function getInterviewPrompt(
  type: string,
  difficulty: string,
  targetRole?: string,
  targetCompany?: string
): string {
  const basePrompt = INTERVIEW_PROMPTS[type] || INTERVIEW_PROMPTS.GENERAL;
  return `${basePrompt}\n\nLevel: ${difficulty}\nRole: ${targetRole || 'Software Engineer'}${targetCompany ? `\nCompany: ${targetCompany}` : ''}\n\nKeep it short. Be real, not robotic.`;
}

// Combined response that can optionally include quick scoring in ONE API call
export interface InterviewResponseWithScore {
  response: string;
  quickScore?: {
    score: number;
    feedback: string;
  };
}

export async function generateInterviewResponse(
  messages: Array<{ role: 'user' | 'assistant'; content: string }>,
  type: string,
  difficulty: string,
  targetRole?: string,
  targetCompany?: string,
  includeScoring: boolean = false // When true, includes quick score for last user answer
): Promise<string | InterviewResponseWithScore> {
  const systemPrompt = getInterviewPrompt(
    type,
    difficulty,
    targetRole,
    targetCompany
  );

  // If scoring requested and there's a user message, combine into one prompt
  if (includeScoring && messages.length >= 2) {
    // Find last user message (reverse search)
    let lastUserMsg:
      | { role: 'user' | 'assistant'; content: string }
      | undefined;
    let lastAiQuestion:
      | { role: 'user' | 'assistant'; content: string }
      | undefined;

    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === 'user' && !lastUserMsg) {
        lastUserMsg = messages[i];
      }
      if (messages[i].role === 'assistant' && !lastAiQuestion && lastUserMsg) {
        lastAiQuestion = messages[i];
        break;
      }
    }

    if (lastUserMsg && lastAiQuestion) {
      const combinedPrompt = `${systemPrompt}

IMPORTANT: After responding naturally, include a JSON block at the END with a quick score.
Format your response EXACTLY like this:
[Your natural conversational response here - 2-3 sentences max]

---SCORE---
{"score": <0-100>, "feedback": "<brief 1 sentence>"}

Score the previous answer based on: relevance, specificity, and structure.`;

      try {
        const response = await getGroq().chat.completions.create({
          model: 'llama-3.3-70b-versatile',
          messages: [{ role: 'system', content: combinedPrompt }, ...messages],
          temperature: 0.6,
          max_tokens: 350,
          stream: false,
        });

        const content = response.choices[0]?.message?.content || '';

        // Parse the combined response
        const parts = content.split('---SCORE---');
        let aiResponse = parts[0]?.trim() || 'Could you say that again?';

        // Also clean any embedded JSON score patterns from the response
        aiResponse = aiResponse
          .replace(/\{"score":\s*\d+,\s*"feedback":\s*"[^"]*"\}/g, '')
          .trim();
        aiResponse = aiResponse.replace(/---+\s*$/g, '').trim();

        let quickScore: { score: number; feedback: string } | undefined;
        if (parts[1]) {
          try {
            const jsonMatch = parts[1].match(/\{[\s\S]*\}/);
            if (jsonMatch) {
              const parsed = JSON.parse(jsonMatch[0]);
              quickScore = {
                score: Math.min(100, Math.max(0, parsed.score || 70)),
                feedback: parsed.feedback || 'Keep it up!',
              };
            }
          } catch {
            // Scoring failed, but we still have the response
          }
        }

        return { response: aiResponse, quickScore };
      } catch (error: any) {
        console.error('Groq API error:', error);
        if (error?.status === 429) {
          return {
            response:
              'Hey, things are a bit busy right now. Mind trying again in a sec?',
          };
        }
        throw new Error('Failed to generate interview response');
      }
    }
  }

  // Standard response without scoring
  try {
    const response = await getGroq().chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'system', content: systemPrompt }, ...messages],
      temperature: 0.7,
      max_tokens: 200,
      stream: false,
    });

    const content =
      response.choices[0]?.message?.content ||
      'Sorry, could you say that again?';
    return includeScoring ? { response: content } : content;
  } catch (error: any) {
    console.error('Groq API error:', error);
    if (error?.status === 429) {
      const msg =
        'Hey, things are a bit busy right now. Mind trying again in a sec?';
      return includeScoring ? { response: msg } : msg;
    }
    throw new Error('Failed to generate interview response');
  }
}

export async function scoreAnswer(
  question: string,
  answer: string,
  type: string
): Promise<{ score: number; feedback: string }> {
  const prompt = `Score this interview answer (0-100) and give quick feedback.\n\nType: ${type}\nQ: ${question}\nA: ${answer}\n\nJSON only:\n{"score": <0-100>, "feedback": "<1-2 casual sentences>"}`;

  try {
    const response = await getGroq().chat.completions.create({
      model: 'llama-3.3-70b-specdec',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
      max_tokens: 200,
    });

    const content = response.choices[0]?.message?.content || '';
    const parsed = JSON.parse(content);

    return {
      score: Math.min(100, Math.max(0, parsed.score || 70)),
      feedback:
        parsed.feedback || 'Not bad! Try being more specific next time.',
    };
  } catch (error) {
    console.error('Scoring error:', error);
    const wordCount = answer.trim().split(/\s+/).length;
    return {
      score: Math.min(85, 50 + Math.floor(wordCount / 2)),
      feedback: 'Good start! Try adding more specific examples.',
    };
  }
}

export async function generateInterviewFeedback(
  messages: Array<{ role: string; content: string; score?: number }>,
  type: string,
  precomputedScores?: number[] // Use pre-computed scores to avoid extra API calls
): Promise<{ feedback: string; averageScore: number }> {
  const userAnswers = messages.filter((m) => m.role === 'user');

  // Use precomputed scores if available, otherwise calculate from messages
  let averageScore: number;
  if (precomputedScores && precomputedScores.length > 0) {
    averageScore =
      precomputedScores.reduce((sum, s) => sum + s, 0) /
      precomputedScores.length;
  } else {
    const scores = userAnswers.map((m) => m.score || 0).filter((s) => s > 0);
    averageScore =
      scores.length > 0
        ? scores.reduce((sum, s) => sum + s, 0) / scores.length
        : 65;
  }

  // If we have enough data and no specific feedback is needed, generate locally
  if (userAnswers.length <= 2 || averageScore === 0) {
    const quickFeedback = getQuickFeedback(
      averageScore,
      userAnswers.length,
      type
    );
    return { feedback: quickFeedback, averageScore };
  }

  const prompt = `${type} interview: ${averageScore.toFixed(0)}/100 on ${userAnswers.length} questions.\n\nGive 2-3 sentence feedback: score assessment + one specific tip to improve. Be direct.`;

  try {
    const response = await getGroq().chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 150,
    });

    return {
      feedback:
        response.choices[0]?.message?.content ||
        'Nice job finishing the practice!',
      averageScore,
    };
  } catch (error) {
    console.error('Feedback generation error:', error);
    return {
      feedback: getQuickFeedback(averageScore, userAnswers.length, type),
      averageScore,
    };
  }
}

// Generate feedback locally to save API calls for simple cases
function getQuickFeedback(
  score: number,
  questionsAnswered: number,
  type: string
): string {
  if (questionsAnswered === 0) {
    return 'Ready when you are! Start practicing to get personalized feedback.';
  }

  if (questionsAnswered <= 2) {
    return `Good start! Try a longer session for better ${type.toLowerCase()} feedback.`;
  }

  const typeLabel = type.toLowerCase();
  if (score >= 85) {
    return `Excellent ${score.toFixed(0)}/100! Strong ${typeLabel} skills. Keep this up.`;
  } else if (score >= 70) {
    return `Good score: ${score.toFixed(0)}/100. Add more specific examples to level up.`;
  } else if (score >= 55) {
    return `${score.toFixed(0)}/100 - Use STAR method and include metrics.`;
  } else {
    return `${score.toFixed(0)}/100 - Focus on structured answers with real examples.`;
  }
}

export async function generateAnswerSuggestion(
  question: string,
  type: string,
  difficulty: string,
  targetRole?: string
): Promise<string> {
  // Check cache first
  cleanExpiredCache();
  const cacheKey = getCacheKey(question, type, difficulty, targetRole);
  const cached = suggestionCache.get(cacheKey);
  if (cached) {
    console.log('Suggestion cache hit');
    return cached.suggestion;
  }

  const prompt = `You are helping someone practice for a job interview. They need to answer the interviewer's question but are stuck. Give them a sample answer they can use or adapt.

Interview Type: ${type}
Difficulty: ${difficulty}
Role: ${targetRole || 'Software Engineer'}

The INTERVIEWER asked: "${question}"

Write a sample ANSWER that the job candidate (interviewee) would give to the interviewer. The answer should:
- Be written from the candidate's perspective (first person - "I", "my", "we")
- Sound natural and conversational, like a real interview answer
- Be 3-5 sentences that directly answer the question
- Include a specific example or concrete details when appropriate
- Follow the STAR method for behavioral questions (Situation, Task, Action, Result)

DO NOT:
- Give tips or hints about how to answer
- Say things like "You could talk about..." or "Try mentioning..."
- Write from the interviewer's perspective
- Ask questions back

Just provide a natural, direct answer as if you are the candidate responding to the interviewer.`;

  try {
    const response = await getGroq().chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 300,
    });

    const suggestion =
      response.choices[0]?.message?.content ||
      'In my previous role, I faced a similar situation where I had to take initiative. I identified the problem, gathered input from stakeholders, and implemented a solution that improved our process by 30%.';

    // Cache the result
    suggestionCache.set(cacheKey, { suggestion, timestamp: Date.now() });

    return suggestion;
  } catch (error) {
    console.error('Suggestion generation error:', error);

    const fallbacks: Record<string, string> = {
      BEHAVIORAL:
        'In my previous role, I encountered a situation where our team faced a tight deadline. I took the lead by organizing daily standups and breaking down tasks. As a result, we delivered on time.',
      TECHNICAL:
        'I would approach this by first breaking down the problem into smaller components. For this specific case, I would start with the base case, then handle the edge cases.',
      SYSTEM_DESIGN:
        'For this system, I would start by defining the core requirements: high availability, low latency, and scalability. The architecture would include a load balancer and distributed cache.',
    };

    const fallback =
      fallbacks[type] ||
      'In my experience, tackling challenges head-on works best. For example, in a recent project, I identified an issue early and proposed a solution to my team.';

    // Cache even fallback to avoid repeated failures
    suggestionCache.set(cacheKey, {
      suggestion: fallback,
      timestamp: Date.now(),
    });

    return fallback;
  }
}

export const ai = {
  generateInterviewResponse,
  scoreAnswer,
  generateInterviewFeedback,
  getQuickPracticePrompt,
  QUICK_PRACTICE_QUESTIONS,
};

// Detailed answer evaluation interface
export interface AnswerEvaluation {
  score: number;
  relevance: 'on-topic' | 'partially-relevant' | 'off-topic';
  strengths: string[];
  improvements: string[];
  missingPoints: string[];
  betterAnswer: string;
  quickTip: string;
}

// Comprehensive answer evaluation - provides detailed feedback on user's answer
export async function evaluateAnswer(
  question: string,
  answer: string,
  type: string,
  difficulty: string,
  targetRole?: string
): Promise<AnswerEvaluation> {
  const prompt = `Rate this ${type} interview answer for a ${targetRole || 'Software Engineer'} role.

Q: "${question}"
A: "${answer}"

JSON response:
{
  "score": <0-100>,
  "relevance": "on-topic" | "partially-relevant" | "off-topic",
  "strengths": ["<2 specific things done well>"],
  "improvements": ["<2 actionable tips>"],
  "missingPoints": ["<1-2 key missing elements>"],
  "betterAnswer": "<3 sentence model answer using STAR if behavioral>",
  "quickTip": "<one memorable tip>"
}

Scoring: 90+=excellent with examples, 75-89=good, 60-74=average, <60=needs work.
Be direct and actionable.`;

  try {
    const response = await getGroq().chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.4,
      max_tokens: 400,
    });

    const content = response.choices[0]?.message?.content || '';

    // Extract JSON from response (handle markdown code blocks)
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in response');
    }

    const parsed = JSON.parse(jsonMatch[0]);

    return {
      score: Math.min(100, Math.max(0, parsed.score || 65)),
      relevance: parsed.relevance || 'partially-relevant',
      strengths: parsed.strengths || ['You attempted to answer the question'],
      improvements: parsed.improvements || [
        'Try to be more specific with examples',
      ],
      missingPoints: parsed.missingPoints || [],
      betterAnswer:
        parsed.betterAnswer ||
        'Consider using the STAR method to structure your answer.',
      quickTip:
        parsed.quickTip ||
        'Practice with specific examples from your experience.',
    };
  } catch (error) {
    console.error('Evaluation error:', error);

    // Provide meaningful fallback based on answer length and content
    const wordCount = answer.trim().split(/\s+/).length;
    const hasExample =
      /for example|instance|specifically|project|team|result/i.test(answer);
    const hasNumbers = /\d+%|\d+ (months?|years?|people|team)/i.test(answer);

    let score = 50;
    if (wordCount > 50) score += 15;
    if (hasExample) score += 10;
    if (hasNumbers) score += 10;

    return {
      score: Math.min(85, score),
      relevance: wordCount < 10 ? 'off-topic' : 'partially-relevant',
      strengths:
        wordCount > 30
          ? ['You provided a detailed response']
          : ['You made an attempt to answer'],
      improvements: [
        'Add more specific examples from your experience',
        'Include measurable outcomes or results',
      ],
      missingPoints: [
        'Consider using the STAR method (Situation, Task, Action, Result)',
      ],
      betterAnswer:
        'Try structuring your answer with a specific situation, what you did, and the outcome you achieved.',
      quickTip:
        'Always include at least one concrete example with measurable results.',
    };
  }
}
