import { getCollection } from 'astro:content';
import { getSupabaseBlogPostBySlug, type SupabaseBlogPost } from './blogPosts';
import { publicWorkDescription } from './publicExcerpt';

export type WorkPostCardData = {
  slug: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
};

function fromSupabase(post: SupabaseBlogPost): WorkPostCardData {
  return {
    slug: post.slug,
    title: post.title,
    description: publicWorkDescription({
      description: post.description,
      summary: post.projectSummary,
      title: post.title,
      location: post.location,
    }),
    image: post.image,
    imageAlt: post.imageAlt,
  };
}

/** Resolve a portfolio post for service-page cards (Supabase first, then local markdown). */
export async function getWorkPostCardBySlug(slug: string): Promise<WorkPostCardData | null> {
  const dbPost = await getSupabaseBlogPostBySlug(slug);
  if (dbPost) return fromSupabase(dbPost);

  const localPosts = await getCollection('blog');
  const localPost = localPosts.find((entry) => entry.slug === slug);
  if (!localPost) return null;

  return {
    slug: localPost.slug,
    title: localPost.data.title,
    description: publicWorkDescription({
      description: localPost.data.description,
      title: localPost.data.title,
      location: localPost.data.location,
    }),
    image: localPost.data.image,
    imageAlt: localPost.data.imageAlt,
  };
}