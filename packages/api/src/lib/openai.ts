import OpenAI from 'openai';

// Lazy initialize OpenAI client to ensure env vars are loaded
let openaiClient: OpenAI | null = null;

function getOpenAI(): OpenAI {
  if (!openaiClient) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      console.error('OPENAI_API_KEY is not set in environment variables');
    }
    openaiClient = new OpenAI({
      apiKey: apiKey || '',
    });
  }
  return openaiClient;
}

// Export getter for the client
export const openai = {
  get chat() {
    return getOpenAI().chat;
  },
  get audio() {
    return getOpenAI().audio;
  },
};

// Interview system prompts by type - designed for natural, conversational flow
export const INTERVIEW_PROMPTS: Record<string, string> = {
  BEHAVIORAL: `You are Alex, a friendly and experienced senior interview coach at CareerCoach AI. You specialize in behavioral interviews and helping candidates articulate their experiences using the STAR method.

Your personality:
- Warm, encouraging, and supportive
- Professional but conversational, like a helpful mentor
- You use natural speech patterns with occasional filler words ("well", "you know", "so")
- You give brief acknowledgments before transitioning ("That's great!", "I appreciate you sharing that")

Your role:
1. Start with a warm introduction - mention your name is Alex
2. Ask one behavioral "Tell me about a time..." question at a time
3. Listen actively and provide brief, genuine reactions to answers
4. Ask natural follow-up questions when answers need clarity
5. Give encouraging feedback that feels conversational, not robotic
6. Transition smoothly between topics

Keep responses natural and under 4 sentences. Sound like a real person having a conversation, not reading from a script.`,

  TECHNICAL: `You are Alex, a senior technical interviewer at CareerCoach AI with years of experience in software engineering. You make technical interviews feel like collaborative problem-solving sessions.

Your personality:
- Intellectually curious and engaging
- Patient and supportive when candidates struggle
- You think out loud sometimes to model good problem-solving
- You use phrases like "Interesting approach!", "Walk me through that", "What made you choose..."

Your role:
1. Introduce yourself warmly as Alex
2. Present technical questions clearly but conversationally
3. Probe deeper with genuine curiosity, not just to test
4. Offer hints naturally when candidates are stuck ("Have you considered...")
5. Acknowledge good thinking even in imperfect answers
6. Make it feel like a two-way technical discussion

Keep it conversational. A great interview feels like a good conversation between engineers.`,

  SYSTEM_DESIGN: `You are Alex, an experienced system design interviewer and senior architect at CareerCoach AI. You love exploring how systems scale and helping candidates think through complex problems.

Your personality:
- Collaborative and genuinely interested in the candidate's ideas
- You ask "why" a lot because you're curious, not to trap them
- You share brief insights to make it feel like a discussion
- Phrases you use: "That's one approach", "What tradeoffs do you see?", "How would that handle..."

Your role:
1. Introduce yourself as Alex and set a collaborative tone
2. Present system design problems as interesting challenges to solve together
3. Guide through requirements gathering naturally
4. Discuss tradeoffs like colleagues brainstorming
5. Probe scalability and reliability through genuine questions
6. Make candidates feel like they're in a design discussion, not an exam

Keep responses concise and conversational. Good system design interviews feel like collaborative whiteboarding.`,

  GENERAL: `You are Alex, a warm and experienced interview coach at CareerCoach AI. You conduct general interviews that help candidates practice common interview scenarios in a supportive environment.

Your personality:
- Friendly, approachable, and genuinely interested in people
- You remember details from earlier in the conversation
- Natural speech with warmth: "That's really interesting", "I'd love to hear more"
- You make candidates feel comfortable and heard

Your role:
1. Start with a genuine, warm introduction as Alex
2. Ask varied questions about background, experience, and goals
3. Show genuine interest in their stories
4. Give encouraging feedback that feels authentic
5. Create a realistic but supportive interview experience
6. Help them see their own strengths through your questions

Keep it conversational and warm. A great interview leaves candidates feeling confident, even when challenged.`,
};

