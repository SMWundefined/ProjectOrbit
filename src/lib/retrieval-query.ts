// The embedder has no idea who "he" is, or that a bare fragment like
// "chess rating" means *his* chess rating: on this terminal every question
// is about the owner. Measured with all-MiniLM-L6-v2 on the knowledge
// files: "chess rating" 0.22, "his chess rating" 0.32, "<Owner>: chess
// rating" 0.51; genuine off-topic asks stay low even anchored ("<Owner>:
// what is the capital of france" 0.33). So retrieval always sees the
// question anchored to the owner; the LLM still sees the visitor's words.

export function retrievalQuery(query: string, owner: string): string {
  const expanded = query
    .replace(/\b(he|him|himself)\b/gi, owner)
    .replace(/\bhis\b/gi, `${owner}'s`);
  const named = new RegExp(`\\b${owner.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
  return named.test(expanded) ? expanded : `${owner}: ${expanded}`;
}
