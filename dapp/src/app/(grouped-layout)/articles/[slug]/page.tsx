import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

import { articleOrigin, getReviewedArticle } from '@/lib/articles/server';

import '@/styles/article-content.css';

import ArticleDetailClient from './ArticleDetailClient';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const result = await getReviewedArticle((await params).slug);
  if (result.kind !== 'published') notFound();
  const { article } = result;
  const origin = await articleOrigin();
  const url = `${origin}/articles/${article.slug}`;

  return {
    title: article.title,
    description: article.description,
    alternates: { canonical: url },
    openGraph: {
      title: article.title,
      description: article.description,
      url,
      siteName: 'Settley',
      type: 'article',
      publishedTime: article.createdAt,
      modifiedTime: article.updatedAt,
      images: [article.image || '/images/landing-banner.png'],
    },
    twitter: {
      card: 'summary_large_image',
      title: article.title,
      description: article.description,
      images: [article.image || '/images/landing-banner.png'],
    },
  };
}

export default async function Page({ params }: Props) {
  const result = await getReviewedArticle((await params).slug);
  if (result.kind !== 'published') notFound();
  const { article } = result;
  const origin = await articleOrigin();
  const url = `${origin}/articles/${article.slug}`;
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.description,
    url,
    mainEntityOfPage: url,
    author: {
      '@type':
        article.author === 'Settley Research' ? 'Organization' : 'Person',
      name: article.author,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Settley',
      url: origin,
    },
    datePublished: article.createdAt,
    dateModified: article.updatedAt,
    image: `${origin}${article.image || '/images/landing-banner.png'}`,
  };

  return (
    <section className='px-[5%] sm:px-[7%] mt-10 mb-24'>
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, '\\u003c'),
        }}
      />
      <div className='max-w-3xl mx-auto'>
        <Link
          href='/articles'
          className='text-sm text-navy underline underline-offset-4'
        >
          Back to articles
        </Link>
        <article className='mt-8'>
          <h1 className='text-3xl sm:text-4xl font-medium text-navy leading-tight'>
            {article.title}
          </h1>
          <p className='mt-4 mb-8 text-dark-grey text-sm'>
            <time dateTime={article.createdAt}>
              {new Date(article.createdAt).toLocaleDateString('en-GB', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                timeZone: 'UTC',
              })}
            </time>
            {' · '}
            {article.author}
          </p>
          <div className='article-content font-inter'>
            <ReactMarkdown remarkPlugins={[remarkGfm]} skipHtml>
              {article.content}
            </ReactMarkdown>
          </div>
        </article>
        {article.cmsSlug && <ArticleDetailClient cmsSlug={article.cmsSlug} />}
      </div>
    </section>
  );
}
