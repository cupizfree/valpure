// Artikel - konten tinggal di content/cms.json (dikelola lewat /valadmin).
// Slug lama dipertahankan supaya tautan yang sudah tersebar tidak mati.

import cms from '../../content/cms.json';

export type ArticleBullet = { title: string; text: string };
export type ArticleSource = { label: string; href: string };

export type Article = {
  slug: string;
  title: string;
  dek: string;
  paragraphs: string[];
  bullets: ArticleBullet[];
  closing: string;
  sources: ArticleSource[];
  photo?: string;
};

export const articles: Article[] = cms.articles;

export const articleBySlug = (slug: string) => articles.find((a) => a.slug === slug) ?? null;
