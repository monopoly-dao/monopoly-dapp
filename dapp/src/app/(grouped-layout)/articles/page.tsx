import { Metadata } from 'next';

import { articleOrigin, getReviewedArticles } from '@/lib/articles/server';

import ArticleCard from './_components/ArticleCard';

export async function generateMetadata(): Promise<Metadata> {
  const url = `${await articleOrigin()}/articles`;
  const title = 'Articles';
  const description =
    'Insights, guides and updates on real asset ownership and tokenization.';
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: 'Settley Articles',
      description,
      url,
      type: 'website',
      siteName: 'Settley',
      images: ['/images/og.png'],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'Settley Articles',
      description,
      images: ['/images/og.png'],
    },
  };
}

export default async function Page() {
  const articles = await getReviewedArticles();
  return (
    <section className='px-[5%] sm:px-[7%] mt-12 mb-24'>
      <h1 className='text-3xl font-medium mb-8'>Articles</h1>
      {articles.length ? (
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
          {articles.map((article) => (
            <ArticleCard key={article.slug} article={article} />
          ))}
        </div>
      ) : (
        <p className='text-dark-grey'>Articles are currently unavailable.</p>
      )}
    </section>
  );
}
