export type FaqEntry = { question: string; answer: string };

export function plainFaq(faq: readonly FaqEntry[]): FaqEntry[] {
  return faq.map(({ question, answer }) => ({
    question,
    answer: answer.replaceAll("`", ""),
  }));
}
