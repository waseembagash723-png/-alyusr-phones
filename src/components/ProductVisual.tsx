import React, { useState } from 'react';
import { Laptop, Smartphone } from 'lucide-react';

interface Props {
  src: string;
  alt: string;
  className?: string;
  categoryId?: string;
}

export const ProductVisual: React.FC<Props> = ({ src, alt, className = '', categoryId }) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-slate-500 p-4 ${className}`}
      >
        {categoryId === 'laptops' || categoryId === 'tvs' ? (
          <Laptop className="w-10 h-10 text-blue-700/70" />
        ) : (
          <Smartphone className="w-10 h-10 text-blue-700/70" />
        )}
        <span className="mt-2 text-xs font-medium text-center line-clamp-2">{alt}</span>
      </div>
    );
  }

  const resolvedSrc =
    src && src.startsWith('/') && !src.startsWith('//')
      ? `${import.meta.env.BASE_URL}${src.slice(1)}`
      : src;

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
