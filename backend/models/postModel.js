// models/postModel.js
// In‑memory Post store

const { v4: uuidv4 } = require('uuid');

const posts = [
  {
    id: 'post-1',
    authorId: 'user-author-1',
    title: 'The Architecture of Modern High-Throughput Event Streaming Systems',
    slug: 'architecture-of-modern-high-throughput-event-streaming-systems',
    excerpt: 'A comprehensive deep dive into zero-copy I/O, partitioned log semantics, and how distributed commit logs achieve sub-millisecond tail latencies at millions of events per second.',
    categories: ['Technology', 'Web Development'],
    tags: ['Distributed Systems', 'Architecture', 'Performance', 'Rust', 'Backend'],
    coverUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80',
    status: 'published',
    publishedAt: '2026-10-20T10:00:00.000Z',
    scheduledAt: null,
    views: 4820,
    likes: ['user-reader', 'user-author-2', 'user-reader-2'],
    bookmarks: ['user-reader'],
    featured: true,
    seoTitle: 'Architecture of Modern High-Throughput Event Streaming Systems | InkSpace',
    seoDescription: 'Zero-copy I/O and partitioned log semantics explained for backend architects.',
    createdAt: '2026-10-18T08:15:00.000Z',
    updatedAt: '2026-10-20T10:00:00.000Z',
    content: `## The Evolution of the Distributed Commit Log

In high-concurrency systems, the database is often the first bottleneck. Traditional relational databases rely on table-level and row-level locks, two-phase commits (2PC), and complex B-Tree balance operations that degrade under write-heavy workloads.

Modern event streaming architectures inverted this paradigm by adopting the append-only commit log. By treating data as an immutable sequence of events ordered by offset, disk access shifts from random seeks to sequential writes.

> "A distributed log is not merely a transport pipeline; it is the single source of truth from which all derived materializations flow."

### Key Principles of Sequential Log Storage

The storage engine relies heavily on three core operating system mechanics:

1. **Page Cache Utilization:** Utilizing OS page cache rather than application-space memory buffers avoids double-buffering and GC pauses.
2. **Zero-Copy Data Transfer:** Linux's \`sendfile()\` system call transfers bytes directly from kernel page cache to socket buffers without passing through user space.
3. **Partitioned Parallelism:** Horizontally scaling across consumer groups by distributing partitions among brokers.

\`\`\`rust
// Example: Minimal zero-copy append loop in modern Rust
pub struct PartitionLog {
    file: std::fs::File,
    current_offset: u64,
}

impl PartitionLog {
    pub fn append_record(&mut self, payload: &[u8]) -> std::io::Result<u64> {
        let length = payload.len() as u32;
        // Prefix with 4-byte big-endian framing
        self.file.write_all(&length.to_be_bytes())?;
        self.file.write_all(payload)?;
        
        let assigned_offset = self.current_offset;
        self.current_offset += 1;
        Ok(assigned_offset)
    }
}
\`\`\`

### Latency Profiles Across Workload Classes

| Workload Type | P50 Latency | P99 Latency | Max Throughput |
| :--- | :--- | :--- | :--- |
| In-Memory Batching | 0.42 ms | 1.85 ms | 1,200,000 evt/s |
| Immediate Disk Fsync | 3.10 ms | 14.2 ms | 85,000 evt/s |
| Zero-Copy Network Relay | 0.85 ms | 4.10 ms | 850,000 evt/s |

### Designing for Fault Tolerance

When building distributed partitions, consistency is guaranteed through quorum consensus. Every partition elects a leader broker while replica nodes pull incremental log segments. If a partition leader fails, the cluster controller promotes the most up-to-date in-sync replica (ISR).

By embracing immutable storage, modern engineering teams ensure zero data loss while sustaining blistering throughput.`
  },
  {
    id: 'post-2',
    authorId: 'user-author-2',
    title: 'Autonomous AI Agents: Beyond Simple Prompt Chains to Grounded Action Loops',
    slug: 'autonomous-ai-agents-beyond-prompt-chains-to-grounded-action-loops',
    excerpt: 'Why linear LLM pipelines fail in production, and how reflexive planning loops, stateful scratchpads, and deterministic tool schemas unlock truly dependable AI subagents.',
    categories: ['Artificial Intelligence', 'Technology'],
    tags: ['AI Agents', 'LLM', 'Machine Learning', 'Autonomous Systems'],
    coverUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
    status: 'published',
    publishedAt: '2026-10-22T14:30:00.000Z',
    scheduledAt: null,
    views: 3910,
    likes: ['user-reader', 'user-author-1'],
    bookmarks: ['user-reader', 'user-author-3'],
    featured: true,
    seoTitle: 'Autonomous AI Agents: Grounded Action Loops | InkSpace',
    seoDescription: 'Explore reflexive planning, scratchpads, and deterministic tool architectures in autonomous agent development.',
    createdAt: '2026-10-21T11:00:00.000Z',
    updatedAt: '2026-10-22T14:30:00.000Z',
    content: `## The Mirage of Single-Shot Prompting

When Large Language Models (LLMs) were first integrated into developer tools, workflows were predominantly linear: an input prompt yielded an output generation. However, real-world engineering problems are inherently non-linear, stochastic, and fraught with ambiguities.

Autonomous agents represent a paradigm shift: rather than generating a static completion, the model enters a continuous **Perceive → Reason → Act → Observe** loop.

> "A truly agentic system must have the humility to inspect the consequence of its own actions and the autonomy to self-correct when an execution fails."

### Deconstructing the ReAct Architecture

The ReAct (Reason + Act) formulation enables the model to interleave reasoning traces with environment interactions:

1. **Thought:** The model generates internal hypotheses and step plans.
2. **Action:** A structured function call is invoked with strict JSON schema constraints.
3. **Observation:** Environment results (CLI outputs, compiler errors, API responses) are fed back into context.

\`\`\`javascript
// Agent Action Dispatcher Loop
async function executeAgentTurn(model, contextHistory, availableTools) {
  const plan = await model.generatePlan(contextHistory);
  
  for (const step of plan.toolCalls) {
    const tool = availableTools.find(t => t.name === step.toolName);
    if (!tool) throw new Error(\`Unknown tool: \${step.toolName}\`);
    
    // Execute tool in sandbox
    const observation = await tool.execute(step.arguments);
    
    // Append observation back to working context
    contextHistory.push({
      role: 'tool_response',
      name: step.toolName,
      content: observation.output
    });
  }
  return contextHistory;
}
\`\`\`

### Overcoming Context Degradation

Long-running agents face context window degradation. Effective implementations split memories into:

- **Working Context:** Immediate scratchpad containing the active task stack.
- **Episodic Memory:** Summarized logs of completed sub-goals.
- **Semantic Knowledge Items (KIs):** Curated architectural documentation retrieved on demand.

By grounding agentic reasoning with strict verification gates, AI assistants evolve from whimsical chatbots into reliable pair programmers.`
  },
  {
    id: 'post-3',
    authorId: 'user-author-3',
    title: 'Designing Editorial Interfaces: Typography, Spacing, and the Lost Art of White Space',
    slug: 'designing-editorial-interfaces-typography-spacing-white-space',
    excerpt: 'Why modern digital publications feel chaotic, and how applying classical Swiss grid systems, modular typography scales, and deliberate micro-contrast restores reading serenity.',
    categories: ['Design', 'Web Development'],
    tags: ['UI/UX', 'Design Systems', 'Typography', 'CSS', 'Editorial'],
    coverUrl: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1200&q=80',
    status: 'published',
    publishedAt: '2026-10-15T09:15:00.000Z',
    scheduledAt: null,
    views: 3120,
    likes: ['user-reader', 'user-author-2'],
    bookmarks: ['user-author-1'],
    featured: false,
    seoTitle: 'Designing Editorial Interfaces: Typography & White Space | InkSpace',
    seoDescription: 'Master modern editorial web design with Swiss grid systems and harmonious typography scales.',
    createdAt: '2026-10-14T10:00:00.000Z',
    updatedAt: '2026-10-15T09:15:00.000Z',
    content: `## The Noise Crisis in Web Interfaces

Digital reading today is broken. Between floating cookie banners, animated newsletter modals, sidebars competing for attention, and cramped line-heights, reader cognitive load is at an all-time high.

Editorial design is the antidote. Great editorial web design treats the reader's attention with supreme reverence.

### The Foundation: The Harmonic Type Scale

A cohesive type scale creates rhythm across the page. Using a **Major Third (1.250)** or **Perfect Fourth (1.333)** ratio guarantees that every heading feels intentionally proportional to the body copy:

- **Title (H1):** 40px / 2.5rem
- **Subtitle (H2):** 28px / 1.75rem
- **Section (H3):** 22px / 1.375rem
- **Body Text:** 18px / 1.125rem
- **Footnotes & Metadata:** 14px / 0.875rem

\`\`\`css
/* Editorial reading container best practices */
.article-reading-container {
  max-width: 68ch; /* 60 to 75 characters per line optimal for reading */
  margin-left: auto;
  margin-right: auto;
  line-height: 1.8;
  font-family: 'Newsreader', Georgia, serif;
}
\`\`\`

### Five Principles of Editorial Elegance

1. **Restraint over Decoration:** If an element does not serve comprehension or navigational clarity, delete it.
2. **Generous Leading:** Increase line-height on long-form paragraphs to at least 1.75 to prevent horizontal eye fatigue.
3. **Subtle Micro-Borders:** Replace heavy box shadows with 1px translucent borders (\`rgba(0,0,0,0.06)\`).
4. **Intentional Contrast:** Pure black (\`#000000\`) on pure white (\`#FFFFFF\`) vibrates uncomfortably under bright monitors. Soften to off-white (\`#FAF9F6\`) and slate black (\`#18181B\`).
5. **Clear Hierarchy:** Ensure breadcrumbs, metadata, and reading time are visible without screaming for attention.`
  },
  {
    id: 'post-4',
    authorId: 'user-admin',
    title: 'The Art of Pragmatic Engineering Leadership: Scaling Teams Without Losing Soul',
    slug: 'the-art-of-pragmatic-engineering-leadership',
    excerpt: 'Reflections from a decade of engineering management on fostering autonomy, handling technical debt constructively, and eliminating performative productivity.',
    categories: ['Career', 'Productivity'],
    tags: ['Leadership', 'Engineering Management', 'Culture', 'Career Growth'],
    coverUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80',
    status: 'published',
    publishedAt: '2026-10-10T16:00:00.000Z',
    scheduledAt: null,
    views: 2980,
    likes: ['user-author-1', 'user-reader'],
    bookmarks: [],
    featured: false,
    seoTitle: 'Pragmatic Engineering Leadership | InkSpace',
    seoDescription: 'Fostering engineering autonomy and managing technical debt without burnouts.',
    createdAt: '2026-10-09T14:00:00.000Z',
    updatedAt: '2026-10-10T16:00:00.000Z',
    content: `## The Trap of Process for the Sake of Process

As engineering organizations scale past twenty engineers, a familiar anxiety sets in. Founders and managers fear losing control, and the reflexive response is to introduce layers of approval gates, ticket rituals, and status reporting.

Yet, top engineers do not leave organizations because technical problems are hard; they leave because bureaucracy starves their autonomy.

> "Your job as a technical leader is not to direct traffic. Your job is to clear the highway and illuminate the destination."

### Three Pillars of Sustainable High Performance

### 1. High Context, Low Control
Give engineers the complete strategic picture—customer metrics, runway, competitive threats. When context is distributed, decisions happen at the edge without management bottlenecks.

### 2. Radical Candor in Code Reviews
Architecture reviews should never be arenas for ego. Separate the code from the person. Celebrate when someone simplifies a module by deleting 500 lines of code.

### 3. Dedicated Debt Sprints
Technical debt is not a moral failing; it is an inevitable byproduct of market exploration. Schedule a dedicated 20% maintenance budget every quarter to refactor fragile foundations.`
  },
  {
    id: 'post-5',
    authorId: 'user-author-1',
    title: 'Zero to Production: Building Resilient Microservices with Go and gRPC',
    slug: 'zero-to-production-resilient-microservices-go-grpc',
    excerpt: 'Step-by-step guidance on protocol buffers, connection pooling, client-side load balancing, and structured telemetry in cloud-native Go services.',
    categories: ['Technology', 'Web Development'],
    tags: ['Go', 'gRPC', 'Microservices', 'Backend', 'DevOps'],
    coverUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80',
    status: 'published',
    publishedAt: '2026-10-05T12:00:00.000Z',
    scheduledAt: null,
    views: 2450,
    likes: ['user-reader-2'],
    bookmarks: ['user-reader'],
    featured: false,
    seoTitle: 'Resilient Microservices with Go and gRPC | InkSpace',
    seoDescription: 'High-performance cloud-native microservices with Go, Protocol Buffers, and gRPC.',
    createdAt: '2026-10-04T10:00:00.000Z',
    updatedAt: '2026-10-05T12:00:00.000Z',
    content: `## Why gRPC Dominates Internal Communication

While REST over JSON remains supreme for client-facing web APIs, intra-cluster communication demands low CPU serialization overhead and strict contract enforcement.

Protocol Buffers (protobuf) compile down to compact binary formats, reducing network payload sizes by up to 70% compared to equivalent JSON payloads.

\`\`\`protobuf
syntax = "proto3";

package inkspace.v1;

service ArticleService {
  rpc GetArticle (GetArticleRequest) returns (ArticleResponse);
  rpc StreamMetrics (StreamMetricsRequest) returns (stream MetricEvent);
}

message GetArticleRequest {
  string slug = 1;
  bool include_drafts = 2;
}
\`\`\`

### Graceful Shutdown and Circuit Breaking

In production environments, services restart during continuous deployments. Implementing interceptors for timeout propagation and graceful shutdown prevents abrupt TCP connection drops.`
  },
  {
    id: 'post-6',
    authorId: 'user-author-2',
    title: 'Deep Learning on Edge Hardware: Quantization, Pruning, and On-Device LLMs',
    slug: 'deep-learning-on-edge-hardware-quantization-pruning',
    excerpt: 'How 4-bit AWQ quantization and WebGPU enable running 8B parameter language models directly inside mobile browsers without cloud inference fees.',
    categories: ['Artificial Intelligence', 'Technology'],
    tags: ['Machine Learning', 'Edge AI', 'WebGPU', 'Quantization'],
    coverUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
    status: 'published',
    publishedAt: '2026-09-28T11:00:00.000Z',
    scheduledAt: null,
    views: 3410,
    likes: ['user-author-1', 'user-reader'],
    bookmarks: ['user-author-3'],
    featured: false,
    seoTitle: 'Deep Learning on Edge Hardware | InkSpace',
    seoDescription: 'Learn how to run 4-bit quantized open-source models inside the browser via WebGPU.',
    createdAt: '2026-09-27T09:00:00.000Z',
    updatedAt: '2026-09-28T11:00:00.000Z',
    content: `## The Cloud Inference Economic Wall

Serving proprietary language models in cloud clusters carries significant cost per token. For consumer applications, running models locally on edge devices unlocks two transformative advantages:

1. **Zero Marginal Inference Cost:** Compute utilizes the user's NPU/GPU.
2. **Absolute Privacy:** User data never leaves the client boundary.

### Quantization: Shrinking FP16 to INT4

By quantizing weights from 16-bit floating point down to 4-bit integers with minimal perplexity degradation, a 7B model shrinks from 14GB down to 3.8GB, fitting into standard consumer laptop RAM.`
  },
  {
    id: 'post-7',
    authorId: 'user-author-3',
    title: 'Mastering Modern CSS: Container Queries, Subgrid, and View Transitions',
    slug: 'mastering-modern-css-container-queries-subgrid-view-transitions',
    excerpt: 'Explore modern native CSS features that eliminate bulky JavaScript layout hacks and deliver seamless page morphing animations.',
    categories: ['Web Development', 'Design'],
    tags: ['CSS', 'Frontend', 'Web Standards', 'Animations'],
    coverUrl: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1200&q=80',
    status: 'published',
    publishedAt: '2026-09-20T15:30:00.000Z',
    scheduledAt: null,
    views: 1950,
    likes: ['user-reader', 'user-author-1'],
    bookmarks: [],
    featured: false,
    seoTitle: 'Mastering Modern CSS in 2026 | InkSpace',
    seoDescription: 'Unlock container queries, CSS subgrid, and View Transitions API for fluid interfaces.',
    createdAt: '2026-09-19T13:00:00.000Z',
    updatedAt: '2026-09-20T15:30:00.000Z',
    content: `## Moving Past Media Queries

For over a decade, responsive web design revolved around the viewport width. Yet components exist within cards, sidebars, and modals of arbitrary sizes.

**Container queries** fundamentally solve this modularity challenge by allowing a component to style itself relative to its immediate parent element.

\`\`\`css
/* Define a component container */
.article-card-wrapper {
  container-type: inline-size;
  container-name: articleCard;
}

@container articleCard (min-width: 500px) {
  .card-layout {
    display: grid;
    grid-template-columns: 200px 1fr;
    gap: 1.5rem;
  }
}
\`\`\`

With broad cross-browser support, modular design systems can finally be decoupled from rigid viewport breakpoints.`
  },
  {
    id: 'post-8',
    authorId: 'user-admin',
    title: 'Deep Work for Knowledge Workers: Taming the Digital Deluge',
    slug: 'deep-work-for-knowledge-workers-taming-digital-deluge',
    excerpt: 'Practical systems for asynchronous communication, calendar protection, and cognitive endurance in an era of relentless interruptions.',
    categories: ['Productivity', 'Career'],
    tags: ['Productivity', 'Focus', 'Remote Work', 'Mental Health'],
    coverUrl: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1200&q=80',
    status: 'published',
    publishedAt: '2026-09-12T10:00:00.000Z',
    scheduledAt: null,
    views: 2180,
    likes: ['user-reader'],
    bookmarks: ['user-reader-2'],
    featured: false,
    seoTitle: 'Deep Work for Knowledge Workers | InkSpace',
    seoDescription: 'Tactics to safeguard uninterrupted creative flow and eliminate cognitive thrashing.',
    createdAt: '2026-09-11T08:00:00.000Z',
    updatedAt: '2026-09-12T10:00:00.000Z',
    content: `## The Cost of Context Switching

Every notification, instant message, and quick sync meeting carries an invisible cognitive tax. Psychological studies show it takes over 20 minutes to re-enter a state of flow after a minor distraction.

### Guardrails for Creative Flow

- **Batched Communications:** Dedicate two 30-minute intervals daily for Slack and email.
- **Asynchronous Documentation:** If a meeting does not require real-time consensus, write a clear RFC memo instead.
- **No-Meeting Wednesdays:** Institute company-wide focus blocks where calendars are completely protected.`
  },
  {
    id: 'post-9',
    authorId: 'user-author-1',
    title: 'State Machines as the Ultimate Architecture for Complex User Flows',
    slug: 'state-machines-ultimate-architecture-complex-user-flows',
    excerpt: 'Why boolean state flags like isLoading and isError become maintenance nightmares, and how finite state machines make impossible states literally impossible.',
    categories: ['Web Development', 'Technology'],
    tags: ['Architecture', 'JavaScript', 'State Management', 'XState', 'React'],
    coverUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80',
    status: 'published',
    publishedAt: '2026-09-05T08:30:00.000Z',
    scheduledAt: null,
    views: 1840,
    likes: ['user-author-2'],
    bookmarks: [],
    featured: false,
    seoTitle: 'State Machines for Frontend Flow Architecture | InkSpace',
    seoDescription: 'Eliminate buggy UI states using finite state automata and deterministic transitions.',
    createdAt: '2026-09-04T08:00:00.000Z',
    updatedAt: '2026-09-05T08:30:00.000Z',
    content: `## The Boolean Explosion Problem

Consider a seemingly simple checkout flow with 4 booleans:
- \`isLoading\`
- \`isSubmitted\`
- \`hasError\`
- \`isCardValid\`

Together, 4 booleans create $2^4 = 16$ possible combinations. What does it mean when \`isLoading\` and \`hasError\` are both true? In most applications, that represents an undefined bug.

By modeling flows with finite state machines (FSM), transitions are deterministic and invalid states are structurally impossible.`
  },
  {
    id: 'post-10',
    authorId: 'user-author-2',
    title: 'Evaluating LLMs in Production: Synthetic Benchmarks vs. Real User Telemetry',
    slug: 'evaluating-llms-in-production-benchmarks-vs-telemetry',
    excerpt: 'Why MMLU and GSM8K scores fail to correlate with user satisfaction, and how to construct golden evaluation sets with LLM-as-a-judge pipelines.',
    categories: ['Artificial Intelligence', 'Career'],
    tags: ['AI Evaluations', 'LLM', 'Benchmarking', 'Production'],
    coverUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
    status: 'published',
    publishedAt: '2026-08-28T14:15:00.000Z',
    scheduledAt: null,
    views: 2600,
    likes: ['user-author-3', 'user-reader'],
    bookmarks: ['user-reader'],
    featured: false,
    seoTitle: 'Evaluating LLMs in Production | InkSpace',
    seoDescription: 'Constructing robust evaluation pipelines and golden test sets for production AI.',
    createdAt: '2026-08-27T10:00:00.000Z',
    updatedAt: '2026-08-28T14:15:00.000Z',
    content: `## The Benchmark Saturation Dilemma

Public benchmarks suffer from prompt contamination: models inadvertently memorize benchmark splits during pre-training.

To measure actual value in enterprise deployments, engineering teams must evaluate:
- **Instruction adherence:** Did the model follow JSON schema constraints?
- **Factual grounding:** Did the answer cite references from retrieved documents?
- **Tone and safety:** Does the style match company guidelines?`
  },
  {
    id: 'post-11',
    authorId: 'user-author-3',
    title: 'The Psychology of Micro-Interactions: Why Details Define Digital Craft',
    slug: 'psychology-of-micro-interactions-why-details-define-craft',
    excerpt: 'From haptic button feedback to spring-physics toggles, exploring the sensory cues that make software feel tangible, delightful, and human.',
    categories: ['Design', 'Productivity'],
    tags: ['UI/UX', 'Micro-interactions', 'Design Thinking', 'Product Craft'],
    coverUrl: 'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&w=1200&q=80',
    status: 'published',
    publishedAt: '2026-08-20T17:00:00.000Z',
    scheduledAt: null,
    views: 1720,
    likes: ['user-reader'],
    bookmarks: [],
    featured: false,
    seoTitle: 'The Psychology of Micro-Interactions | InkSpace',
    seoDescription: 'Learn why subtle animations and feedback loops shape emotional connection with software.',
    createdAt: '2026-08-19T14:00:00.000Z',
    updatedAt: '2026-08-20T17:00:00.000Z',
    content: `## The Threshold of Delight

Micro-interactions are the single-purpose moments that accomplish one specific task: acknowledging a bookmark toggle, smoothing a page transition, or signaling a draft auto-save.

When animations use natural damping and spring curves rather than linear timing functions, software transitions from a flat document into a responsive physical object.`
  },
  {
    id: 'post-12',
    authorId: 'user-author-1',
    title: 'A Pragmatic Guide to Postgres Indexing: Beyond B-Trees to GIN and BRIN',
    slug: 'pragmatic-guide-postgres-indexing-gin-brin',
    excerpt: 'Optimize queries across terabytes of data using specialized index types, composite keys, and partial indexes without burning write throughput.',
    categories: ['Technology', 'Web Development'],
    tags: ['PostgreSQL', 'Databases', 'SQL', 'Performance', 'Backend'],
    coverUrl: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?auto=format&fit=crop&w=1200&q=80',
    status: 'published',
    publishedAt: '2026-08-10T11:45:00.000Z',
    scheduledAt: null,
    views: 3100,
    likes: ['user-reader', 'user-author-2'],
    bookmarks: ['user-reader'],
    featured: false,
    seoTitle: 'A Pragmatic Guide to Postgres Indexing | InkSpace',
    seoDescription: 'Understand B-Tree, GIN, GiST, and BRIN indexes in PostgreSQL for write-heavy systems.',
    createdAt: '2026-08-09T09:00:00.000Z',
    updatedAt: '2026-08-10T11:45:00.000Z',
    content: `## Choosing the Right Index for the Job

Standard B-Tree indexes work for equality and range queries on scalar values. But modern applications frequently query JSON documents, full-text corpora, and time-series metrics.

- **GIN (Generalized Inverted Index):** Ideal for arrays and \`jsonb\` containment operators.
- **BRIN (Block Range Index):** Extremely lightweight indexes for naturally clustered time-series tables, occupying 99% less disk space than B-Trees.
- **Partial Indexes:** Indexing only active records (\`WHERE status = 'active'\`) dramatically minimizes cache footprint.`
  },
  {
    id: 'post-13',
    authorId: 'user-author-1',
    title: 'Upcoming: The Next Horizon in WebAssembly and Server-Side Compute',
    slug: 'next-horizon-webassembly-server-side-compute',
    excerpt: 'An exploratory look into WASI 0.2, component models, and running ultra-fast microservices in lightweight WASM runtimes.',
    categories: ['Technology'],
    tags: ['WebAssembly', 'WASI', 'Rust', 'Cloud'],
    coverUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&q=80',
    status: 'scheduled',
    publishedAt: null,
    scheduledAt: '2026-11-01T10:00:00.000Z',
    views: 0,
    likes: [],
    bookmarks: [],
    featured: false,
    seoTitle: 'Next Horizon in WebAssembly | InkSpace',
    seoDescription: 'WASI 0.2 and component models in modern server-side architecture.',
    createdAt: '2026-10-24T12:00:00.000Z',
    updatedAt: '2026-10-24T12:00:00.000Z',
    content: `## The Promise of Component-Based WASM

Serverless functions historically required container runtimes with multi-megabyte footprints and cold starts measured in hundreds of milliseconds. WebAssembly sandboxes instantiate in microseconds with sub-millisecond cold starts.`
  },
  {
    id: 'post-14',
    authorId: 'user-author-1',
    title: 'Draft: Modern Observability Pipelines: OpenTelemetry and Distributed Tracing',
    slug: 'draft-modern-observability-opentelemetry',
    excerpt: 'Work in progress notes on consolidating metrics, logs, and spans under unified OpenTelemetry collector topologies.',
    categories: ['Technology'],
    tags: ['DevOps', 'Observability', 'Distributed Systems'],
    coverUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80',
    status: 'draft',
    publishedAt: null,
    scheduledAt: null,
    views: 0,
    likes: [],
    bookmarks: [],
    featured: false,
    seoTitle: 'Modern Observability with OpenTelemetry',
    seoDescription: 'Unified metrics and tracing draft.',
    createdAt: '2026-10-25T08:00:00.000Z',
    updatedAt: '2026-10-25T08:00:00.000Z',
    content: `## Draft Notes on OpenTelemetry Collector

Tracing microservices across multiple VPC boundaries requires standardized correlation IDs. OpenTelemetry (OTel) provides unified semantic conventions.`
  }
];


// Helper: find post by id
const findPostById = (id) => posts.find((p) => p.id === id);

// Helper: find post by slug
const findPostBySlug = (slug) => posts.find((p) => p.slug === slug);

module.exports = { posts, findPostById, findPostBySlug };
