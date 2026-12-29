import { getCollection } from 'astro:content';
import { getSupabaseBlogPosts, type BlogCategory } from './blogPosts';
import { publicWorkDescription } from './publicExcerpt';
import { buildWorkHeadline, buildWorkImageAlt, buildWorkMetaDescription } from './workPageSeo';

export type WorkPostCard = {
  slug: string;
  title: string;
  description: string;
  publishDate: Date;
  image: string;
  imageAlt: string;
  category: BlogCategory;
  location: string;
};

function withSeoFields(post: {
  slug: string;
  title: string;
  description: string;
  rawDescription?: string;
  projectSummary?: string;
  servicesPerformed?: string[];
  publishDate: Date;
  image: string;
  imageAlt: string;
  category: BlogCategory;
  location: string;
}): WorkPostCard {
  const seoInput = {
    slug: post.slug,
    title: post.title,
    description: post.rawDescription ?? post.description,
    summary: post.projectSummary,
    servicesPerformed: post.servicesPerformed,
    category: post.category,
    location: post.location,
  };

  return {
    slug: post.slug,
    title: buildWorkHeadline(seoInput),
    description: buildWorkMetaDescription(seoInput),
    publishDate: post.publishDate,
    image: post.image,
    imageAlt: buildWorkImageAlt({
      slug: post.slug,
      title: post.title,
      imageAlt: post.imageAlt,
      category: post.category,
      location: post.location,
    }),
    category: post.category,
    location: post.location,
  };
}

/** Merge Supabase and local markdown portfolio posts, newest first, de-duplicated by slug. */
export async function listWorkPosts(): Promise<WorkPostCard[]> {
  const dbPosts = await getSupabaseBlogPosts();
  const localPosts = await getCollection('blog');

  const merged = [
    ...dbPosts.map((post) =>
      withSeoFields({
        slug: post.slug,
        title: post.title,
        description: post.description,
        rawDescription: post.rawDescription,
        projectSummary: post.projectSummary,
        servicesPerformed: post.servicesPerformed,
        publishDate: post.publishDate,
        image: post.image,
        imageAlt: post.imageAlt,
        category: post.category,
        location: post.location,
      }),
    ),
    ...localPosts
      .filter((post) => !dbPosts.some((dbPost) => dbPost.slug === post.slug))
      .map((post) =>
        withSeoFields({
          slug: post.slug,
          title: post.data.title,
          description: post.data.description,
          rawDescription: post.data.description,
          publishDate: post.data.publishDate,
          image: post.data.image,
          imageAlt: post.data.imageAlt,
          category: post.data.category,
          location: post.data.location,
        }),
      ),
  ];

  return merged.sort((a, b) => b.publishDate.getTime() - a.publishDate.getTime());
}

export function filterWorkPostsByCategories(
  posts: WorkPostCard[],
  categories?: BlogCategory[],
): WorkPostCard[] {
  if (!categories || categories.length === 0) return posts;
  const allowed = new Set(categories);
  return posts.filter((post) => allowed.has(post.category));
}