/**
 * Calculates estimated reading time and word count for content
 * @param {string} content
 * @param {number} wordsPerMinute
 * @returns {{ text: string, minutes: number, words: number }}
 */
export function calculateReadingTime(content = '', wordsPerMinute = 200) {
  if (!content || typeof content !== 'string') {
    return { text: '1 min read', minutes: 1, words: 0 };
  }

  // Strip markdown tags and special chars to count words accurately
  const cleanText = content
    .replace(/[#*`~_>[\]()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const words = cleanText ? cleanText.split(/\s+/).filter(Boolean).length : 0;
  const minutes = Math.max(1, Math.ceil(words / wordsPerMinute));

  return {
    text: `${minutes} min read`,
    minutes,
    words,
  };
}