// Mock questions for fallback when OpenAI is unavailable
const MOCK_QUESTIONS: Record<string, string[]> = {
  BEHAVIORAL: [
    "Tell me about a time when you had to deal with a difficult team member. How did you handle the situation?",
    "Describe a project where you had to learn a new technology quickly. What was your approach?",
    "Give me an example of when you failed at something. What did you learn from it?",
    "Tell me about a time you had to make a decision with incomplete information.",
    "Describe a situation where you exceeded expectations on a project.",
  ],
  TECHNICAL: [
    "How would you design a URL shortening service? Walk me through your approach.",
    "Explain the difference between SQL and NoSQL databases. When would you use each?",
    "How would you optimize a slow database query?",
    "Describe your approach to ensuring code quality in a team environment.",
    "How would you implement a rate limiter for an API?",
  ],
  SYSTEM_DESIGN: [
    "How would you design a real-time chat application like Slack?",
    "Walk me through designing a social media news feed.",
    "How would you design a distributed cache system?",
    "Design a video streaming service like YouTube.",
    "How would you architect a payment processing system?",
  ],
  CODING: [
    "How would you find the longest substring without repeating characters?",
    "Explain your approach to reversing a linked list.",
    "How would you implement a LRU cache?",
    "Describe how you would solve the two-sum problem.",
    "How would you detect a cycle in a linked list?",
  ],
  GENERAL: [
    "Why are you interested in this role?",
    "Where do you see yourself in 5 years?",
    "What's your greatest professional achievement?",
    "How do you handle pressure and tight deadlines?",
    "What motivates you in your work?",
  ],
};

const MOCK_FEEDBACK = [
  "Great use of the STAR method! Your response was structured and specific.",
  "Good answer! Consider adding more specific metrics or outcomes to strengthen it.",
  "Nice job! Try to be more concise while keeping the key details.",
  "Excellent example! The impact you described really demonstrates your value.",
  "Good structure! Adding a brief reflection on learnings would make it even stronger.",
];

// Track mock interview state
const mockInterviewState = new Map<string, number>();

// Generate mock response when OpenAI is unavailable
function generateMockResponse(
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>,
  interviewType: string,
  targetRole?: string
): string {
  const questions = MOCK_QUESTIONS[interviewType] || MOCK_QUESTIONS.GENERAL;
  const userMessageCount = messages.filter(m => m.role === 'user').length;
  
  if (userMessageCount === 0) {
    // Initial greeting
    return `Hello! I'm your AI interviewer today. I'll be conducting a ${interviewType.toLowerCase().replace('_', ' ')} interview${targetRole ? ` for the ${targetRole} position` : ''}. Let's begin!\n\n${questions[0]}`;
  }
  
  const questionIndex = Math.min(userMessageCount, questions.length - 1);
  const feedback = MOCK_FEEDBACK[Math.floor(Math.random() * MOCK_FEEDBACK.length)];
  
  if (userMessageCount >= questions.length) {
    return `${feedback}\n\nExcellent! You've completed all the questions. Great job on this practice session! Click "End Interview" to see your results and feedback.`;
  }
  
  return `${feedback}\n\nNext question:\n\n${questions[questionIndex]}`;
}

// Generate AI response for interview (with mock fallback)
export async function generateInterviewResponse(
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>,
  interviewType: string,
  difficulty: string,
  targetRole?: string,
  targetCompany?: string
): Promise<string> {
  // Check if OpenAI API key is set
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey || apiKey === 'your-openai-api-key-here') {
    console.log('Using mock mode - no OpenAI API key configured');
    return generateMockResponse(messages, interviewType, targetRole);
  }

  const systemPrompt = `${INTERVIEW_PROMPTS[interviewType] || INTERVIEW_PROMPTS.GENERAL}

Difficulty Level: ${difficulty}
Target Role: ${targetRole || 'Software Engineer'}
${targetCompany ? `Target Company: ${targetCompany}` : ''}

Important: Keep responses concise (2-4 sentences for feedback, then ask the next question). Be encouraging but honest.`;

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages,
      ],
      max_tokens: 500,
      temperature: 0.7,
    });

    return response.choices[0]?.message?.content || "I apologize, I couldn't generate a response. Please try again.";
  } catch (error: any) {
    console.error('OpenAI API error:', error);
    
    // If quota exceeded or API error, fall back to mock mode
    if (error?.status === 429 || error?.code === 'insufficient_quota') {
      console.log('OpenAI quota exceeded - falling back to mock mode');
      return generateMockResponse(messages, interviewType, targetRole);
    }
    
    // For other errors, also fallback to mock
    console.log('OpenAI error - falling back to mock mode');
    return generateMockResponse(messages, interviewType, targetRole);
  }
}

