
import { sanitizeHtml } from '@/utils/sanitize';

interface SafeHtmlContentProps {
  content: string;
  className?: string;
  preserveHeadingIds?: boolean;
}

export const SafeHtmlContent = ({ content, className, preserveHeadingIds = false }: SafeHtmlContentProps) => {
  const sanitizedContent = sanitizeHtml(content, preserveHeadingIds);
  
  return (
    <div 
      className={className}
      dangerouslySetInnerHTML={{ __html: sanitizedContent }}
    />
  );
};
