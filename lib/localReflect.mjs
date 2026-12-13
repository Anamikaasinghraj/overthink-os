const STOPWORDS = new Set([
  'the', 'and', 'for', 'that', 'with', 'this', 'have', 'from', 'they', 'will',
  'what', 'when', 'where', 'about', 'just', 'like', 'keep', 'really', 'very',
  'because', 'would', 'could', 'should', 'into', 'your', 'mine', 'been', 'were',
  'hai', 'hain', 'nahi', 'kya', 'kaise', 'aur', 'bhi', 'mujhe', 'mere', 'mera',
  'main', 'mein', 'toh', 'par', 'kar', 'raha', 'rahi', 'hota', 'hoti', 'yeh', 'woh'
]);

const ACTION_HINTS = /(assignment|presentation|exam|study|project|work|call|reply|message|email|clean|finish|submit|prepare|sleep|rest|talk|ask|kaam|padhai|baat)/i;
const QUESTION_HINTS = /(\?|what if|maybe|could|kya|shayad|pata nahi|not sure|wonder|worried|worry|dar|tension)/i;
const HINDI_HINTS = /\b(hai|hain|nahi|kya|kaise|mujhe|mere|mera|yaar|yrr|karna|hoga|raha|rahi|bahut|thoda|samajh|baat|din|raat|kal|aaj)\b/i;

function splitClauses(text) {
  return text
    .split(/[\n.!?;]+|,+\s+(?=[a-zA-Z])/)
    .map(s => s.trim())
    .filter(Boolean);
}

function pickKeywords(text) {
  const words = text.toLowerCase().match(/[a-z]{3,}/g) || [];
  const unique = [];
  for (const w of words) {
    if (!STOPWORDS.has(w) && !unique.includes(w)) unique.push(w);
    if (unique.length >= 4) break;
  }
  return unique;
}

function summarizeSnippet(clause, max = 96) {
  const clean = clause.replace(/\s+/g, ' ').trim();
  return clean.length <= max ? clean : `${clean.slice(0, max - 1).trimEnd()}…`;
}

function checkSafety(text, isHindi) {
  if (/(kill myself|suicide|end my life|self[- ]?harm|hurt myself|want to die|marna chahta|khudkushi)/i.test(text)) {
    return {
      heading: isHindi ? 'Aapki safety sabse pehle hai' : 'Your safety comes first',
      summary: isHindi
        ? 'Aap abhi kaafi heavy phase se guzar rahe ho sakte hain. Please is waqt akele mat rahiye.'
        : 'It sounds like you may be carrying something very heavy right now. Please do not stay alone with this.',
      cards: [
        {
          title: isHindi ? 'Turant madad lein' : 'Reach out right now',
          text: isHindi
            ? 'Apne kisi bharosemand dost, family member, ya local emergency services se turant baat karein.'
            : 'Contact a trusted friend, family member, or your local emergency services right away.'
        }
      ],
      action: isHindi
        ? 'Abhi kisi trusted insaan ko call ya message karein.'
        : 'Call or message a trusted person or local support service right now.',
      note: 'Local offline mode — not a substitute for human or crisis support.'
    };
  }
  return null;
}

