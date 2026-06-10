import type { CheckInLog } from '../types';

// --- Chatbot Service ---
// FastAPI: POST /api/chatbot/message
// Currently implements rule-based responses locally.
// When FastAPI is integrated, replace generateResponse() with an API call
// that sends the message + context to the backend for AI-powered responses.

export function generateChatResponse(message: string, logs: CheckInLog[]): string {
  const latest = logs[0];
  const lower = message.toLowerCase();

  if (lower.includes('recovery') || lower.includes('score')) {
    if (latest) {
      return `Your latest recovery score is ${Math.round(latest.recovery_score)}%. ${
        latest.recovery_score >= 70
          ? "That's great progress! You're showing strong recovery indicators."
          : latest.recovery_score >= 40
            ? "You're making progress, but there's room for improvement. Would you like to explore wellness recommendations?"
            : "Your recovery score indicates you may benefit from additional support. I recommend reaching out to your healthcare provider."
      }`;
    }
    return "You haven't completed a check-in yet. Would you like to start one? Regular check-ins help track your recovery progress.";
  }

  if (lower.includes('sleep') || lower.includes('insomnia') || lower.includes('tired') || lower.includes('exhausted')) {
    if (latest && latest.q_trouble_sleeping !== 'No') {
      return `I noticed your sleep-related responses have indicated difficulties during recent check-ins. Here are some recommendations:\n\n1. Keep a consistent bedtime routine\n2. Dim lights 1 hour before sleep\n3. Try the 4-7-8 breathing exercise in the Wellness Hub\n4. Avoid screens before bedtime\n5. Consider a warm bath before sleep\n\nWould you like to review the sleep recovery recommendations in the Wellness Hub?`;
    }
    return "Sleep is crucial for postpartum recovery. Here are some tips:\n\n1. Sleep when your baby sleeps\n2. Keep your bedroom cool and dark\n3. Limit caffeine after noon\n4. Try relaxation techniques before bed\n\nVisit the Wellness Hub for guided sleep meditations!";
  }

  if (lower.includes('anxious') || lower.includes('anxiety') || lower.includes('worry')) {
    if (latest && latest.q_anxious === 'Yes') {
      return `I see anxiety has been a concern in your recent check-ins. Here's what might help:\n\n1. Practice the box breathing technique (4-4-4-4)\n2. Ground yourself using the 5-4-3-2-1 technique\n3. Talk to your guardian about how you're feeling\n4. Consider journaling your worries\n\nRemember, seeking help is a sign of strength, not weakness.`;
    }
    return "Anxiety during the postpartum period is common and manageable. Try these:\n\n1. Deep breathing exercises\n2. Mindfulness meditation\n3. Regular gentle exercise\n4. Connecting with other mothers\n\nIf anxiety persists, please consider speaking with a healthcare provider.";
  }

  if (lower.includes('wellness') || lower.includes('tips') || lower.includes('advice')) {
    const risk = latest?.risk_level ?? 'low';
    if (risk === 'high') {
      return "Based on your recent check-ins, I recommend:\n\n1. Reach out to a professional counselor\n2. Practice grounding exercises\n3. Connect with your guardian for support\n4. Try guided meditation sessions\n\nPlease visit the Wellness Hub for detailed recommendations tailored to your needs.";
    }
    if (risk === 'moderate') {
      return "Here are some wellness tips for you:\n\n1. Practice breathing exercises daily\n2. Prioritize sleep hygiene\n3. Try progressive muscle relaxation\n4. Stay hydrated and eat nourishing meals\n5. Take short walks outdoors\n\nVisit the Wellness Hub for personalized activities!";
    }
    return "Great news - you're doing well! Keep up with:\n\n1. Daily positive affirmations\n2. Staying connected with loved ones\n3. Gentle exercise and outdoor time\n4. Maintaining a healthy routine\n5. Celebrating small wins\n\nContinue your daily check-ins to track your progress!";
  }

  if (lower.includes('nutrition') || lower.includes('food') || lower.includes('eat') || lower.includes('diet')) {
    return "Nutrition is vital for postpartum recovery:\n\n1. Iron-rich foods: spinach, lentils, lean red meat\n2. Omega-3: salmon, walnuts, flaxseeds\n3. Calcium: yogurt, cheese, fortified milk\n4. Protein: eggs, beans, chicken\n5. Stay hydrated - aim for 8 glasses of water daily\n\nIf breastfeeding, you may need extra calories. Visit the Wellness Hub for nutrition tracking!";
  }

  if (lower.includes('mood') || lower.includes('history') || lower.includes('trend')) {
    if (logs.length > 0) {
      const avgRecovery = Math.round(logs.reduce((s, l) => s + l.recovery_score, 0) / logs.length);
      const trend = logs.length >= 2
        ? (logs[0].recovery_score > logs[1].recovery_score ? 'improving' : logs[0].recovery_score < logs[1].recovery_score ? 'declining' : 'stable')
        : 'stable';
      return `Based on your ${logs.length} check-in${logs.length > 1 ? 's' : ''}:\n\n- Average recovery score: ${avgRecovery}%\n- Mood trend: ${trend}\n- Latest risk level: ${logs[0].risk_level}\n\nVisit the Analytics page for detailed charts and trends.`;
    }
    return "No mood history available yet. Start completing daily check-ins to build your mood tracking data. Each check-in helps me understand your emotional patterns better.";
  }

  if (lower.includes('bond') || lower.includes('baby')) {
    if (latest && latest.q_bonding !== 'No') {
      return `Bonding with your baby can sometimes feel challenging, and that's completely normal. Here are some suggestions:\n\n1. Skin-to-skin contact time\n2. Talk or sing to your baby during feedings\n3. Gentle baby massage\n4. Eye contact during interactions\n5. Take photos of moments together\n\nIf bonding difficulties persist, please talk to your healthcare provider. This is common and treatable.`;
    }
    return "Bonding with your baby is a journey that unfolds at its own pace. Tips:\n\n1. Spend skin-to-skin time daily\n2. Respond to your baby's cues\n3. Talk and sing to your baby\n4. Practice gentle massage\n5. Be patient with yourself\n\nRemember, bonding isn't always instant, and that's okay!";
  }

  if (lower.includes('sad') || lower.includes('depress') || lower.includes('cry') || lower.includes('tearful')) {
    return "Feeling sad or tearful during the postpartum period is common, but you don't have to face it alone:\n\n1. It's okay to cry - let your emotions out\n2. Talk to someone you trust about how you feel\n3. Practice self-compassion - you're doing your best\n4. Try journaling your feelings\n5. If sadness persists, reach out to a professional\n\nYour guardian is there to support you. Would you like tips for starting that conversation?";
  }

  return `I'm here to support you on your recovery journey. I can help with:\n\n- Recovery score updates\n- Wellness recommendations\n- Sleep guidance\n- Nutrition advice\n- Mood history review\n- Emotional support\n\nHow can I help you today? You can also use the quick actions below for common requests.`;
}
