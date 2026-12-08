'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowRight, ArrowUpLeft, ArrowUpRight, CalendarDays, Link2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { FaFacebookF, FaInstagram, FaWhatsapp, FaXTwitter } from 'react-icons/fa6';
import useScrollAnimation from '../../../hooks/useScrollAnimation';
import BlogLoadingSpinner from '@/components/BlogLoadingSpinner';
import BlogCommentsPanel from '@/components/BlogCommentsPanel';
import {
  FALLBACK_BLOG_IMAGE,
  getWebsiteBlogAuthorName,
  getWebsiteBlogAuthorSlug,
  getWebsiteBlogDescription,
  getWebsiteBlogImage,
} from '@/lib/blogs';
import {
  fetchWebsiteBlogBySlug,
  type WebsiteBlogContentBlock,
  type WebsiteBlogDetailItem,
  type WebsiteBlogItem,
  fetchWebsiteBlogs,
} from '@/services/blogs.service';

function AnimatedBlock({
  children,
  className = '',
  animationClass = 'animate-fade-in',
  initialTransform = 'translateY(24px)',
}: {
  children: React.ReactNode;
  className?: string;
  animationClass?: string;
  initialTransform?: string;
}) {
  const ref = useScrollAnimation<HTMLDivElement>({ animationClass, initialTransform });

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

function formatPublishedDate(value?: string) {
  if (!value) return '';

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '';

  return parsed.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

function getBlogContentBlocks(blog?: WebsiteBlogDetailItem | null) {
  return Array.isArray(blog?.content?.blocks) ? blog.content.blocks : [];
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function getRecordString(value: unknown, keys: string[]) {
  if (!isObject(value)) return null;

  for (const key of keys) {
    const candidate = value[key];
    if (typeof candidate === 'string' && candidate.trim()) return candidate.trim();

    if (isObject(candidate)) {
      for (const nestedKey of [
        'url',
        'src',
        'path',
        'medium',
        'large',
        'original',
        'imageUrl',
        'name',
        'label',
      ]) {
        const nestedValue = candidate[nestedKey];
        if (typeof nestedValue === 'string' && nestedValue.trim()) return nestedValue.trim();
      }
    }
  }

  return null;
}

function getAuthorImage(author: WebsiteBlogDetailItem['author']) {
  return (
    getRecordString(author, [
      'profileImage',
      'profileImageUrl',
      'profilePicture',
      'avatar',
      'avatarUrl',
      'image',
      'imageUrl',
      'photo',
      'photoUrl',
      'picture',
    ]) ?? getRecordString(author?.profile, ['image', 'imageUrl', 'photo', 'avatar', 'picture'])
  );
}

function getAuthorLinkedIn(author: WebsiteBlogDetailItem['author']) {
  const socialLinks = isObject(author?.socialLinks) ? author.socialLinks : author?.social;
  const url =
    getRecordString(author, ['linkedinUrl', 'linkedInUrl', 'linkedin', 'linkedIn']) ??
    getRecordString(socialLinks, ['linkedin', 'linkedIn']);

  if (!url) return null;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (url.startsWith('www.')) return `https://${url}`;

  return null;
}

function renderBlock(block: WebsiteBlogContentBlock | null | undefined, index: number) {
  if (!isObject(block)) return null;

  const key = typeof block.id === 'string' ? block.id : `${String(block.type ?? 'block')}-${index}`;
  const type = typeof block.type === 'string' ? block.type.toLowerCase() : '';
  const data = isObject(block.data) ? block.data : undefined;

  if (type === 'header') {
    const level = typeof data?.level === 'number' ? data.level : 2;
    const text = typeof data?.text === 'string' ? data.text.trim() : '';
    if (!text) return null;

    if (level <= 2) {
      return (
        <h2 key={key} className="blog-content-heading">
          {text}
        </h2>
      );
    }

    return (
      <h3 key={key} className="blog-content-subheading">
        {text}
      </h3>
    );
  }

  if (type === 'paragraph') {
    const text = typeof data?.text === 'string' ? data.text.trim() : '';
    if (!text) return null;

    return (
      <p key={key} className="blog-content-paragraph" dangerouslySetInnerHTML={{ __html: text }} />
    );
  }

  if (type === 'list') {
    const items = Array.isArray(data?.items)
      ? data.items.filter((item): item is string => typeof item === 'string')
      : [];

    if (!items.length) return null;

    return (
      <ul key={key} className="overview-list">
        {items.map((item) => (
          <li key={item}>
            <strong>{item}</strong>
          </li>
        ))}
      </ul>
    );
  }

  if (type === 'image') {
    const file = isObject(data?.file) ? data.file : undefined;
    const url = typeof file?.url === 'string' ? file.url : '';
    if (!url) return null;

    return (
      <div key={key} className="blog-content-image-wrap">
        <Image
          src={url}
          alt={typeof data?.caption === 'string' ? data.caption : 'Blog image'}
          width={1200}
          height={675}
          className="blog-content-image"
          unoptimized
        />
      </div>
    );
  }

  if (type === 'quote') {
    const text = typeof data?.text === 'string' ? data.text.trim() : '';
    if (!text) return null;

    return (
      <blockquote key={key} className="blog-content-quote">
        {text}
      </blockquote>
    );
  }

  if (type === 'delimiter') {
    return <hr key={key} style={{ margin: '24px 0' }} />;
  }

  return null;
}

export default function BlogDetailsPage() {
  const params = useParams<{ slug?: string | string[] }>();
  const slug = Array.isArray(params?.slug) ? params.slug[0] : (params?.slug ?? '');

  const [blog, setBlog] = useState<WebsiteBlogDetailItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showShareOptions, setShowShareOptions] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState<'copied' | 'error' | null>(null);
  const [showComments, setShowComments] = useState(false);
  const [showAuthorCard, setShowAuthorCard] = useState(false);
  const [authorPosts, setAuthorPosts] = useState<WebsiteBlogItem[]>([]);
  const [authorPostsLoadedFor, setAuthorPostsLoadedFor] = useState<string | null>(null);
  const [isLoadingAuthorPosts, setIsLoadingAuthorPosts] = useState(false);
  const [authorPostsError, setAuthorPostsError] = useState<string | null>(null);
  const commentsButtonRef = useRef<HTMLButtonElement>(null);
  const commentsCardRef = useRef<HTMLElement>(null);
  const authorButtonRef = useRef<HTMLButtonElement>(null);
  const authorCardRef = useRef<HTMLElement>(null);
  const copyFeedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (copyFeedbackTimerRef.current) clearTimeout(copyFeedbackTimerRef.current);
    },
    [],
  );

  useEffect(() => {
    let isMounted = true;

    async function loadBlog() {
      if (!slug) {
        if (isMounted) {
          setError('Blog slug is missing.');
          setIsLoading(false);
        }
        return;
      }

      setIsLoading(true);
      setError(null);
      setShowComments(false);
      setShowAuthorCard(false);
      setAuthorPosts([]);
      setAuthorPostsLoadedFor(null);
      setAuthorPostsError(null);

      try {
        const response = await fetchWebsiteBlogBySlug(slug);

        if (isMounted) {
          setBlog(response);
          setError(response ? null : 'Blog not found.');
        }
      } catch (fetchError) {
        if (isMounted) {
          setBlog(null);
          setError(fetchError instanceof Error ? fetchError.message : 'Failed to load blog');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadBlog();

    return () => {
      isMounted = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!showComments) return;

    function handleOutsidePointerDown(event: PointerEvent) {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (
        commentsButtonRef.current?.contains(target) ||
        commentsCardRef.current?.contains(target)
      ) {
        return;
      }

      setShowComments(false);
    }

    document.addEventListener('pointerdown', handleOutsidePointerDown);
    return () => document.removeEventListener('pointerdown', handleOutsidePointerDown);
  }, [showComments]);

  useEffect(() => {
    if (!showAuthorCard || !blog?.author?.id || authorPostsLoadedFor === blog.author.id) return;

    const authorId = blog.author.id;
    let isMounted = true;

    async function loadAuthorPosts() {
      setIsLoadingAuthorPosts(true);
      setAuthorPostsError(null);

      try {
        const response = await fetchWebsiteBlogs(1, 100);
        const relatedPosts = response.data.data.filter((post) => post.author?.id === authorId);

        if (isMounted) {
          setAuthorPosts(relatedPosts);
          setAuthorPostsLoadedFor(authorId);
        }
      } catch {
        if (isMounted) {
          setAuthorPostsError('Unable to load more articles right now.');
        }
      } finally {
        if (isMounted) setIsLoadingAuthorPosts(false);
      }
    }

    void loadAuthorPosts();

    return () => {
      isMounted = false;
    };
  }, [showAuthorCard, blog?.author?.id, authorPostsLoadedFor]);

  useEffect(() => {
    if (!showAuthorCard) return;

    function handleOutsideAuthorPointerDown(event: PointerEvent) {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (authorButtonRef.current?.contains(target) || authorCardRef.current?.contains(target)) {
        return;
      }

      setShowAuthorCard(false);
    }

    document.addEventListener('pointerdown', handleOutsideAuthorPointerDown);
    return () => document.removeEventListener('pointerdown', handleOutsideAuthorPointerDown);
  }, [showAuthorCard]);

  if (isLoading) {
    return (
      <main className="blog-detail-page blog-detail-page--loading">
        <BlogLoadingSpinner label="Loading blog" />
      </main>
    );
  }

  if (error || !blog) {
    return (
      <main className="not-found-page">
        <Image src="/assets/404.png" alt="Blog Not Found" width={700} height={500} />

        <h1>Blog Not Found</h1>

        <p>
          The article you&apos;re looking for may have been moved, removed, or is no longer
          available. Discover our latest blogs and stay informed with fresh insights.
        </p>

        <Link href="/blog" className="backbutton">
          <div className="backbutton-icon">
            <ArrowUpLeft size={18} />
          </div>

          <span>Back to Blog</span>
        </Link>
      </main>
    );
  }

  const displayTitle = blog.title;
  const displayDate = formatPublishedDate(blog.publishedAt);
  const displayAuthor = getWebsiteBlogAuthorName(blog);
  const authorSlug = displayAuthor ? getWebsiteBlogAuthorSlug(displayAuthor) : null;
  const authorImage = getAuthorImage(blog.author);
  const authorCompany = getRecordString(blog.author, [
    'company',
    'companyName',
    'organization',
    'organizationName',
  ]);
  const authorDesignation =
    getRecordString(blog.author, [
      'jobTitle',
      'designation',
      'position',
      'role',
      'title',
      'professionalTitle',
      'positionTitle',
    ]) ??
    getRecordString(blog.author?.profile, [
      'jobTitle',
      'designation',
      'position',
      'role',
      'title',
      'professionalTitle',
      'positionTitle',
    ]) ??
    (displayAuthor?.trim().toLowerCase() === 'anoop mathur' &&
    authorCompany?.trim().toLowerCase().includes('core media')
      ? 'Founder'
      : null);
  const authorLinkedInUrl = getAuthorLinkedIn(blog.author);
  const authorInitial = displayAuthor?.trim().charAt(0).toUpperCase() || '?';
  const otherAuthorPosts = authorPosts.filter(
    (post) => post.id !== blog.id && post.author?.id === blog.author?.id,
  );
  const displayDescription = getWebsiteBlogDescription(blog);
  const displayImage = getWebsiteBlogImage(blog);
  const contentBlocks = getBlogContentBlocks(blog);
  const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}/blog/${slug}` : '';

  function openExternal(url: string) {
    try {
      window.open(url, '_blank', 'noopener');
    } catch (_) {
      // ignore
    }
  }
  async function handleShareWhatsApp() {
    const waUrl = `https://web.whatsapp.com/send?text=${encodeURIComponent(shareUrl)}`;
    openExternal(waUrl);
    setShowShareOptions(false);
  }

  async function handleShareFacebook() {
    const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
    openExternal(fbUrl);
    setShowShareOptions(false);
  }

  async function handleShareTwitter() {
    const twUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(displayTitle || '')}&url=${encodeURIComponent(shareUrl)}`;
    openExternal(twUrl);
    setShowShareOptions(false);
  }

  async function handleShareInstagram() {
    const igWeb = `https://www.instagram.com/?url=${encodeURIComponent(shareUrl)}`;
    openExternal(igWeb);
    setShowShareOptions(false);
  }

  // minimal helpers kept; unused icon components removed to satisfy linter

  async function copyLinkToClipboard() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopyFeedback('copied');
    } catch (_) {
      setCopyFeedback('error');
    }

    if (copyFeedbackTimerRef.current) clearTimeout(copyFeedbackTimerRef.current);
    copyFeedbackTimerRef.current = setTimeout(() => {
      setCopyFeedback(null);
      copyFeedbackTimerRef.current = null;
    }, 2200);
  }

  return (
    <main className="blog-detail-page">
      <article className="blogpage-card blogpage-stacked">
        <AnimatedBlock
          className="blogpage-media"
          animationClass="animate-fade-in"
          initialTransform="translateY(28px)"
        >
          <Image
            src={displayImage}
            alt={displayTitle}
            width={1200}
            height={675}
            sizes="100vw"
            priority
            className="blogpage-media-image"
            unoptimized
            onError={(event) => {
              if (event.currentTarget.getAttribute('src') !== FALLBACK_BLOG_IMAGE) {
                event.currentTarget.src = FALLBACK_BLOG_IMAGE;
              }
            }}
          />
        </AnimatedBlock>

        <div className="blogpage-body blog-detail-layout">
          <AnimatedBlock
            className="blogpage-content"
            animationClass="animate-fade-in-left"
            initialTransform="translateX(-24px)"
          >
            <div className="blog-detail-title-row">
              <h1 className="blogpage-title">{displayTitle}</h1>
              <div className="blog-detail-comments-control">
                <button
                  type="button"
                  ref={commentsButtonRef}
                  // className="blog-detail-comments-toggle"
                  aria-label={showComments ? 'Hide comments' : 'Show comments'}
                  aria-expanded={showComments}
                  aria-controls="blog-comments-card"
                  onClick={() => {
                    setShowAuthorCard(false);
                    setShowComments((current) => !current);
                  }}
                >
                  <Image
                    src="/assets/blogs/blog-comments-button.webp"
                    alt=""
                    width={60}
                    height={60}
                  />
                </button>
              </div>
            </div>

            <aside
              id="blog-comments-card"
              ref={commentsCardRef}
              className="blog-comments-side-card blog-detail-comments-popover"
              hidden={!showComments}
            >
              {showComments ? (
                <>
                  <div className="blog-comments-card-header">
                    <h3 className="blog-comments-side-card-title">Comments</h3>
                    <button
                      type="button"
                      className="blog-comments-card-close"
                      aria-label="Close comments"
                      onClick={() => setShowComments(false)}
                    >
                      <X size={16} aria-hidden="true" />
                    </button>
                  </div>
                  {blog.id ? (
                    <BlogCommentsPanel blogId={String(blog.id)} />
                  ) : (
                    <p>No comments available.</p>
                  )}
                </>
              ) : null}
            </aside>

            <aside
              id="blog-author-card"
              ref={authorCardRef}
              className="blog-author-card blog-author-card--detail blog-detail-author-popover"
              hidden={!showAuthorCard}
              aria-label={`${displayAuthor || 'Author'} author profile`}
            >
              {showAuthorCard ? (
                <>
                  <header className="blog-author-card-header">
                    <div className="blog-author-card-portrait">
                      <svg
                        className="blog-author-card-portrait-accent"
                        viewBox="0 0 95 100"
                        aria-hidden="true"
                      >
                        <path d="M 2 88 V 29 C 2 14 14 2 29 2 H 83" />
                      </svg>
                      <span className="blog-author-card-avatar blog-author-card-avatar--initials">
                        {authorInitial}
                      </span>
                      {authorImage ? (
                        <Image
                          className="blog-author-card-avatar"
                          src={authorImage}
                          alt={displayAuthor || 'Blog author'}
                          width={180}
                          height={180}
                          unoptimized
                          onError={(event) => {
                            event.currentTarget.style.display = 'none';
                          }}
                        />
                      ) : null}
                    </div>
                    <div className="blog-author-card-identity">
                      <h2 className="blog-author-card-name">{displayAuthor || 'Blog author'}</h2>
                      <div className="blog-author-card-meta">
                        <p>
                          {authorDesignation && authorCompany ? (
                            <>
                              <span>{authorDesignation} at </span>
                              <strong className="blog-author-card-company">{authorCompany}</strong>
                            </>
                          ) : (
                            <>
                              {authorDesignation ? <span>{authorDesignation}</span> : null}
                              {authorCompany ? (
                                <strong className="blog-author-card-company">
                                  {authorCompany}
                                </strong>
                              ) : null}
                              {!authorDesignation && !authorCompany
                                ? 'CIO Crown Contributor'
                                : null}
                            </>
                          )}
                        </p>
                      </div>
                      {authorLinkedInUrl ? (
                        <a
                          className="blog-author-card-linkedin"
                          href={authorLinkedInUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${displayAuthor || 'Author'} on LinkedIn`}
                        >
                          <span className="blog-author-card-linkedin-icon" aria-hidden="true">
                            in
                          </span>
                        </a>
                      ) : null}
                    </div>
                    <button
                      type="button"
                      className="blog-author-card-close"
                      aria-label="Close author details"
                      onClick={() => setShowAuthorCard(false)}
                    >
                      <X size={18} aria-hidden="true" />
                    </button>
                  </header>

                  <svg
                    className="blog-author-card-detail-decoration"
                    viewBox="0 0 370 110"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path d="M 0 110 C 76 72, 230 58, 370 0 L 370 110 Z" fill="#f8e5e9" />
                    <path d="M 143 110 C 216 75, 314 38, 370 20 L 370 110 Z" fill="#e5ae32" />
                    <path d="M 163 110 C 236 77, 322 45, 370 27 L 370 110 Z" fill="#a40023" />
                  </svg>

                  <div className="blog-author-card-more">
                    <h3>Latest insights</h3>
                    {isLoadingAuthorPosts ? (
                      <p className="blog-author-card-status">Loading articles...</p>
                    ) : authorPostsError ? (
                      <p className="blog-author-card-status">{authorPostsError}</p>
                    ) : otherAuthorPosts.length > 0 ? (
                      otherAuthorPosts.slice(0, 4).map((post) => (
                        <Link
                          key={post.id}
                          className="blog-author-card-post"
                          href={`/blog/${post.slug}`}
                        >
                          <span className="blog-author-card-post-content">
                            <strong>{post.title}</strong>
                            {post.publishedAt ? (
                              <small>
                                <CalendarDays size={16} aria-hidden="true" />
                                <span>{formatPublishedDate(post.publishedAt)}</span>
                              </small>
                            ) : null}
                          </span>
                          <span className="blog-author-card-post-arrow" aria-hidden="true">
                            <ArrowRight size={22} />
                          </span>
                        </Link>
                      ))
                    ) : null}
                    {!isLoadingAuthorPosts && !authorPostsError && otherAuthorPosts.length === 0 ? (
                      <p className="blog-author-card-status">
                        No other articles are available yet.
                      </p>
                    ) : null}
                    {authorSlug ? (
                      <Link
                        className="blog-author-card-all-posts"
                        href={`/blog/author/${authorSlug}`}
                      >
                        <span>View All Posts</span>
                        <ArrowRight size={26} aria-hidden="true" />
                      </Link>
                    ) : null}
                  </div>
                </>
              ) : null}
            </aside>

            {displayDescription ? (
              <p className="blog-detail-description">{displayDescription}</p>
            ) : null}

            {displayDate || displayAuthor ? (
              <div className="blog-detail-byline">
                {displayDate ? (
                  <div className="blogpage-meta">Published on {displayDate}</div>
                ) : null}
                {displayAuthor ? (
                  <div className="blog-detail-author">
                    By{' '}
                    <button
                      type="button"
                      ref={authorButtonRef}
                      className="blog-author-trigger"
                      aria-label={`Show details for ${displayAuthor}`}
                      aria-expanded={showAuthorCard}
                      aria-controls="blog-author-card"
                      onClick={() => {
                        setShowComments(false);
                        setShowAuthorCard((current) => !current);
                      }}
                    >
                      {displayAuthor}
                    </button>
                  </div>
                ) : null}
              </div>
            ) : null}

            <div className="blog-content-blocks">
              {contentBlocks.map((block, index) => renderBlock(block, index))}
            </div>

            <div className="blog-detail-actions">
              <AnimatedBlock
                className="blog-back-link"
                animationClass="animate-fade-in"
                initialTransform="translateY(18px)"
              >
                <Link href="/blog" className="backbutton">
                  <span>Back to Blog</span>
                  <div className="talk-btn-icon">
                    <ArrowUpRight size={18} />
                  </div>
                </Link>
              </AnimatedBlock>

              <AnimatedBlock
                className="blog-back-link"
                animationClass="animate-fade-in"
                initialTransform="translateY(18px)"
              >
                <div className="share-container">
                  <button
                    type="button"
                    className="talk-btn"
                    onClick={() => setShowShareOptions((s) => !s)}
                    aria-expanded={showShareOptions}
                    aria-haspopup="menu"
                    id="share-button"
                  >
                    <span>Share Blog</span>
                    <div className="talk-btn-icon">
                      <ArrowUpRight size={18} />
                    </div>
                  </button>

                  <br />

                  {showShareOptions ? (
                    <div className="share-popup" role="menu" aria-labelledby="share-button">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleShareWhatsApp}
                        className="share-option whatsapp"
                        aria-label="Share on WhatsApp"
                        title="WhatsApp"
                      >
                        <FaWhatsapp aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleShareFacebook}
                        className="share-option facebook"
                        aria-label="Share on Facebook"
                        title="Facebook"
                      >
                        <FaFacebookF aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleShareTwitter}
                        className="share-option twitter"
                        aria-label="Share on X"
                        title="X"
                      >
                        <FaXTwitter aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleShareInstagram}
                        className="share-option instagram"
                        aria-label="Share on Instagram"
                        title="Instagram"
                      >
                        <FaInstagram aria-hidden="true" />
                      </button>

                      <span className="share-copy-control" role="none">
                        <button
                          type="button"
                          role="menuitem"
                          onClick={copyLinkToClipboard}
                          className="share-option copy"
                          aria-label="Copy blog link"
                          title="Copy link"
                        >
                          <Link2 aria-hidden="true" />
                        </button>
                        {copyFeedback ? (
                          <span
                            className={`share-copy-feedback${copyFeedback === 'error' ? ' is-error' : ''}`}
                            role="status"
                            aria-live="polite"
                          >
                            {copyFeedback === 'copied' ? 'Link copied' : 'Unable to copy link'}
                          </span>
                        ) : null}
                      </span>
                    </div>
                  ) : null}
                </div>
              </AnimatedBlock>
            </div>
          </AnimatedBlock>
        </div>
      </article>
    </main>
  );
}
