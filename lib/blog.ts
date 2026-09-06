import { supabase } from "./supabase";

export type BlogPost = {
  id: string;
  slug: string;
  title_lo: string;
  title_th: string;
  title_en: string;
  title_vi: string;
  excerpt_lo: string;
  excerpt_th: string;
  excerpt_en: string;
  excerpt_vi: string;
  content_lo: string;
  content_th: string;
  content_en: string;
  content_vi: string;
  cover_image: string | null;
  published_at: string | null;
  created_at: string;
};

const BLOG_SELECT = `
  id, slug, title_lo, title_th, title_en, title_vi,
  excerpt_lo, excerpt_th, excerpt_en, excerpt_vi,
  content_lo, content_th, content_en, content_vi,
  cover_image, published_at, created_at
`;

export async function getPublishedBlogPosts(limit = 10): Promise<BlogPost[]> {
  const { data, error } = await supabase
    .from("blog_posts")
    .select(BLOG_SELECT)
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(limit);
  if (error) {
    console.error("[blog] getPublishedBlogPosts:", error.message);
    return [];
  }
  return data ?? [];
}

export async function getBlogPostBySlug(
  slug: string,
): Promise<BlogPost | null> {
  const { data, error } = await supabase
    .from("blog_posts")
    .select(BLOG_SELECT)
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  if (error) {
    console.error("[blog] getBlogPostBySlug:", error.message);
    return null;
  }
  return data;
}

export function getLocalizedBlogField(
  post: BlogPost,
  field: "title" | "excerpt" | "content",
  locale: string,
): string {
  const map: Record<string, Record<string, string>> = {
    title: {
      lo: post.title_lo,
      th: post.title_th,
      en: post.title_en,
      vi: post.title_vi,
    },
    excerpt: {
      lo: post.excerpt_lo,
      th: post.excerpt_th,
      en: post.excerpt_en,
      vi: post.excerpt_vi,
    },
    content: {
      lo: post.content_lo,
      th: post.content_th,
      en: post.content_en,
      vi: post.content_vi,
    },
  };
  const values = map[field];
  return (
    values[locale] || values.lo || values.th || values.en || values.vi || ""
  );
}
