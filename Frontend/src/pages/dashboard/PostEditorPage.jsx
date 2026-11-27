import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useBlog } from '../../contexts/BlogContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { slugify } from '../../utils/slugify';
import { calculateReadingTime } from '../../utils/readingTime';
import { validatePost } from '../../utils/validation';
import { uploadService } from '../../services/uploadService';
import MarkdownRenderer from '../../components/blog/MarkdownRenderer';
import {
  Bold,
  Italic,
  Heading2,
  Heading3,
  Quote,
  List,
  ListOrdered,
  Code,
  Link as LinkIcon,
  Save,
  Send,
  Eye,
  Columns,
  Calendar,
  CheckCircle2,
  Sparkles,
  ArrowLeft,
  X,
  Upload,
} from 'lucide-react';
import toast from 'react-hot-toast';

const PRESET_COVERS = [
  'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80',
];

export default function PostEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { posts, categories, createPost, updatePost } = useBlog();

  const isEditing = Boolean(id);
  useDocumentTitle(isEditing ? 'Edit Story — Author Studio' : 'New Story — Author Studio');

  // Form states
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [isSlugManual, setIsSlugManual] = useState(false);
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [selectedCategories, setSelectedCategories] = useState(['Technology']);
  const [tagsInput, setTagsInput] = useState('');
  const [tags, setTags] = useState(['Architecture', 'Engineering']);
  const [coverUrl, setCoverUrl] = useState(PRESET_COVERS[0]);
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [featured, setFeatured] = useState(false);

  // Editor modes
  const [viewMode, setViewMode] = useState('split'); // 'split' | 'edit' | 'preview'
  const [errors, setErrors] = useState({});
  const [isSaved, setIsSaved] = useState(true);
  const [lastSavedTime, setLastSavedTime] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const textareaRef = useRef(null);

  // Load existing post if editing
  useEffect(() => {
    if (isEditing) {
      const existing = posts.find((p) => p.id === id);
      if (existing) {
        setTitle(existing.title || '');
        setSlug(existing.slug || '');
        setIsSlugManual(true);
        setExcerpt(existing.excerpt || '');
        setContent(existing.content || '');
        setSelectedCategories(existing.categories || ['Technology']);
        setTags(existing.tags || []);
        setCoverUrl(existing.coverUrl || PRESET_COVERS[0]);
        setSeoTitle(existing.seoTitle || '');
        setSeoDescription(existing.seoDescription || '');
        setScheduledAt(existing.scheduledAt || '');
        setFeatured(Boolean(existing.featured));
      }
    }
  }, [id, isEditing, posts]);

  // Handle title change & auto-generate slug unless manually overridden
  const handleTitleChange = (val) => {
    setTitle(val);
    setIsSaved(false);
    if (!isSlugManual) {
      setSlug(slugify(val));
    }
  };

  // Tags addition
  const handleAddTag = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const val = tagsInput.trim().replace(/^#/, '');
      if (val && !tags.includes(val)) {
        setTags([...tags, val]);
        setTagsInput('');
        setIsSaved(false);
      }
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setTags(tags.filter((t) => t !== tagToRemove));
    setIsSaved(false);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setIsSaving(true);
    try {
      const { url } = await uploadService.uploadImage(file);
      setCoverUrl(url);
      setIsSaved(false);
      toast.success('Cover image uploaded.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Cover image upload failed.');
    } finally {
      setIsSaving(false);
    }
  };

  // Markdown Toolbar actions
  const insertMarkdown = (syntax, defaultText = 'text') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = content.substring(start, end) || defaultText;

    let insertion = '';
    switch (syntax) {
      case 'bold':
        insertion = `**${selected}**`;
        break;
      case 'italic':
        insertion = `*${selected}*`;
        break;
      case 'h2':
        insertion = `\n## ${selected}\n`;
        break;
      case 'h3':
        insertion = `\n### ${selected}\n`;
        break;
      case 'quote':
        insertion = `\n> "${selected}"\n`;
        break;
      case 'list':
        insertion = `\n- ${selected}\n`;
        break;
      case 'numbered-list':
        insertion = `\n1. ${selected}\n`;
        break;
      case 'code':
        insertion = `\`${selected}\``;
        break;
      case 'code-block':
        insertion = `\n\`\`\`javascript\n${selected}\n\`\`\`\n`;
        break;
      case 'link':
        insertion = `[${selected}](https://example.com)`;
        break;
      default:
        insertion = selected;
    }

    const updated = content.substring(0, start) + insertion + content.substring(end);
    setContent(updated);
    setIsSaved(false);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + insertion.length, start + insertion.length);
    }, 0);
  };

  const readingTime = calculateReadingTime(content);

  // Auto-save draft effect
  useEffect(() => {
    if (!title && !content) return;

    const timer = setTimeout(() => {
      try {
        const draftSnapshot = {
          title,
          slug,
          excerpt,
          content,
          categories: selectedCategories,
          tags,
          coverUrl,
          savedAt: new Date().toLocaleTimeString(),
        };
        localStorage.setItem('inkspace_autosave_draft', JSON.stringify(draftSnapshot));
        setLastSavedTime(draftSnapshot.savedAt);
        setIsSaved(true);
      } catch {
        // ignore
      }
    }, 4000);

    return () => clearTimeout(timer);
  }, [title, slug, excerpt, content, selectedCategories, tags, coverUrl]);

  // Unsaved changes warning
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (!isSaved) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isSaved]);

  // Submission handler
  const handleSave = async (targetStatus) => {
    const postPayload = {
      title,
      slug: slug || slugify(title),
      excerpt,
      content,
      categories: selectedCategories,
      tags,
      coverUrl,
      status: targetStatus,
      seoTitle: seoTitle || title,
      seoDescription: seoDescription || excerpt,
    };
    if (targetStatus === 'scheduled') postPayload.scheduledAt = scheduledAt;
    if (user?.role === 'admin') postPayload.featured = featured;

    const validation = validatePost(postPayload);
    if (!validation.isValid) {
      setErrors(validation.errors);
      toast.error('Please fix the validation errors before publishing.');
      return;
    }

    setIsSaving(true);
    try {
      if (isEditing) {
        await updatePost(id, postPayload);
      } else {
        await createPost(postPayload);
      }
      setIsSaved(true);
      localStorage.removeItem('inkspace_autosave_draft');
      navigate('/dashboard/posts');
    } catch (err) {
      toast.error(err.message || 'Failed to save story');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      {/* Top Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#272A35]">
        <div className="flex items-center gap-3">
          <Link
            to="/dashboard/posts"
            className="p-2 rounded-xl text-[#A1A1AA] hover:text-[#F5F5F7] hover:bg-[#171B24] border border-[#272A35] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold font-serif text-[#F5F5F7]">
              {isEditing ? 'Edit Technical Story' : 'New Technical Story'}
            </h1>
            <div className="flex items-center gap-2 text-[11px] text-[#71717A] mt-0.5 font-mono">
              <span>{readingTime.words} words</span>
              <span className="text-[#272A35]">•</span>
              <span>{readingTime.text}</span>
              <span className="text-[#272A35]">•</span>
              {lastSavedTime && (
                <span className="flex items-center gap-1 text-[#34D399]">
                  <CheckCircle2 className="w-3 h-3" /> Auto-saved at {lastSavedTime}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons: Save Draft, Preview, Publish */}
        <div className="flex items-center gap-2">
          {/* View Mode Switcher */}
          <div className="hidden md:flex items-center bg-[#11141B] border border-[#272A35] p-1 rounded-xl text-xs font-semibold mr-2">
            <button
              type="button"
              onClick={() => setViewMode('edit')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                viewMode === 'edit'
                  ? 'bg-[#171B24] text-[#A78BFA] border border-[#A78BFA]/30'
                  : 'text-[#A1A1AA] hover:text-[#F5F5F7] border border-transparent'
              }`}
            >
              Write
            </button>
            <button
              type="button"
              onClick={() => setViewMode('split')}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                viewMode === 'split'
                  ? 'bg-[#171B24] text-[#A78BFA] border border-[#A78BFA]/30'
                  : 'text-[#A1A1AA] hover:text-[#F5F5F7] border border-transparent'
              }`}
            >
              <Columns className="w-3 h-3" />
              <span>Split</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('preview')}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                viewMode === 'preview'
                  ? 'bg-[#171B24] text-[#A78BFA] border border-[#A78BFA]/30'
                  : 'text-[#A1A1AA] hover:text-[#F5F5F7] border border-transparent'
              }`}
            >
              <Eye className="w-3 h-3" />
              <span>Preview</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => handleSave('draft')}
            disabled={isSaving}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#272A35] bg-[#11141B] hover:bg-[#171B24] text-[#F5F5F7] font-semibold text-xs transition-colors"
          >
            <Save className="w-3.5 h-3.5 text-[#A1A1AA]" />
            <span>Save Draft</span>
          </button>

          <button
            type="button"
            onClick={() => handleSave('published')}
            disabled={isSaving}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#7C3AED] hover:from-[#7C3AED] hover:to-[#6D28D9] text-white font-semibold text-xs shadow-glow-purple transition-all active:scale-[0.98]"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Publish Now</span>
          </button>
        </div>
      </div>

      {/* Main Form Fields */}
      <div className="space-y-4">
        {/* Title Input */}
        <div>
          <input
            type="text"
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="Story Title..."
            className="w-full text-2xl sm:text-3xl md:text-4xl font-serif font-bold bg-transparent border-0 border-b border-[#272A35] pb-2 text-[#F5F5F7] placeholder-[#71717A] focus:outline-none focus:border-[#A78BFA] transition-colors"
          />
          {errors.title && <p className="text-xs text-[#FB7185] mt-1 font-mono">{errors.title}</p>}
        </div>

        {/* Slug Generator */}
        <div className="flex items-center gap-2 text-xs text-[#71717A] font-mono">
          <span>Slug:</span>
          <span className="text-[#A78BFA]">/post/</span>
          <input
            type="text"
            value={slug}
            onChange={(e) => {
              setSlug(slugify(e.target.value));
              setIsSlugManual(true);
            }}
            placeholder="story-url-slug"
            className="flex-1 max-w-sm px-2.5 py-1 rounded-lg border border-[#272A35] bg-[#11141B] font-mono text-xs text-[#F5F5F7] focus:outline-none focus:border-[#A78BFA]"
          />
          {isSlugManual && (
            <button
              type="button"
              onClick={() => {
                setIsSlugManual(false);
                setSlug(slugify(title));
              }}
              className="text-[11px] text-[#A78BFA] hover:underline"
            >
              Reset to Auto
            </button>
          )}
        </div>

        {/* Excerpt Field */}
        <div>
          <textarea
            value={excerpt}
            onChange={(e) => {
              setExcerpt(e.target.value);
              setIsSaved(false);
            }}
            placeholder="Write a compelling editorial excerpt or premise for your article (20-300 characters)..."
            rows={2}
            className="w-full text-sm p-3.5 rounded-2xl border border-[#272A35] bg-[#11141B] text-[#F5F5F7] placeholder-[#71717A] focus:outline-none focus:border-[#A78BFA] resize-none font-serif leading-relaxed"
          />
          {errors.excerpt && <p className="text-xs text-[#FB7185] mt-1 font-mono">{errors.excerpt}</p>}
        </div>
      </div>

      {/* Editor & Live Preview Panel */}
      <div className="rounded-3xl border border-[#272A35] bg-[#11141B] overflow-hidden shadow-sm">
        {/* Formatting Toolbar */}
        <div className="flex flex-wrap items-center gap-1 p-2 bg-[#0D0F14] border-b border-[#272A35] text-[#A1A1AA]">
          <button
            type="button"
            onClick={() => insertMarkdown('bold', 'bold text')}
            className="p-1.5 rounded-lg hover:text-[#F5F5F7] hover:bg-[#171B24] transition-colors"
            title="Bold"
          >
            <Bold className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => insertMarkdown('italic', 'italic text')}
            className="p-1.5 rounded-lg hover:text-[#F5F5F7] hover:bg-[#171B24] transition-colors"
            title="Italic"
          >
            <Italic className="w-4 h-4" />
          </button>

          <span className="w-px h-4 bg-[#272A35] mx-1" />

          <button
            type="button"
            onClick={() => insertMarkdown('h2', 'Heading 2')}
            className="p-1.5 rounded-lg hover:text-[#F5F5F7] hover:bg-[#171B24] transition-colors"
            title="Heading 2"
          >
            <Heading2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => insertMarkdown('h3', 'Heading 3')}
            className="p-1.5 rounded-lg hover:text-[#F5F5F7] hover:bg-[#171B24] transition-colors"
            title="Heading 3"
          >
            <Heading3 className="w-4 h-4" />
          </button>

          <span className="w-px h-4 bg-[#272A35] mx-1" />

          <button
            type="button"
            onClick={() => insertMarkdown('quote', 'Notable quote or principle')}
            className="p-1.5 rounded-lg hover:text-[#F5F5F7] hover:bg-[#171B24] transition-colors"
            title="Blockquote"
          >
            <Quote className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => insertMarkdown('list', 'List item')}
            className="p-1.5 rounded-lg hover:text-[#F5F5F7] hover:bg-[#171B24] transition-colors"
            title="Bullet List"
          >
            <List className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => insertMarkdown('numbered-list', 'First item')}
            className="p-1.5 rounded-lg hover:text-[#F5F5F7] hover:bg-[#171B24] transition-colors"
            title="Numbered List"
          >
            <ListOrdered className="w-4 h-4" />
          </button>

          <span className="w-px h-4 bg-[#272A35] mx-1" />

          <button
            type="button"
            onClick={() => insertMarkdown('code', 'inlineCode')}
            className="p-1.5 rounded-lg hover:text-[#F5F5F7] hover:bg-[#171B24] transition-colors"
            title="Inline Code"
          >
            <Code className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => insertMarkdown('code-block', '// your code here')}
            className="p-1.5 rounded-lg hover:text-[#F5F5F7] hover:bg-[#171B24] font-mono text-xs transition-colors"
            title="Code Block"
          >
            {'```'}
          </button>
          <button
            type="button"
            onClick={() => insertMarkdown('link', 'link title')}
            className="p-1.5 rounded-lg hover:text-[#F5F5F7] hover:bg-[#171B24] transition-colors"
            title="Insert Link"
          >
            <LinkIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body Area */}
        <div className={`grid ${viewMode === 'split' ? 'grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#272A35]' : 'grid-cols-1'}`}>
          {/* Editor Pane */}
          {(viewMode === 'split' || viewMode === 'edit') && (
            <div className="p-4 bg-[#08090C]/40">
              <textarea
                ref={textareaRef}
                value={content}
                onChange={(e) => {
                  setContent(e.target.value);
                  setIsSaved(false);
                }}
                placeholder="Write your article in Markdown. Use # for headings, ``` for syntax highlighted code, > for quotes..."
                rows={22}
                className="w-full h-full min-h-[460px] p-2 bg-transparent font-mono text-xs sm:text-sm leading-relaxed text-[#F5F5F7] placeholder-[#71717A] focus:outline-none resize-y"
              />
              {errors.content && <p className="text-xs text-[#FB7185] mt-1 font-mono">{errors.content}</p>}
            </div>
          )}

          {/* Live Preview Pane */}
          {(viewMode === 'split' || viewMode === 'preview') && (
            <div className="p-6 overflow-y-auto max-h-[620px] bg-[#08090C]">
              <div className="text-[10px] font-bold uppercase tracking-widest text-[#71717A] font-mono mb-4 pb-2 border-b border-[#272A35] flex items-center justify-between">
                <span>Live Public Preview</span>
                <span className="text-[#A78BFA] font-semibold">{readingTime.text}</span>
              </div>
              {content ? (
                <MarkdownRenderer content={content} />
              ) : (
                <div className="py-24 text-center text-xs text-[#71717A] font-mono">
                  Live Markdown preview will render here with full syntax highlighting.
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Article Settings & Metadata Drawer */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-[#11141B] p-6 rounded-3xl border border-[#272A35] shadow-sm">
        {/* Column 1: Category & Tags */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-widest text-[#F5F5F7] font-mono">
            Categorization
          </h3>

          <div>
            <label className="block text-xs font-semibold text-[#A1A1AA] mb-1.5">
              Primary Category
            </label>
            <select
              value={selectedCategories[0] || 'Technology'}
              onChange={(e) => {
                setSelectedCategories([e.target.value]);
                setIsSaved(false);
              }}
              className="w-full p-2.5 rounded-xl border border-[#272A35] bg-[#171B24] text-xs font-medium text-[#F5F5F7] focus:outline-none focus:border-[#A78BFA]"
            >
              {categories.map((c) => (
                <option key={c} value={c} className="bg-[#171B24] text-[#F5F5F7]">
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#A1A1AA] mb-1.5">
              Tags (press Enter to add)
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {tags.map((t) => (
                <span
                  key={t}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold bg-[#A78BFA]/10 text-[#A78BFA] border border-[#A78BFA]/20"
                >
                  #{t}
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(t)}
                    className="hover:text-[#FB7185]"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              onKeyDown={handleAddTag}
              placeholder="e.g. Distributed Systems, Rust"
              className="w-full p-2.5 rounded-xl border border-[#272A35] bg-[#171B24] text-xs text-[#F5F5F7] placeholder-[#71717A] focus:outline-none focus:border-[#A78BFA]"
            />
          </div>
        </div>

        {/* Column 2: Cover Image */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-widest text-[#F5F5F7] font-mono">
            Cover Artwork
          </h3>

          <div className="aspect-[16/9] rounded-xl overflow-hidden border border-[#272A35] bg-[#171B24] relative">
            <img
              src={coverUrl}
              alt="Cover preview"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex items-center gap-2">
            <label className="flex-1 cursor-pointer flex items-center justify-center gap-1.5 p-2 rounded-xl border border-[#272A35] bg-[#171B24] hover:bg-[#1E2330] text-xs font-semibold text-[#F5F5F7] transition-colors">
              <Upload className="w-3.5 h-3.5 text-[#A78BFA]" />
              <span>Upload Local Image</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>

          <div>
            <label className="block text-[11px] text-[#71717A] font-mono mb-1.5">
              Or pick curated stock preset:
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {PRESET_COVERS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setCoverUrl(preset);
                    setIsSaved(false);
                  }}
                  className={`aspect-[16/10] rounded-lg overflow-hidden border transition-all ${
                    coverUrl === preset ? 'border-[#A78BFA] ring-2 ring-[#A78BFA]/40 scale-105' : 'border-[#272A35] opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={preset} alt="preset" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Column 3: Publishing Options & SEO */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-widest text-[#F5F5F7] font-mono">
            Publication Options
          </h3>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#A1A1AA]">
              Publishing Schedule
            </label>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#71717A]" />
              <input
                type="datetime-local"
                value={scheduledAt}
                onChange={(e) => {
                  setScheduledAt(e.target.value);
                  setIsSaved(false);
                }}
                className="flex-1 p-2 rounded-xl border border-[#272A35] bg-[#171B24] text-xs text-[#F5F5F7] focus:outline-none focus:border-[#A78BFA]"
              />
            </div>
          </div>

          {user?.role === 'admin' && <div className="pt-2">
            <label className="flex items-center gap-2.5 text-xs font-semibold text-[#F5F5F7] cursor-pointer">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => {
                  setFeatured(e.target.checked);
                  setIsSaved(false);
                }}
                className="w-4 h-4 accent-[#8B5CF6] rounded border-[#272A35]"
              />
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#FBBF24]" />
                Highlight as Featured Article
              </span>
            </label>
          </div>}

          <div className="pt-3 border-t border-[#272A35] space-y-2">
            <label className="block text-[11px] font-mono uppercase tracking-wider text-[#71717A]">
              SEO Title & Description
            </label>
            <input
              type="text"
              value={seoTitle}
              onChange={(e) => {
                setSeoTitle(e.target.value);
                setIsSaved(false);
              }}
              placeholder="SEO Meta Title..."
              className="w-full p-2 rounded-lg border border-[#272A35] bg-[#171B24] text-xs text-[#F5F5F7] placeholder-[#71717A] focus:outline-none focus:border-[#A78BFA]"
            />
            <input
              type="text"
              value={seoDescription}
              onChange={(e) => {
                setSeoDescription(e.target.value);
                setIsSaved(false);
              }}
              placeholder="SEO Meta Description..."
              className="w-full p-2 rounded-lg border border-[#272A35] bg-[#171B24] text-xs text-[#F5F5F7] placeholder-[#71717A] focus:outline-none focus:border-[#A78BFA]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
