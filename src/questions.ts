export type Mode = 'vocab' | 'grammar' | 'daily'

export interface Question {
  instruction: string
  prompt: string
  options: string[]
  correct: number
}

const vocabulary: Question[] = [
  { instruction: 'Choose the closest meaning', prompt: 'Candid', options: ['Frank', 'Cautious', 'Cheerful', 'Silent'], correct: 0 },
  { instruction: 'Choose the opposite', prompt: 'Scarce', options: ['Fragile', 'Abundant', 'Obscure', 'Costly'], correct: 1 },
  { instruction: 'Choose the closest meaning', prompt: 'Meticulous', options: ['Easily bored', 'Unusually fast', 'Very careful', 'Hard to please'], correct: 2 },
  { instruction: 'Choose the closest meaning', prompt: 'Brief', options: ['Dense', 'Faint', 'Mild', 'Short'], correct: 3 },
  { instruction: 'Choose the opposite', prompt: 'Reluctant', options: ['Eager', 'Quiet', 'Anxious', 'Stubborn'], correct: 0 },
  { instruction: 'Choose the closest meaning', prompt: 'Plausible', options: ['Certain', 'Believable', 'Ordinary', 'Confusing'], correct: 1 },
  { instruction: 'Choose the opposite', prompt: 'Expand', options: ['Explain', 'Stretch', 'Shrink', 'Repeat'], correct: 2 },
  { instruction: 'Choose the closest meaning', prompt: 'Lucid', options: ['Lively', 'Brief', 'Loud', 'Clear'], correct: 3 },
  { instruction: 'Choose the closest meaning', prompt: 'Relentless', options: ['Unceasing', 'Careless', 'Unexpected', 'Generous'], correct: 0 },
  { instruction: 'Choose the opposite', prompt: 'Rigid', options: ['Precise', 'Flexible', 'Rounded', 'Solid'], correct: 1 },
  { instruction: 'Choose the closest meaning', prompt: 'Vague', options: ['Strict', 'Bold', 'Unclear', 'Detailed'], correct: 2 },
  { instruction: 'Choose the closest meaning', prompt: 'Thrive', options: ['Appear', 'Pause', 'Struggle', 'Flourish'], correct: 3 },
]

const grammar: Question[] = [
  { instruction: 'Complete the sentence', prompt: 'If I ___ known, I would have helped.', options: ['have', 'had', 'has', 'would'], correct: 1 },
  { instruction: 'Complete the sentence', prompt: 'She is interested ___ astronomy.', options: ['at', 'on', 'with', 'in'], correct: 3 },
  { instruction: 'Complete the sentence', prompt: 'The keys on the counter ___ mine.', options: ['are', 'is', 'was', 'has been'], correct: 0 },
  { instruction: 'Complete the sentence', prompt: 'We’ve lived here ___ 2021.', options: ['for', 'during', 'since', 'until'], correct: 2 },
  { instruction: 'Complete the sentence', prompt: 'I wish I ___ how to swim.', options: ['know', 'knew', 'knowing', 'have knew'], correct: 1 },
  { instruction: 'Complete the sentence', prompt: 'Neither answer ___ correct.', options: ['are', 'were', 'have been', 'is'], correct: 3 },
  { instruction: 'Complete the sentence', prompt: 'My sister speaks more ___ than I do.', options: ['quietly', 'quiet', 'quieter', 'quietest'], correct: 0 },
  { instruction: 'Complete the sentence', prompt: 'There are ___ chairs than we need.', options: ['less', 'little', 'fewer', 'much'], correct: 2 },
  { instruction: 'Complete the sentence', prompt: 'Ravi bought ___ umbrella.', options: ['a', 'an', 'any', 'many'], correct: 1 },
  { instruction: 'Complete the sentence', prompt: 'She avoided ___ the question.', options: ['to answer', 'answer', 'answered', 'answering'], correct: 3 },
  { instruction: 'Complete the sentence', prompt: 'Please hand the forms to Maya and ___.', options: ['me', 'I', 'my', 'mine'], correct: 0 },
  { instruction: 'Complete the sentence', prompt: 'By the time we arrived, the train ___.', options: ['has left', 'would leaving', 'had left', 'has leave'], correct: 2 },
]

export function makeRound(mode: Mode, date: string): Question[] {
  const bank = mode === 'daily' ? [...vocabulary, ...grammar] : mode === 'vocab' ? vocabulary : grammar
  const round = [...bank]
  let seed = Number(date.replaceAll('-', ''))
  const random = mode === 'daily' ? () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 2 ** 32
  } : Math.random

  for (let i = round.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[round[i], round[j]] = [round[j], round[i]]
  }
  return round.slice(0, 10)
}
