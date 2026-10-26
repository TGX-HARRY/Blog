// models/commentModel.js
// In‑memory Comment store and helpers (mock)

const comments = [
  {
    id: 'comm-1',
    postId: 'post-1',
    userId: 'user-reader',
    parentId: null,
    body: 'The explanation of Linux zero-copy with sendfile() vs application buffers is one of the clearest writeups I have read. Do you have benchmark comparisons against DPDK or io_uring for kernel-bypass architectures?',
    isApproved: true,
    status: 'approved',
    createdAt: '2026-10-21T08:30:00.000Z',
    updatedAt: '2026-10-21T08:30:00.000Z',
  },
  {
    id: 'comm-2',
    postId: 'post-1',
    userId: 'user-author-1',
    parentId: 'comm-1', // Nested reply!
    body: 'Great question Jordan! io_uring is indeed the frontier here. For standard socket relays, sendfile() gives 80% of the benefit with virtually zero setup complexity, but in our next post we are benchmarking io_uring fixed-buffer rings.',
    isApproved: true,
    status: 'approved',
    createdAt: '2026-10-21T09:45:00.000Z',
    updatedAt: '2026-10-21T09:45:00.000Z',
  },
  {
    id: 'comm-3',
    postId: 'post-1',
    userId: 'user-reader-2',
    parentId: null,
    body: 'Really enjoyed the Rust code sample. The 4-byte big-endian framing is clean and straightforward.',
    isApproved: true,
    status: 'approved',
    createdAt: '2026-10-22T14:10:00.000Z',
    updatedAt: '2026-10-22T14:10:00.000Z',
  },
  {
    id: 'comm-4',
    postId: 'post-2',
    userId: 'user-reader',
    parentId: null,
    body: 'The distinction between linear prompt chains and reflexive loops hits home. In our team, simple chains kept hallucinating parameter types until we forced JSON schema validation on every tool call.',
    isApproved: true,
    status: 'approved',
    createdAt: '2026-10-23T10:15:00.000Z',
    updatedAt: '2026-10-23T10:15:00.000Z',
  },
  {
    id: 'comm-5',
    postId: 'post-2',
    userId: 'user-author-2',
    parentId: 'comm-4', // Nested reply
    body: 'Spot on! Schema validation acts as the immune system of an autonomous agent. Without it, stochastic drift quickly contaminates subsequent reasoning steps.',
    isApproved: true,
    status: 'approved',
    createdAt: '2026-10-23T11:20:00.000Z',
    updatedAt: '2026-10-23T11:20:00.000Z',
  },
  {
    id: 'comm-6',
    postId: 'post-2',
    userId: 'user-reader-3',
    parentId: null,
    body: 'Are you planning to release the benchmark datasets used for testing the agent loops?',
    isApproved: false,
    status: 'pending', // Pending moderation!
    createdAt: '2026-10-24T15:00:00.000Z',
    updatedAt: '2026-10-24T15:00:00.000Z',
  },
  {
    id: 'comm-7',
    postId: 'post-3',
    userId: 'user-reader-2',
    parentId: null,
    body: 'The typography ratio breakdown is pure gold. Switching our design system from 16px jumps to a Major Third scale immediately improved our landing page readability.',
    isApproved: true,
    status: 'approved',
    createdAt: '2026-10-16T12:00:00.000Z',
    updatedAt: '2026-10-16T12:00:00.000Z',
  },
  {
    id: 'comm-8',
    postId: 'post-4',
    userId: 'user-reader',
    parentId: null,
    body: 'High context, low control. As an engineer, having the business why explained makes solving the technical how 10x more rewarding.',
    isApproved: true,
    status: 'approved',
    createdAt: '2026-10-11T17:30:00.000Z',
    updatedAt: '2026-10-11T17:30:00.000Z',
  },
  {
    id: 'comm-9',
    postId: 'post-1',
    userId: 'user-reader-3',
    parentId: null,
    body: 'Spam promotional link removed by moderation filter.',
    isApproved: false,
    status: 'hidden', // Hidden comment!
    createdAt: '2026-10-23T04:12:00.000Z',
    updatedAt: '2026-10-23T04:15:00.000Z',
  }
];


// Find comment by id
const findCommentById = (id) => comments.find((c) => c.id === id);

// Find all approved comments for a post
const getCommentsForPost = (postId) =>
  comments.filter((c) => c.postId === postId && c.isApproved);

module.exports = { comments, findCommentById, getCommentsForPost };
