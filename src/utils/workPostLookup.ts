import { getCollection } from 'astro:content';
import { getSupabaseBlogPostBySlug, type SupabaseBlogPost } from './blogPosts';
import {
  RISKY_FITNESS_COMMERCIAL_WORK,
  RISKY_FITNESS_WORK_SLUG,
} from '../data/riskyFitnessCommercialWork';

export type WorkPostCardData = {
  slug: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
};

export function normalizeWorkSlug(slug: string): string {
  return slug.trim().toLowerCase();
}

function fromSupabase(post: SupabaseBlogPost): WorkPostCardData {
  return {
    slug: post.slug,
    title: post.title,
    description: post.description,
    image: post.image,
    imageAlt: post.imageAlt,
  };
}

function findLocalPostBySlug(slug: string) {
  const target = normalizeWorkSlug(slug);
  const localPosts = getCollection('blog');
  return localPosts.then((posts) =>
    posts.find(
      (entry) =>
        normalizeWorkSlug(entry.slug) === target ||
        normalizeWorkSlug(entry.id.replace(/\.md$/i, '')) === target,
    ),
  );
}

/** Resolve a portfolio post for service-page cards (Supabase first, then local markdown). */
export async function getWorkPostCardBySlug(slug: string): Promise<WorkPostCardData | null> {
  const dbPost = await getSupabaseBlogPostBySlug(slug);
  if (dbPost) return fromSupabase(dbPost);

  const localPost = await findLocalPostBySlug(slug);
  if (!localPost) return null;

  return {
    slug: localPost.slug,
    title: localPost.data.title,
    description: localPost.data.description,
    image: localPost.data.image,
    imageAlt: localPost.data.imageAlt,
  };
}

/** Office/commercial showcase — always returns card data for the Risky Fitness project. */
export async function getRiskyFitnessCommercialWorkCard(): Promise<WorkPostCardData> {
  const dynamic = await getWorkPostCardBySlug(RISKY_FITNESS_WORK_SLUG);
  const card = dynamic ?? RISKY_FITNESS_COMMERCIAL_WORK;
  if (normalizeWorkSlug(card.slug) === normalizeWorkSlug(RISKY_FITNESS_WORK_SLUG)) {
    return { ...card, slug: RISKY_FITNESS_WORK_SLUG };
  }
  return card;
}