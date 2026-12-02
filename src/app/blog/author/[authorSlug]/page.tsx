'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, Heart, MessageCircle } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import BlogLoadingSpinner from '@/components/BlogLoadingSpinner';
import {
  FALLBACK_BLOG_IMAGE,
  getWebsiteBlogAuthorName,
  getWebsiteBlogAuthorSlug,
  getWebsiteBlogDescription,
  getWebsiteBlogImage,
} from '@/lib/blogs';
import {
  fetchWebsiteBlogs,
  submitWebsiteBlogLike,
  type WebsiteBlogItem,
} from '@/services/blogs.service';

function getDisplayAuthorName(authorSlug: string, posts: WebsiteBlogItem[]) {
  const authorName = posts[0] ? getWebsiteBlogAuthorName(posts[0]) : null;
  if (authorName) return authorName;

  return authorSlug
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function getLikedBlogIds() {
  try {
    const raw = window.localStorage.getItem('likedBlogs');
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? new Set(parsed.map(String)) : new Set<string>();
  } catch {
    return new Set<string>();
  }
}

function updateLikedBlogIds(blogId: string, liked: boolean) {
  try {
    const likedBlogIds = getLikedBlogIds();
    if (liked) {
      likedBlogIds.add(blogId);
    } else {
      likedBlogIds.delete(blogId);
    }

    window.localStorage.setItem('likedBlogs', JSON.stringify([...likedBlogIds]));
  } catch {
    return;
  }
}

function AuthorPostCard({ post, authorName }: { post: WebsiteBlogItem; authorName: string }) {
  const initialLikes =
    typeof post.engagement?.likes === 'number' && post.engagement.likes > 0
      ? post.engagement.likes
      : 0;
  const commentsCount =
    typeof post.engagement?.commentsCount === 'number' ? post.engagement.commentsCount : 0;
  const [likesCount, setLikesCount] = useState(initialLikes);
  const [isLiked, setIsLiked] = useState(false);

  useEffect(() => {
    setLikesCount(initialLikes);
    setIsLiked(getLikedBlogIds().has(post.id));
  }, [initialLikes, post.id]);

  async function handleLikeClick() {
    if (isLiked) {
      setIsLiked(false);
      setLikesCount((count) => Math.max(0, count - 1));
      updateLikedBlogIds(post.id, false);
      return;
    }

    setIsLiked(true);
    setLikesCount((count) => count + 1);

    try {
      await submitWebsiteBlogLike(post.id);
      updateLikedBlogIds(post.id, true);
    } catch {
      setIsLiked(false);
      setLikesCount((count) => Math.max(0, count - 1));
      updateLikedBlogIds(post.id, false);
    }
  }

  const description = getWebsiteBlogDescription(post);

  return (
    <article className="blog-author-archive-card">
      <div className="blog-author-archive-image-link">
        <Image
          src={getWebsiteBlogImage(post)}
          alt={post.title}
          width={420}
          height={260}
          className="blog-author-archive-image"
          unoptimized
          onError={(event) => {
            if (event.currentTarget.getAttribute('src') !== FALLBACK_BLOG_IMAGE) {
              event.currentTarget.src = FALLBACK_BLOG_IMAGE;
            }
          }}
        />
      </div>

      <div className="blog-author-archive-content">
        <h2 className="blog-author-archive-post-title">{post.title}</h2>
        <p className="blog-author-archive-byline">
          By <strong>{getWebsiteBlogAuthorName(post) || authorName}</strong>
        </p>
        {description ? <p className="blog-author-archive-description">{description}</p> : null}

        <div className="blog-author-archive-footer">
          <Link href={`/blog/${post.slug}`} className="blog-author-archive-readmore">
            <span>Read More</span>
            <span className="blog-author-archive-readmore-arrow">
              <ArrowUpRight size={11} aria-hidden="true" />
            </span>
          </Link>
          <div className="blog-author-archive-engagement" aria-label="Blog engagement">
            <button
              type="button"
              className={`blog-author-archive-like${isLiked ? ' is-liked' : ''}`}
              aria-label={`${likesCount} likes`}
              aria-pressed={isLiked}
              onClick={handleLikeClick}
            >
              <Heart size={14} fill={isLiked ? 'currentColor' : 'none'} aria-hidden="true" />
              <span>{likesCount}</span>
            </button>
            <span aria-label={`${commentsCount} comments`}>
              <MessageCircle size={14} aria-hidden="true" />
              {commentsCount}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function AuthorPostsPage() {
  const { authorSlug: routeAuthorSlug } = useParams<{ authorSlug: string }>();
  const authorSlug = getWebsiteBlogAuthorSlug(routeAuthorSlug ?? '');
  const [posts, setPosts] = useState<WebsiteBlogItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadAuthorPosts() {
      setIsLoading(true);
      setError(null);

      try {
        const firstResponse = await fetchWebsiteBlogs(1, 100);
        const allPosts = [...(firstResponse.data?.data ?? [])];
        const totalPages = firstResponse.data?.meta?.totalPages ?? 1;

        for (let page = 2; page <= totalPages; page += 1) {
          const response = await fetchWebsiteBlogs(page, 100);
          allPosts.push(...(response.data?.data ?? []));
        }

        const authorPosts = allPosts.filter((post) => {
          const authorName = getWebsiteBlogAuthorName(post);
          return authorName && getWebsiteBlogAuthorSlug(authorName) === authorSlug;
        });

        if (isMounted) setPosts(authorPosts);
      } catch (loadError) {
        if (isMounted) {
          setPosts([]);
          setError(loadError instanceof Error ? loadError.message : 'Unable to load author posts.');
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    if (authorSlug) {
      loadAuthorPosts();
    } else {
      setPosts([]);
      setIsLoading(false);
    }

    return () => {
      isMounted = false;
    };
  }, [authorSlug]);

  const authorName = getDisplayAuthorName(authorSlug, posts);
  const filteredPosts = posts.filter((post) =>
    `${post.title} ${getWebsiteBlogDescription(post)}`
      .toLowerCase()
      .includes(searchTerm.trim().toLowerCase()),
  );

  return (
    <main className="blog-author-archive">
      <div className="blog-author-archive-container">
        <h1 className="blog-author-archive-title">More insights from {authorName}</h1>

        <div className="blog-author-archive-toolbar">
          <Link href="/blog" className="blog-author-archive-back">
            <ArrowLeft size={12} aria-hidden="true" />
            <span>Back</span>
          </Link>

          <form className="blog-author-archive-search" onSubmit={(event) => event.preventDefault()}>
            <input
              type="search"
              placeholder="Search blogs, topics or authors"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              aria-label="Search this author's posts"
            />
            <button type="submit">Search</button>
          </form>
        </div>

        {isLoading ? <BlogLoadingSpinner label="Loading author posts" /> : null}
        {!isLoading && error ? (
          <p className="blog-author-archive-message" role="alert">
            {error}
          </p>
        ) : null}
        {!isLoading && !error && filteredPosts.length === 0 ? (
          <p className="blog-author-archive-message">
            {posts.length > 0
              ? 'No posts match your search.'
              : 'No articles are available for this author yet.'}
          </p>
        ) : null}

        {!isLoading && !error && filteredPosts.length > 0 ? (
          <div className="blog-author-archive-grid">
            {filteredPosts.map((post) => (
              <AuthorPostCard key={post.id} post={post} authorName={authorName} />
            ))}
          </div>
        ) : null}
      </div>
    </main>
  );
}
