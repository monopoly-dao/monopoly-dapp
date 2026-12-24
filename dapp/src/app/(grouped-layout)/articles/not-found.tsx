import Link from 'next/link';

export default function ArticleNotFound() {
  return (
    <section className='px-[5%] sm:px-[7%] my-20'>
      <h1 className='text-3xl font-medium mb-5'>Article unavailable</h1>
      <Link className='text-navy underline underline-offset-4' href='/articles'>
        Back to articles
      </Link>
    </section>
  );
}
