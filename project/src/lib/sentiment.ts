export type SentimentCategory = 'positive' | 'neutral' | 'negative';

export interface SentimentResult {
  score: number; // 0-100, 0=very negative, 100=very positive
  category: SentimentCategory;
}

const positiveWords = new Set([
  'happy', 'good', 'great', 'better', 'fine', 'okay', 'well', 'love', 'enjoy',
  'wonderful', 'amazing', 'grateful', 'hopeful', 'calm', 'peaceful', 'relaxed',
  'joyful', 'content', 'positive', 'strong', 'confident', 'proud', 'blessed',
  'cheerful', 'optimistic', 'comfortable', 'safe', 'supported', 'cared',
  'energy', 'motivated', 'sleeping well', 'rested', 'healthy', 'bonding',
  'connected', 'appreciate', 'smiling', 'laughing',
]);

const negativeWords = new Set([
  'sad', 'cry', 'crying', 'tearful', 'depressed', 'depression', 'anxious',
  'anxiety', 'worried', 'worry', 'fear', 'scared', 'angry', 'irritable',
  'irritated', 'frustrated', 'hopeless', 'helpless', 'overwhelmed', 'exhausted',
  'tired', 'fatigue', 'insomnia', 'awake', 'sleepless', 'guilt', 'guilty',
  'shame', 'ashamed', 'lonely', 'alone', 'isolated', 'disconnected', 'lost',
  'struggle', 'struggling', 'difficult', 'hard', 'painful', 'pain', 'suffering',
  'suicide', 'suicidal', 'die', 'death', 'harm', 'hurt', 'worthless',
  'failure', 'fail', 'miserable', 'terrible', 'horrible', 'awful', 'dread',
  'panic', 'numb', 'empty', 'hollow', 'burden', 'regret', 'resent',
  'can\'t sleep', 'not sleeping', 'barely sleep', 'no sleep',
  'not eating', 'overeating', 'no appetite', 'binge',
  'can\'t bond', 'not bonding', 'distant', 'disconnected',
]);

const intensifiers = new Set([
  'very', 'extremely', 'really', 'so', 'terribly', 'incredibly',
  'absolutely', 'completely', 'totally', 'deeply', 'quite',
]);

const negators = new Set([
  'not', "n't", 'no', 'never', 'neither', 'nobody', 'nothing',
  'nowhere', 'hardly', 'barely', 'scarcely',
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\w\s']/g, ' ')
    .split(/\s+/)
    .filter(t => t.length > 0);
}

export function analyzeSentiment(text: string): SentimentResult {
  if (!text || text.trim().length === 0) {
    return { score: 50, category: 'neutral' };
  }

  const tokens = tokenize(text);
  let positiveScore = 0;
  let negativeScore = 0;
  let totalWeight = 0;

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    const prevToken = i > 0 ? tokens[i - 1] : '';
    const prevPrevToken = i > 1 ? tokens[i - 2] : '';

    // Check for multi-word phrases
    const twoWordPhrase = i > 0 ? `${prevToken} ${token}` : '';
    const threeWordPhrase = i > 1 ? `${prevPrevToken} ${prevToken} ${token}` : '';

    let isPositive = positiveWords.has(token) || positiveWords.has(twoWordPhrase) || positiveWords.has(threeWordPhrase);
    let isNegative = negativeWords.has(token) || negativeWords.has(twoWordPhrase) || negativeWords.has(threeWordPhrase);

    if (!isPositive && !isNegative) continue;

    // Check for negation
    const hasNegator = negators.has(prevToken) || negators.has(prevPrevToken);
    const hasIntensifier = intensifiers.has(prevToken) || intensifiers.has(prevPrevToken);

    const weight = hasIntensifier ? 1.5 : 1.0;

    if (hasNegator) {
      // Flip the sentiment
      if (isPositive) {
        negativeScore += weight;
        positiveScore -= weight * 0.5;
      } else if (isNegative) {
        positiveScore += weight;
        negativeScore -= weight * 0.5;
      }
    } else {
      if (isPositive) positiveScore += weight;
      if (isNegative) negativeScore += weight;
    }

    totalWeight += weight;
  }

  if (totalWeight === 0) {
    return { score: 50, category: 'neutral' };
  }

  // Calculate final score: 0 (very negative) to 100 (very positive)
  const netScore = positiveScore - negativeScore;
  const maxPossible = totalWeight;
  const normalized = (netScore / maxPossible + 1) / 2; // maps -1..1 to 0..1
  const finalScore = Math.round(Math.max(0, Math.min(100, normalized * 100)));

  let category: SentimentCategory;
  if (finalScore >= 65) category = 'positive';
  else if (finalScore >= 35) category = 'neutral';
  else category = 'negative';

  return { score: finalScore, category };
}

export function getSentimentColor(category: SentimentCategory): string {
  switch (category) {
    case 'positive': return '#22c55e';
    case 'neutral': return '#f97316';
    case 'negative': return '#f43f5e';
  }
}

export function getSentimentBgClass(category: SentimentCategory): string {
  switch (category) {
    case 'positive': return 'bg-mint-100 text-mint-700';
    case 'neutral': return 'bg-warm-100 text-warm-700';
    case 'negative': return 'bg-rose-100 text-rose-700';
  }
}