export function buildLocalReflection(modeId, rawText) {
  const text = rawText.trim();
  const isHindi = HINDI_HINTS.test(text);
  const safety = checkSafety(text, isHindi);
  if (safety) return safety;

  const clauses = splitClauses(text);
  const first = summarizeSnippet(clauses[0] || text);
  const second = clauses[1] ? summarizeSnippet(clauses[1]) : '';
  const keywords = pickKeywords(text);
  const topic = keywords.slice(0, 2).join(' & ') || (isHindi ? 'yeh baat' : 'this thought');
  const actionClause = clauses.find(c => ACTION_HINTS.test(c)) || clauses[0] || text;
  const worryClause = clauses.find(c => QUESTION_HINTS.test(c)) || second || first;
  const note = isHindi
    ? 'Local smart mode — bina external API key ke offline bana reflection.'
    : 'Local smart mode — generated offline on your device without an external API key.';

  switch (modeId) {
    case 'court':
      return {
        heading: isHindi ? 'Fact aur kahani ko alag dekhein' : 'Separating facts from assumptions',
        summary: isHindi
          ? `Aapke thought mein "${first}" aur usse juda ek dar dono saath chal rahe hain.`
          : `Your note mixes an observation ("${first}") with an interpretation of what it might mean.`,
        cards: [
          {
            title: isHindi ? 'Jo pakka pata hai' : 'Reported facts',
            text: first
          },
          {
            title: isHindi ? 'Jo dimaag assume kar raha hai' : 'Possible assumption',
            text: second || (isHindi ? `Dimaag "${topic}" ko lekar worst conclusion nikal raha ho sakta hai.` : `Your mind may be filling in the blanks around ${topic}.`)
          },
          {
            title: isHindi ? 'Doosri possibilities' : 'Alternative explanations',
            text: isHindi
              ? 'Ho sakta hai saamne wale ke paas koi unrelated reason ho jo abhi aapko pata nahi hai.'
              : 'Other neutral reasons may exist that have nothing to do with a negative verdict on you.'
          }
        ],
        action: isHindi
          ? 'Sirf confirmed facts likhein aur agle 15 minute ke liye kisi aur kaam par focus karein.'
          : 'Write down only the confirmed facts, then shift attention to one concrete task for 15 minutes.',
        note
      };

    case 'whatif':
      return {
        heading: isHindi ? 'Ek dar ke alawa aur bhi raaste hain' : 'More than one possible path',
        summary: isHindi
          ? `"${first}" par sochte waqt sabse bura outcome hi ekmatra option nahi hai.`
          : `When exploring "${first}", the hardest outcome is not the only plausible path.`,
        cards: [
          {
            title: isHindi ? 'Steady / normal path' : 'A manageable path',
            text: isHindi
              ? `Aap apni preparation ke saath "${topic}" ko step-by-step handle kar lete hain.`
              : `Things go reasonably well, even if a few small bumps come up around ${topic}.`
          },
          {
            title: isHindi ? 'Neutral / mixed path' : 'A neutral middle path',
            text: isHindi
              ? 'Kuch cheezein plan ke hisaab se chalti hain aur kuch thodi slow — par aap adjust kar lete hain.'
              : 'Part of it feels awkward or imperfect, yet you pause, adapt, and keep going.'
          },
          {
            title: isHindi ? 'Agar mushkil aaye bhi' : 'If a hiccup happens',
            text: isHindi
              ? 'Aap ek chhota backup step ya kisi ki help lekar situation recover kar sakte hain.'
              : 'You can lean on simple notes, take a breath, or ask for a moment to reset.'
          }
        ],
        action: isHindi
          ? `Aaj sirf ek chhota step taiyaar karein jo "${summarizeSnippet(actionClause, 50)}" mein madad kare.`
          : `Prepare one tiny fallback step for "${summarizeSnippet(actionClause, 50)}".`,
        note
      };

    case 'unsent':
      return {
        heading: isHindi ? 'Bina bheje bhi dil halka ho sakta hai' : 'Words you can keep safely here',
        summary: isHindi
          ? 'Jo aap mehsoos kar rahe hain woh valid hai; har baat turant bhejna zaroori nahi.'
          : 'Putting your feelings into words already creates space, whether or not you ever send them.',
        cards: [
          {
            title: isHindi ? 'Aap kya kehna chahte hain' : 'Core feeling',
            text: first
          },
          {
            title: isHindi ? 'Optional calm draft' : 'Optional gentle draft',
            text: isHindi
              ? `"Main bas share karna chahta tha ki '${summarizeSnippet(first, 64)}' ne mujhe thoda affect kiya. Jab sahi lage tab baat kar sakte hain."`
              : `"I wanted to share honestly that '${summarizeSnippet(first, 64)}' weighed on me. No rush—just wanted to put it clearly."`
          }
        ],
        action: isHindi
          ? 'Is draft ko abhi private rehne dein; kal shaant mann se decide karein ki bhejna hai ya nahi.'
          : 'Keep this draft private for now and revisit it later with fresh eyes.',
        note
      };

    case 'night':
      return {
        heading: isHindi ? 'Aaj raat sab solve karna zaroori nahi' : 'Tomorrow can hold the rest',
        summary: isHindi
          ? `Raat ke waqt "${first}" zyada bada lag sakta hai. Abhi sirf aaram zaroori hai.`
          : `Late at night, "${first}" tends to feel heavier than it looks in daylight.`,
        cards: [
          {
            title: isHindi ? 'Kal par chhodein' : 'Set down for tomorrow',
            text: summarizeSnippet(worryClause)
          },
          {
            title: isHindi ? 'Abhi ke liye' : 'Right now',
            text: isHindi
              ? 'Phone screen thodi door rakhein, paani piyein, aur 3 lambi saansein lein.'
              : 'Dim the screen, sip some water, and let your shoulders drop for three slow breaths.'
          }
        ],
        action: isHindi
          ? 'Kal subah ke liye ek short note chhod kar ab aaram karein.'
          : 'Leave one short reminder for tomorrow morning and give yourself permission to rest.',
        note
      };

    case 'ram':
      return {
        heading: isHindi ? 'Dimag ke open tabs sort karein' : 'Sorting the open mental tabs',
        summary: isHindi
          ? `Aapke paas ${clauses.length || 1} alag cheezein chal rahi hain—sab ek saath karne ki zaroorat nahi.`
          : `You have ${clauses.length || 1} competing thread(s) active; only one needs attention right now.`,
        cards: [
          {
            title: isHindi ? 'Abhi karein (10 min)' : 'Do now (10 min)',
            text: summarizeSnippet(actionClause)
          },
          {
            title: isHindi ? 'Baad mein schedule karein' : 'Schedule for later',
            text: second || (isHindi ? 'Baaki bachi cheezein kal ya agle slot mein rakhein.' : 'Park secondary items in a single reminder for later today.')
          },
          {
            title: isHindi ? 'Control se bahar' : 'Outside immediate control',
            text: isHindi
              ? 'Outcomes ya doosron ke reactions par abhi energy kharch karna rok sakte hain.'
              : 'Final outcomes or other people’s reactions cannot be forced right now.'
          }
        ],
        action: isHindi
          ? `Sirf "${summarizeSnippet(actionClause, 52)}" par 10 minute ka timer lagayein.`
          : `Pick "${summarizeSnippet(actionClause, 52)}" and work on it for 10 minutes.`,
        note
      };

    case 'release':
      return {
        heading: isHindi ? 'Thought ko acknowledge karke aage badhein' : 'Make space around the thought',
        summary: isHindi
          ? 'Kisi baat ka baar-baar yaad aana normal hai; uske saath ulajhna zaroori nahi.'
          : 'Noticing a lingering thought without replaying it again gives you room to breathe.',
        cards: [
          {
            title: isHindi ? 'Jo mann mein tha' : 'What showed up',
            text: first
          },
          {
            title: isHindi ? 'Ek halka nazariya' : 'Acceptance reframe',
            text: isHindi
              ? 'Yeh sirf ek guzarta hua khayal hai, koi permanent sach ya aadesh nahi.'
              : 'A thought can pass through your awareness without needing another round of debate.'
          }
        ],
        action: isHindi
          ? 'Chahein to "Release locally" dabakar screen clear karein aur paani peekar uthein.'
          : 'If it helps, use "Release locally" to clear the screen and switch to a grounding activity.',
        note
      };

    case 'future':
      return {
        heading: isHindi ? 'Future self ki taraf se ek imagined note' : 'An imagined note from future you',
        summary: isHindi
          ? 'Yeh ek kalpanik supportive perspective hai—koi prediction nahi.'
          : 'This is a gentle, imagined perspective rather than a prediction.',
        cards: [
          {
            title: isHindi ? 'Dear present me' : 'Dear present me',
            text: isHindi
              ? `Mujhe yaad hai jab "${summarizeSnippet(first, 64)}" itna heavy lag raha tha. Aaj ke din mein poori life figure out karna zaroori nahi tha—bas ek chhota kadam kaafi tha.`
              : `I remember how heavy "${summarizeSnippet(first, 64)}" felt. You did not need all the answers in one night—taking one small honest step was enough.`
          }
        ],
        action: isHindi
          ? 'Aaj khud ke saath waisa hi narm behave karein jaise ek ache dost ke saath karte.'
          : 'Take one small, kind step today without demanding certainty about the whole timeline.',
        note
      };

    case 'reality':
      return {
        heading: isHindi ? 'Sach aur kahaani mein farq dekhein' : 'Checking facts vs. stories',
        summary: isHindi
          ? `"${first}" ke peeche kuch thos baatein hain aur kuch aisi cheezein jo abhi clear nahi hain.`
          : `Around "${first}", some pieces are observable facts while others remain unknown.`,
        cards: [
          {
            title: isHindi ? 'Observed fact' : 'Reported fact',
            text: first
          },
          {
            title: isHindi ? 'Possible story' : 'Possible assumption',
            text: second || (isHindi ? `Is baat ko lekar "${topic}" par ek negative story ban rahi ho sakti hai.` : `An assumption may be forming around ${topic}.`)
          },
          {
            title: isHindi ? 'Jo abhi unknown hai' : 'What is unknown',
            text: isHindi
              ? 'Doosre logon ka mood, unki apni tension, ya poora context abhi pata nahi hai.'
              : 'Other people’s private context, mood, or unstated reasons are not yet known.'
          }
        ],
        action: isHindi
          ? 'Guess karne ke bajay ek clear, seedha step ya kaam chunein jo aapke haath mein hai.'
          : 'Focus on one concrete action in your control rather than guessing missing details.',
        note
      };

    case 'dump':
    default:
      return {
        heading: isHindi ? 'Bikhre khayalon ko chhote hisson mein baantein' : 'Untangling the pile into smaller pieces',
        summary: isHindi
          ? `Aapne ${clauses.length || 1} mukhya baat(ein) likhi hain—inko ek-ek karke dekha ja sakta hai.`
          : `Your thoughts touch on ${clauses.length || 1} thread(s); breaking them apart makes them lighter to hold.`,
        cards: [
          {
            title: isHindi ? 'Main baat' : 'Front of mind',
            text: first
          },
          {
            title: isHindi ? 'Jo clear nahi hai' : 'Uncertainty / noise',
            text: second || summarizeSnippet(worryClause)
          },
          {
            title: isHindi ? 'Agla chhota kadam' : 'Manageable focus',
            text: summarizeSnippet(actionClause)
          }
        ],
        action: isHindi
          ? `Abhi ke liye sirf "${summarizeSnippet(actionClause, 52)}" par 10 minute dhyan dein.`
          : `Start with "${summarizeSnippet(actionClause, 52)}" for just ten minutes.`,
        note
      };
  }
}
