// models/userModel.js
// In‑memory User store and helper functions (mock)

const { v4: uuidv4 } = require('uuid');

// Mock user array
const users = [
  {
    id: 'user-admin',
    name: 'Elena Rostova',
    email: 'admin@inkspace.dev',
    role: 'admin',
    bio: 'Founding editor at InkSpace. Former engineering director writing about distributed systems, software philosophy, and developer culture.',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
    socialLinks: {
      twitter: 'https://twitter.com/elenarostova',
      github: 'https://github.com/elenarostova',
      linkedin: 'https://linkedin.com/in/elenarostova',
      website: 'https://inkspace.dev',
    },
    status: 'active',
    createdAt: '2025-01-10T09:00:00.000Z',
  },
  {
    id: 'user-author-1',
    name: 'Marcus Chen',
    email: 'marcus@inkspace.dev',
    role: 'author',
    bio: 'Principal Systems Architect & Open-Source Contributor. Obsessed with high-throughput backend design, Rust, and compiler internals.',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
    socialLinks: {
      twitter: 'https://twitter.com/marcuschen_dev',
      github: 'https://github.com/marcuschen',
      linkedin: 'https://linkedin.com/in/marcuschen',
      website: 'https://marcuschen.tech',
    },
    status: 'active',
    createdAt: '2025-02-14T11:20:00.000Z',
  },
  {
    id: 'user-author-2',
    name: 'Dr. Sarah Lindqvist',
    email: 'sarah@inkspace.dev',
    role: 'author',
    bio: 'Staff AI Researcher. Exploring neural architectures, agentic reasoning loops, and human-in-the-loop interfaces.',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
    socialLinks: {
      twitter: 'https://twitter.com/drsarahlindqvist',
      github: 'https://github.com/sarahlindqvist',
      linkedin: 'https://linkedin.com/in/sarahlindqvist',
      website: 'https://lindqvist-ai.org',
    },
    status: 'active',
    createdAt: '2025-03-01T14:45:00.000Z',
  },
  {
    id: 'user-author-3',
    name: 'Devon Vance',
    email: 'devon@inkspace.dev',
    role: 'author',
    bio: 'Staff Product Designer & Design Engineer. Bridging typography, micro-interactions, and accessibility in modern browser experiences.',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
    socialLinks: {
      twitter: 'https://twitter.com/devonvance',
      github: 'https://github.com/devonvance',
      linkedin: 'https://linkedin.com/in/devonvance',
      website: 'https://devonvance.design',
    },
    status: 'active',
    createdAt: '2025-04-12T08:30:00.000Z',
  },
  {
    id: 'user-reader',
    name: 'Jordan Miller',
    email: 'reader@inkspace.dev',
    role: 'reader',
    bio: 'Curious full-stack engineer and avid reader exploring modern web technologies, AI workflows, and software craft.',
    avatarUrl: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=300&q=80',
    socialLinks: {
      twitter: 'https://twitter.com/jordanmiller_dev',
      github: 'https://github.com/jordanmiller',
      linkedin: 'https://linkedin.com/in/jordanmiller',
      website: '',
    },
    status: 'active',
    createdAt: '2025-05-18T16:10:00.000Z',
  },
  {
    id: 'user-reader-2',
    name: 'Chloe Takahashi',
    email: 'chloe@example.com',
    role: 'reader',
    bio: 'Junior frontend developer passionate about UI design and React component libraries.',
    avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=300&q=80',
    socialLinks: {},
    status: 'active',
    createdAt: '2025-06-20T10:15:00.000Z',
  },
  {
    id: 'user-reader-3',
    name: 'Tariq Al-Mansoor',
    email: 'tariq@example.com',
    role: 'reader',
    bio: 'Cloud infra engineer and Kubernetes enthusiast.',
    avatarUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=300&q=80',
    socialLinks: {},
    status: 'inactive',
    createdAt: '2025-07-02T12:00:00.000Z',
  }
];


const findUser = (id) => users.find((u) => u.id === id);

module.exports = { users, findUser };
