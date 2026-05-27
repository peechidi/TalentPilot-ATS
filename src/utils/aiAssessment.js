const fallbackSignals = [
  ['react', 'frontend product delivery'],
  ['sales', 'revenue-facing communication'],
  ['python', 'automation and data fluency'],
  ['lead', 'ownership and team influence'],
  ['recruit', 'talent operations context'],
  ['sql', 'database literacy'],
  ['project', 'cross-functional execution'],
];

export function mockAssessResume({ resumeText = '', jobTitle = '' }) {
  const text = `${resumeText} ${jobTitle}`.toLowerCase();
  const hits = fallbackSignals.filter(([keyword]) => text.includes(keyword));
  const score = Math.min(95, Math.max(58, 62 + hits.length * 6 + Math.floor(text.length / 500)));
  const strengths = hits.length
    ? hits.map(([, label]) => label)
    : ['clear career narrative', 'transferable communication skills'];
  const weaknesses = [
    text.includes('manager') ? 'Needs more measurable hiring outcomes' : 'Could include stronger leadership evidence',
    text.length < 700 ? 'Resume has limited detail for deeper matching' : 'Could tighten role-specific keywords',
  ];

  return {
    score,
    summary: [
      `Score: ${score}/100.`,
      `Strengths: ${strengths.slice(0, 3).join(', ')}.`,
      `Weaknesses: ${weaknesses.join('; ')}.`,
      `Summary: ${jobTitle ? `Potential fit for ${jobTitle}` : 'Potential fit for the current pipeline'} with enough signal for recruiter review.`,
    ].join('\n'),
  };
}

export async function assessResume({ resumeText, jobTitle }) {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
  if (!apiKey) return mockAssessResume({ resumeText, jobTitle });

  try {
    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4.1-mini',
        input: `Assess this resume for an ATS MVP. Return concise score, strengths, weaknesses, summary.\nJob: ${jobTitle}\nResume:\n${resumeText}`,
      }),
    });

    if (!response.ok) throw new Error('OpenAI assessment failed');
    const data = await response.json();
    const text = data.output_text || data.output?.[0]?.content?.[0]?.text || '';
    const scoreMatch = text.match(/(\d{1,3})\s*\/?\s*100/);
    return {
      score: scoreMatch ? Math.min(100, Number(scoreMatch[1])) : mockAssessResume({ resumeText, jobTitle }).score,
      summary: text || mockAssessResume({ resumeText, jobTitle }).summary,
    };
  } catch {
    return mockAssessResume({ resumeText, jobTitle });
  }
}