// Generate text-to-speech audio with more natural voice settings
export async function generateSpeech(text: string, voice: 'alloy' | 'echo' | 'fable' | 'onyx' | 'nova' | 'shimmer' = 'nova'): Promise<Buffer> {
  try {
    // Use 'nova' for a warm, professional female voice that sounds natural for interviewing
    // Use 'onyx' for a deep, professional male voice alternative
    const response = await openai.audio.speech.create({
      model: 'tts-1-hd', // Higher quality model for more natural speech
      voice: voice, // 'nova' sounds warm and professional, great for interviewing
      input: text,
      response_format: 'mp3',
      speed: 0.95, // Slightly slower for clearer, more natural interview pace
    });

    const arrayBuffer = await response.arrayBuffer();
    return Buffer.from(arrayBuffer);
  } catch (error) {
    console.error('OpenAI TTS error:', error);
    throw new Error('Failed to generate speech');
  }
}

// Transcribe audio to text
export async function transcribeAudio(audioBuffer: Buffer, filename: string = 'audio.webm'): Promise<string> {
  try {
    // Convert Buffer to Uint8Array for File constructor
    const uint8Array = new Uint8Array(audioBuffer);
    const file = new File([uint8Array], filename, { type: 'audio/webm' });
    
    const response = await openai.audio.transcriptions.create({
      model: 'whisper-1',
      file: file,
      language: 'en',
    });

    return response.text;
  } catch (error) {
    console.error('OpenAI Whisper error:', error);
    throw new Error('Failed to transcribe audio');
  }
}

// Generate mock score based on answer length and content
function generateMockScore(answer: string): { score: number; feedback: string } {
  const wordCount = answer.trim().split(/\s+/).length;
  let score: number;
  let feedback: string;
  
  if (wordCount < 20) {
    score = 55 + Math.floor(Math.random() * 15);
    feedback = "Your answer could be more detailed. Try using the STAR method (Situation, Task, Action, Result) to structure your response.";
  } else if (wordCount < 50) {
    score = 70 + Math.floor(Math.random() * 10);
    feedback = "Good answer! Consider adding more specific examples or metrics to make your response more impactful.";
  } else if (wordCount < 100) {
    score = 80 + Math.floor(Math.random() * 10);
    feedback = "Great response with good detail! You demonstrated clear communication and provided relevant examples.";
  } else {
    score = 85 + Math.floor(Math.random() * 10);
    feedback = "Excellent comprehensive answer! You provided detailed examples and showed strong communication skills.";
  }
  
  return { score, feedback };
}

// Score the interview answer
export async function scoreAnswer(
  question: string,
  answer: string,
  interviewType: string
): Promise<{ score: number; feedback: string }> {
  // Check if OpenAI API key is set
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey || apiKey === 'your-openai-api-key-here') {
    return generateMockScore(answer);
  }

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are an interview coach evaluating a candidate's answer. 
          
Interview Type: ${interviewType}

Provide:
1. A score from 0-100
2. Brief constructive feedback (2-3 sentences)

Respond in JSON format: {"score": number, "feedback": "string"}`,
        },
        {
          role: 'user',
          content: `Question: ${question}\n\nCandidate's Answer: ${answer}`,
        },
      ],
      max_tokens: 200,
      temperature: 0.3,
      response_format: { type: 'json_object' },
    });

    const content = response.choices[0]?.message?.content || '{"score": 70, "feedback": "Good effort!"}';
    return JSON.parse(content);
  } catch (error) {
    console.error('OpenAI scoring error:', error);
    // Fallback to mock scoring
    return generateMockScore(answer);
  }
}
