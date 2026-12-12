const STOP = new Set([
  "about", "after", "again", "also", "are", "because", "bedrock", "but", "can",
  "did", "does", "doesnt", "dont", "edition", "for", "get", "how", "have", "help",
  "make", "minecraft", "mine", "not", "nothing", "now", "out", "please", "still",
  "farm", "farms", "use", "why",
  "that", "their", "them", "there", "these", "this", "what", "when", "where", "which",
  "with", "work", "working", "would", "your", "java", "level", "version",
]);

function words(value) {
  return String(value).toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/)
    .filter((word) => word.length >= 3 && !STOP.has(word));
}

function topics(value) {
  const text = String(value).toLowerCase();
  const found = new Set(words(text));
  if (/\b(gold|piglins?|zombified piglins?)\b/.test(text)) found.add("gold-farm");
  if (/\b(net[h]?er portals?|portal lights?|portal cycle)\b/.test(text)) found.add("gold-farm");
  if (/\b(shulkers?|teleport)\b/.test(text)) found.add("shulker");
  if (/\b(schematics?|litematica)\b/.test(text)) found.add("schematic");
  if (/\b(villagers?|breeding|trading)\b/.test(text)) found.add("villager");
  return found;
}

function looksLikeFollowUp(question) {
  return /^(?:it\b|its\b|that\b|this\b|the portal\b|the farm\b|my farm\b|what about\b|yes\b|no\b|but\b|still\b|why (?:is|are) (?:it|they) not spaw(?:n|ing|ning)\b|(?:i\s+)?(?:built|made|placed|put|moved|set|tried)\s+(?:it|the farm)\b|y\s*(?:is\b|[=:])|biome\s*(?:is\b|[=:])|fire spreads?\s*(?:is\b|[=:])|simulation distance\s*(?:is\b|[=:]))/i.test(question.trim());
}

function relevantHistory(question, history, now = Date.now()) {
  const current = topics(question);
  const scored = history.map((row, index) => {
    const previous = topics(row.question);
    const overlap = [...current].filter((word) => previous.has(word)).length;
    return { row, index, overlap };
  }).filter((item) => item.overlap > 0)
    .sort((a, b) => b.overlap - a.overlap || b.index - a.index)
    .slice(0, 3).map((item) => item.row);
  if (scored.length) return scored;
  const last = history.at(-1);
  if (last && looksLikeFollowUp(question) && now - last.created_at <= 60 * 60 * 1000)
    return [last];
  return [];
}

module.exports = { relevantHistory, looksLikeFollowUp };
