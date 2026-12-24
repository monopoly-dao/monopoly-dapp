import Link from 'next/link';

import type { ReviewedArticle } from '@/lib/articles/server';

export default function ArticleCard({ article }: { article: ReviewedArticle }) {
  const formattedDate = new Date(article.createdAt).toLocaleDateString(
    'en-GB',
    {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    }
  );

  return (
    <article className='rounded-lg border border-medium-grey bg-white hover:border-navy/60 transition-colors'>
      <Link href={`/articles/${article.slug}`} className='block h-full p-6'>
        <time dateTime={article.createdAt} className='text-xs text-dark-grey'>
          {formattedDate}
        </time>
        <h2 className='mt-4 mb-3 text-xl text-navy font-medium leading-tight'>
          {article.title}
        </h2>
        <p className='text-sm text-dark-grey leading-relaxed'>
          {article.description}
        </p>
        <p className='mt-5 font-medium text-navy text-sm underline underline-offset-4'>
          Read article
        </p>
      </Link>
    </article>
  );
}
