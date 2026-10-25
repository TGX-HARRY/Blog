import DOMPurify from 'dompurify';
import { slugify } from './slugify';

/**
 * Extracts headings (h2, h3) from markdown content for Table of Contents
 * @param {string} markdown
 * @returns {Array<{ id: string, text: string, level: number }>}
 */
export function extractHeadings(markdown = '') {
  if (!markdown) return [];

  const headingRegex = /^(#{2,3})\s+(.+)$/gm;
  const headings = [];
  let match;

  while ((match = headingRegex.exec(markdown)) !== null) {
    const level = match[1].length; // 2 for ##, 3 for ###
    const rawText = match[2].trim();
    // Remove links, bold, code format from heading text
    const cleanText = rawText
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/[*_`]/g, '')
      .trim();

    const id = slugify(cleanText);

    headings.push({
      id,
      text: cleanText,
      level,
    });
  }

  return headings;
}

/**
 * Sanitizes an HTML string with DOMPurify
 * @param {string} dirtyHtml
 * @returns {string}
 */
export function sanitizeHtml(dirtyHtml) {
  if (!dirtyHtml) return '';
  return DOMPurify.sanitize(dirtyHtml, {
    USE_PROFILES: { html: true },
    ADD_ATTR: ['target', 'rel', 'id', 'class'],
  });
}
