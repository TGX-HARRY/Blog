import { SEED_USERS } from '../data/seedUsers';
import { SEED_POSTS } from '../data/seedPosts';
import { SEED_COMMENTS } from '../data/seedComments';

const STORAGE_KEYS = {
  USERS: 'inkspace_users_v1',
  POSTS: 'inkspace_posts_v1',
  COMMENTS: 'inkspace_comments_v1',
  AUTH_USER: 'inkspace_auth_user_v1',
  SITE_SETTINGS: 'inkspace_settings_v1',
};

const DEFAULT_SETTINGS = {
  siteName: 'InkSpace',
  siteTagline: 'Modern Editorial & Developer Publication',
  siteDescription: 'A curated publication platform for thoughtful software engineers, designers, and innovators.',
  allowRegistrations: true,
  postsPerPage: 6,
  enableAutoSave: true,
};

export const storageService = {
  /**
   * Initializes local storage with seed data if not already present
   */
  init() {
    try {
      if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(SEED_USERS));
      }
      if (!localStorage.getItem(STORAGE_KEYS.POSTS)) {
        localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(SEED_POSTS));
      }
      if (!localStorage.getItem(STORAGE_KEYS.COMMENTS)) {
        localStorage.setItem(STORAGE_KEYS.COMMENTS, JSON.stringify(SEED_COMMENTS));
      }
      if (!localStorage.getItem(STORAGE_KEYS.SITE_SETTINGS)) {
        localStorage.setItem(STORAGE_KEYS.SITE_SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
      }
      // If no auth user is selected, default to the reader demo user for immediate browsing
      if (!localStorage.getItem(STORAGE_KEYS.AUTH_USER)) {
        localStorage.setItem(STORAGE_KEYS.AUTH_USER, JSON.stringify(SEED_USERS[4])); // Jordan Miller (reader)
      }
    } catch (e) {
      console.error('Failed to initialize local storage', e);
    }
  },

  /**
   * Reset all data back to original seed datasets
   */
  resetAll() {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(SEED_USERS));
    localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(SEED_POSTS));
    localStorage.setItem(STORAGE_KEYS.COMMENTS, JSON.stringify(SEED_COMMENTS));
    localStorage.setItem(STORAGE_KEYS.SITE_SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
    localStorage.setItem(STORAGE_KEYS.AUTH_USER, JSON.stringify(SEED_USERS[0])); // Reset to admin
    window.location.reload();
  },

  get(key) {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (e) {
      console.error(`Error reading ${key} from localStorage`, e);
      return null;
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error(`Error writing ${key} to localStorage`, e);
    }
  },

  KEYS: STORAGE_KEYS,
};
