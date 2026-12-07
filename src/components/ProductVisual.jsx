import React, { useState } from 'react';

export default function ProductVisual({ article, className = 'aspect-[4/3]' }) {
  const [imgError, setImgError] = useState(false);
  const src = !imgError && article?.image_url ? article.image_url : '/images-articles/adaptateur_chargeur_rapide_67w.png';
  const isWhiteStudio = src.includes('images-articles-v2');

  return (
    <div className={`relative w-full overflow-hidden ${isWhiteStudio ? 'bg-white' : 'bg-[#ECEFF3]'} ${className}`}>
      <img
        src={src}
        alt={article?.libelle || 'Produit BADRPHONE'}
        onError={() => setImgError(true)}
        className={`w-full h-full object-center group-hover:scale-105 transition-transform duration-500 block ${
          isWhiteStudio ? 'object-contain p-1' : 'object-cover'
        }`}
        loading="lazy"
      />
    </div>
  );
}
