import { posts } from '../data/blog';
import type { Post } from '../types';

/** Single access point for blog content. Swap these for CMS/API calls later. */
export const getPosts = (): Post[] => posts;
export const getPost = (slug: string): Post | undefined => posts.find((p) => p.slug === slug);
export const readingTime = (body: string[]) => Math.max(1, Math.ceil(body.join(' ').split(/\s+/).length / 200));
