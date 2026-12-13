import React, { useState } from 'react';

export default function ProductVisual({ article, className = 'aspect-[4/3]', priority = false }) {
  const [imgError, setImgError] = useState(false);
  const src = !imgError && article?.image_url ? article.image_url : '/images-articles/adaptateur_chargeur_rapide_67w.webp';
  const isWhiteStudio = src.includes('images-articles-v2') || src.includes('images-services');

  return (
    <div className={`relative w-full overflow-hidden ${isWhiteStudio ? 'bg-white' : 'bg-[#ECEFF3]'} ${className}`}>
      <img
        src={src}
        alt={article?.libelle || 'Produit BADRPHONE'}
        width={600}
        height={450}
        onError={() => setImgError(true)}
        className={`w-full h-full object-center group-hover:scale-105 transition-transform duration-500 block ${
          isWhiteStudio ? 'object-contain p-1' : 'object-cover'
        }`}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding="async"
      />
    </div>
  );
}
