import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useBlog } from '../../contexts/BlogContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import ArticleCard from '../../components/blog/ArticleCard';
import Badge from '../../components/common/Badge';
import UserAvatar from '../../components/common/UserAvatar';
import { formatDate } from '../../utils/date';
import { userService } from '../../services/userService';
import toast from 'react-hot-toast';
import {
  Twitter,
  Github,
  Linkedin,
  Globe,
  Calendar,
  BookOpen,
  ArrowLeft,
} from 'lucide-react';

export default function AuthorProfilePage() {
  const { id } = useParams();
  const { users, publishedPosts } = useBlog();
  const [remoteAuthor, setRemoteAuthor] = useState(null);
  const [loadingAuthor, setLoadingAuthor] = useState(true);

  const author = users.find((u) => u.id === id) || remoteAuthor;
  useEffect(() => {
    let active = true;
    const cachedAuthor = users.find((user) => user.id === id);
    if (cachedAuthor) {
      setRemoteAuthor(cachedAuthor);
      setLoadingAuthor(false);
      return () => {
        active = false;
      };
    }
    setRemoteAuthor(null);
    setLoadingAuthor(true);
    userService.getUserById(id)
      .then((profile) => {
        if (active) setRemoteAuthor(profile);
      })
      .catch((error) => {
        if (active) {
          setRemoteAuthor(null);
          toast.error(error.response?.data?.message || 'Unable to load this author profile.');
        }
      })
      .finally(() => {
        if (active) setLoadingAuthor(false);
      });
    return () => {
      active = false;
    };
  }, [id, users]);

  useDocumentTitle(author ? `${author.name} — Author Profile` : 'Author Profile');

  if (loadingAuthor && !author) {
    return <div className="py-24 text-center text-sm text-[#A1A1AA]">Loading author profile…</div>;
  }

  if (!author) {
    return (
      <div className="py-24 text-center max-w-lg mx-auto">
        <h2 className="text-2xl font-bold font-serif-title text-[#F5F5F7] mb-3">
          Author Not Found
        </h2>
        <p className="text-xs sm:text-sm text-[#A1A1AA] mb-6">
          The author profile you are requesting does not exist.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#8B5CF6] text-white font-semibold text-xs shadow-glow-purple"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>
      </div>
    );
  }

  const authorPosts = publishedPosts.filter((p) => p.authorId === author.id);

  return (
    <div className="space-y-12">
      {/* Back button */}
      <Link
        to="/explore"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A1A1AA] hover:text-[#A78BFA] transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Articles</span>
      </Link>

      {/* Author Header Card */}
      <div className="bg-[#11141B] rounded-3xl p-8 sm:p-12 border border-[#272A35] shadow-dark-elevated relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#A78BFA]/5 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center gap-8">
          <UserAvatar
            src={author.avatarUrl}
            alt={author.name}
            className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl object-cover ring-2 ring-[#272A35] shadow-dark-card shrink-0"
          />

          <div className="flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl sm:text-4xl font-serif-title font-bold text-[#F5F5F7]">
                {author.name}
              </h1>
              <Badge variant={author.role} size="sm" className="capitalize">
                {author.role}
              </Badge>
            </div>

            <p className="text-xs sm:text-sm text-[#A1A1AA] leading-relaxed max-w-2xl">
              {author.bio}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-6 text-xs text-[#71717A] font-mono">
              <span className="flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-[#A78BFA]" />
                <strong className="text-[#F5F5F7]">{authorPosts.length}</strong> published stories
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[#67E8F9]" />
                Joined {formatDate(author.createdAt)}
              </span>
            </div>

            {/* Social Links */}
            {author.socialLinks && (
              <div className="pt-3 flex items-center gap-3 text-[#71717A]">
                {author.socialLinks.twitter && (
                  <a
                    href={author.socialLinks.twitter}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2.5 rounded-xl bg-[#0D0F14] border border-[#272A35] hover:text-[#A78BFA] hover:border-[#A78BFA]/40 transition-colors"
                    aria-label="Twitter"
                  >
                    <Twitter className="w-4 h-4" />
                  </a>
                )}
                {author.socialLinks.github && (
                  <a
                    href={author.socialLinks.github}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2.5 rounded-xl bg-[#0D0F14] border border-[#272A35] hover:text-[#A78BFA] hover:border-[#A78BFA]/40 transition-colors"
                    aria-label="GitHub"
                  >
                    <Github className="w-4 h-4" />
                  </a>
                )}
                {author.socialLinks.linkedin && (
                  <a
                    href={author.socialLinks.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2.5 rounded-xl bg-[#0D0F14] border border-[#272A35] hover:text-[#A78BFA] hover:border-[#A78BFA]/40 transition-colors"
                    aria-label="LinkedIn"
                  >
                    <Linkedin className="w-4 h-4" />
                  </a>
                )}
                {author.socialLinks.website && (
                  <a
                    href={author.socialLinks.website}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2.5 rounded-xl bg-[#0D0F14] border border-[#272A35] hover:text-[#67E8F9] hover:border-[#67E8F9]/40 transition-colors"
                    aria-label="Website"
                  >
                    <Globe className="w-4 h-4" />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Published Articles List */}
      <section className="space-y-6">
        <div className="border-b border-[#272A35] pb-4">
          <h2 className="text-2xl font-bold font-serif-title text-[#F5F5F7]">
            Published Stories by {author.name}
          </h2>
          <p className="text-xs text-[#71717A] mt-1">
            Browse all public engineering work and design reflections.
          </p>
        </div>

        {authorPosts.length === 0 ? (
          <div className="text-center py-12 bg-[#11141B]/40 rounded-3xl border border-dashed border-[#272A35]">
            <p className="text-xs sm:text-sm text-[#71717A]">No published articles yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {authorPosts.map((post) => (
              <ArticleCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
