import Markdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';

const components: Components = {
  a: ({ href, title, children }) => (
    <a href={href} title={title} target="_blank" rel="noopener noreferrer">{children}</a>
  ),
  img: ({ src, alt, title }) => src
    ? <img src={src} alt={alt ?? ''} title={title} loading="lazy" referrerPolicy="no-referrer" />
    : null,
  table: ({ children }) => <div className="research-markdown-table"><table>{children}</table></div>,
};

function sourceUrl(value: string, baseUrl?: string) {
  if (!value.trim()) return undefined;
  try {
    const url = new URL(value, baseUrl);
    if (url.protocol === 'https:' || url.protocol === 'http:') return url.href;
  } catch {
    return undefined;
  }
}

export default function ResearchMarkdown({ content, url }: { content: string; url?: string }) {
  return <div className="research-markdown">
    <Markdown skipHtml remarkPlugins={[remarkGfm]} components={components}
      urlTransform={value => sourceUrl(value, url)}>
      {content}
    </Markdown>
  </div>;
}
