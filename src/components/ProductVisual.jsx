import React, { useState } from 'react';

export default function ProductVisual({ article, className = 'aspect-[4/3]' }) {
  const [imgError, setImgError] = useState(false);
  const src = !imgError && article?.image_url ? article.image_url : '/images-articles/adaptateur_chargeur_rapide_67w.png';

  return (
    <div className={`relative w-full overflow-hidden bg-[#ECEFF3] ${className}`}>
      <img
        src={src}
        alt={article?.libelle || 'Produit BADRPHONE'}
        onError={() => setImgError(true)}
        className="w-full h-full object-cover object-center scale-[1.03] group-hover:scale-110 transition-transform duration-500 block"
        loading="lazy"
      />
    </div>
  );
}
