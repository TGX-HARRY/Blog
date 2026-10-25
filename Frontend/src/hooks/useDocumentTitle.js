import { useEffect } from 'react';

/**
 * Custom hook to update document title and meta description dynamically
 * @param {string} title
 * @param {string} description
 */
export function useDocumentTitle(title, description = '') {
  useEffect(() => {
    const prevTitle = document.title;
    if (title) {
      document.title = `${title} — InkSpace`;
    }

    if (description) {
      let metaDesc = document.querySelector('meta[name="description"]');
      if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.name = 'description';
        document.head.appendChild(metaDesc);
      }
      metaDesc.setAttribute('content', description);
    }

    return () => {
      document.title = prevTitle;
    };
  }, [title, description]);
}
