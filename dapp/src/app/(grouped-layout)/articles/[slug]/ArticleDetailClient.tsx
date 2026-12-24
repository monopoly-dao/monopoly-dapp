'use client';

import ArticleComments from '@/components/ArticleComments';
import { useGetArticleQuery } from '@/api/articles';

// Comments keep the existing client-side API and use the CMS slug even when
// readers arrive via a historical public article URL. The reviewed editorial
// body is server rendered; a client fetch cannot replace it with unreviewed text.
export default function ArticleDetailClient({ cmsSlug }: { cmsSlug: string }) {
  const { data, isLoading, isError } = useGetArticleQuery({ slug: cmsSlug });
  if (isLoading || isError || !data?.data) return null;
  return <ArticleComments slug={cmsSlug} comments={data.data.comments || []} />;
}
