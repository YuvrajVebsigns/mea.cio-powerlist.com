'use client';

import { useEffect, useRef, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { fetchApprovedWebsiteBlogCommentCount } from '@/services/blogs.service';

type ApprovedBlogCommentCountProps = {
  blogId: string;
  className: string;
};

export default function ApprovedBlogCommentCount({
  blogId,
  className,
}: ApprovedBlogCommentCountProps) {
  const [count, setCount] = useState(0);
  const countRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    let isMounted = true;
    const element = countRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;

        observer.disconnect();
        void fetchApprovedWebsiteBlogCommentCount(blogId).then((approvedCount) => {
          if (isMounted) {
            setCount(approvedCount);
          }
        });
      },
      { rootMargin: '200px' },
    );

    observer.observe(element);

    return () => {
      isMounted = false;
      observer.disconnect();
    };
  }, [blogId]);

  return (
    <span ref={countRef} className={className} aria-label={`${count} approved comments`}>
      <MessageCircle size={14} aria-hidden="true" />
      <span>{count}</span>
    </span>
  );
}
