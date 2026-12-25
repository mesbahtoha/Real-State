import type { Metadata } from 'next';
import { FaqList } from '@/components/content/FaqList';
import { ButtonLink } from '@/components/ui/Button';
import { EmptyState, PageIntro } from '@/components/ui/Feedback';
import { getFaqs, pageMetadata } from '@/lib/server-api';
import { jsonLd } from '@/lib/utils';

export const revalidate = 300;
export const generateMetadata = (): Promise<Metadata> =>
  pageMetadata('faq', '/faq', { title: 'Common questions', description: 'Answers about listings, visits and prices.' });

export default async function FaqPage() {
  const items = await getFaqs();
  return (
    <>
      <PageIntro title="Common questions" />
      <div className="page py-12">
        {items.length ? (
          <div className="max-w-3xl">
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={jsonLd({
                '@context': 'https://schema.org',
                '@type': 'FAQPage',
                mainEntity: items.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
              })}
            />
            <FaqList items={items} />
            <p className="mt-10 flex flex-wrap items-center gap-4 text-lg">
              Still have a question?
              <ButtonLink href="/contact">Ask us</ButtonLink>
            </p>
          </div>
        ) : (
          <EmptyState title="No questions answered here yet" description="Ask us directly and we will call you back." action={<ButtonLink href="/contact">Ask a question</ButtonLink>} />
        )}
      </div>
    </>
  );
}
