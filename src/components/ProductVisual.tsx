import React, { useEffect, useState } from 'react';
import { Laptop, Smartphone } from 'lucide-react';
import heroPhoneImg from '../assets/images/hero_flagship_phone_1797088555903.jpg';
import heroLaptopImg from '../assets/images/hero_laptop_studio_1797088557539.jpg';
import phoneProImg from '../assets/images/product_smartphone_pro_1797088557119.jpg';
import laptopProImg from '../assets/images/product_laptop_ultrabook_1797088557866.jpg';
import audioWatchImg from '../assets/images/product_audio_watch_1797088558280.jpg';
import homeApplianceImg from '../assets/images/product_home_appliance_1797088559324.jpg';

const BUNDLED_IMAGE_MAP: Record<string, string> = {
  'hero_flagship_phone_1797088555903.jpg': heroPhoneImg,
  'hero_laptop_studio_1797088557539.jpg': heroLaptopImg,
  'product_smartphone_pro_1797088557119.jpg': phoneProImg,
  'product_laptop_ultrabook_1797088557866.jpg': laptopProImg,
  'product_audio_watch_1797088558280.jpg': audioWatchImg,
  'product_home_appliance_1797088559324.jpg': homeApplianceImg,
};

function resolveAssetSrc(rawSrc: string): string {
  if (!rawSrc) return '';
  const clean = rawSrc.trim();
  for (const [filename, bundledUrl] of Object.entries(BUNDLED_IMAGE_MAP)) {
    if (clean.endsWith(filename)) {
      return bundledUrl;
    }
  }
  if (clean.startsWith('/') && !clean.startsWith('//')) {
    return `${import.meta.env.BASE_URL}${clean.slice(1)}`;
  }
  return clean;
}

interface Props {
  src: string;
  alt: string;
  className?: string;
  categoryId?: string;
}

export const ProductVisual: React.FC<Props> = ({ src, alt, className = '', categoryId }) => {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = resolveAssetSrc(src);

  useEffect(() => {
    setFailed(false);
  }, [resolvedSrc]);

  if (failed || !resolvedSrc) {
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

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      loading="eager"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
