import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { slugify } from '../../utils/slugify';
import { Copy, Check } from 'lucide-react';
import toast from 'react-hot-toast';

function CodeBlock({ children, className, ...props }) {
  const [copied, setCopied] = useState(false);
  const match = /language-(\w+)/.exec(className || '');
  const language = match ? match[1] : '';

  const codeString = String(children).replace(/\n$/, '');

  const handleCopy = () => {
    navigator.clipboard.writeText(codeString);
    setCopied(true);
    toast.success('Code copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  if (!match && !className) {
    return (
      <code className="px-1.5 py-0.5 rounded bg-[#171B24] text-[#A78BFA] font-mono text-xs border border-[#272A35]" {...props}>
        {children}
      </code>
    );
  }

  return (
    <div className="relative group my-6 rounded-2xl overflow-hidden border border-[#272A35] bg-[#0D0F14] shadow-dark-card">
      <div className="flex items-center justify-between px-4 py-2.5 bg-[#11141B] border-b border-[#272A35] text-xs text-[#71717A] font-mono">
        <span className="uppercase tracking-wider text-[#A78BFA] font-semibold text-[10px]">
          {language || 'code'}
        </span>
        <button
          onClick={handleCopy}
          type="button"
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#171B24] hover:bg-[#272A35] text-[#A1A1AA] hover:text-white transition-colors text-[11px]"
          title="Copy code to clipboard"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#34D399]" />
              <span className="text-[#34D399]">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-xs sm:text-sm leading-relaxed font-mono m-0 bg-transparent">
        <code className={className} {...props}>
          {children}
        </code>
      </pre>
    </div>
  );
}

export default function MarkdownRenderer({ content = '' }) {
  return (
    <div className="prose-editorial">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
        components={{
          code: CodeBlock,
          h1: ({ children, ...props }) => {
            const text = String(children);
            const id = slugify(text);
            return (
              <h1 id={id} className="scroll-mt-24 text-3xl md:text-4xl font-serif-title font-bold text-[#F5F5F7] mt-10 mb-4" {...props}>
                {children}
              </h1>
            );
          },
          h2: ({ children, ...props }) => {
            const text = String(children);
            const id = slugify(text);
            return (
              <h2 id={id} className="scroll-mt-24 text-2xl md:text-3xl font-serif-title font-bold text-[#F5F5F7] mt-8 mb-4 border-b border-[#272A35] pb-2" {...props}>
                {children}
              </h2>
            );
          },
          h3: ({ children, ...props }) => {
            const text = String(children);
            const id = slugify(text);
            return (
              <h3 id={id} className="scroll-mt-24 text-xl md:text-2xl font-serif-title font-semibold text-[#F5F5F7] mt-6 mb-3" {...props}>
                {children}
              </h3>
            );
          },
          blockquote: ({ children, ...props }) => (
            <blockquote
              className="my-6 border-l-4 border-[#A78BFA] pl-4 py-2 italic font-serif text-lg text-[#E4E4E7] bg-[#11141B]/70 rounded-r-xl border-y border-r border-[#272A35]/60"
              {...props}
            >
              {children}
            </blockquote>
          ),
          img: ({ src, alt, ...props }) => (
            <figure className="my-8">
              <img
                src={src}
                alt={alt || 'Article visual'}
                className="rounded-2xl w-full max-h-[500px] object-cover shadow-dark-card border border-[#272A35]"
                loading="lazy"
                {...props}
              />
              {alt && (
                <figcaption className="text-center text-xs text-[#71717A] mt-2.5 italic">
                  {alt}
                </figcaption>
              )}
            </figure>
          ),
          table: ({ children, ...props }) => (
            <div className="overflow-x-auto my-6 rounded-2xl border border-[#272A35] bg-[#11141B]/50">
              <table className="w-full text-left text-xs sm:text-sm" {...props}>
                {children}
              </table>
            </div>
          ),
          a: ({ href, children, ...props }) => (
            <a
              href={href}
              target={href?.startsWith('http') ? '_blank' : undefined}
              rel={href?.startsWith('http') ? 'noopener noreferrer' : undefined}
              className="text-[#A78BFA] underline underline-offset-4 font-medium hover:text-[#67E8F9] transition-colors"
              {...props}
            >
              {children}
            </a>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
