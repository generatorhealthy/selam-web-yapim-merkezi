import { Helmet } from 'react-helmet-async';
import ReactMarkdown from 'react-markdown';
import { Link } from 'react-router-dom';
import LegalShell from '@/components/legal/LegalShell';
import publication from '@/content/legal/publication.json';
import { isLegalPublished } from '@/lib/legalPublication.js';
import { disclosure, consent, call } from '@/content/legal/legalTexts.generated';

export type LegalDocument = keyof typeof publication.documents;
const texts = { disclosure, consent, call };
export default function LegalPage({ document, draft = false }: { document: LegalDocument; draft?: boolean }) {
  const entry = publication.documents[document];
  const published = isLegalPublished(entry) && !draft;
  return <>
    <Helmet>
      <title>{entry.title} | Doktorum Ol{published ? '' : ' – Yayın Adayı'}</title>
      <meta name="description" content={`Doktorum Ol ${entry.title.toLocaleLowerCase('tr')}.`} />
      <meta name="legal-document-version" content={publication.version} />
      {published && <meta name="legal-published-at" content={entry.published_at ?? undefined} />}
      <meta name="robots" content={published ? 'index, follow' : 'noindex, nofollow'} />
      {published && <link rel="canonical" href={`https://doktorumol.com.tr${entry.path}`} />}
    </Helmet>
    <LegalShell title={entry.title} updated={published ? entry.published_at : null} notice={!published && <p role="status" className="mb-6 border-l-4 border-destructive bg-destructive/10 p-4 text-sm text-destructive">Yayın adayı — {entry.blocking_reason ?? "İçerik değerlendirmesi bekleniyor."} Bu sayfa açık rıza kaydetmez.</p>}>
      <article className="min-w-0 break-words text-[15px] leading-relaxed">
        <ReactMarkdown components={{
          h1: p => <h1 {...p} />,
          h2: p => <h2 {...p} />,
          h3: p => <h3 className="mb-2 mt-6 text-lg font-semibold" {...p} />,
          p: p => <p className="my-3" {...p} />,
          ul: p => <ul {...p} />,
          ol: p => <ol {...p} />,
          a: ({ href, children }) => href?.startsWith('/') ? <Link to={href} className="text-primary underline underline-offset-4">{children}</Link> : <a href={href} className="text-primary underline underline-offset-4">{children}</a>,
        }}>{texts[document]}</ReactMarkdown>
      </article>
    </LegalShell>
  </>;
}