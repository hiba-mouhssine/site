import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

const NOINDEX_PATHS = ['/acces/', '/panier', '/commander', '/mon-compte', '/favoris', '/comparer', '/espace-technicien', '/pro/'];

function setMetaTag(selector, attrName, attrVal, content) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrVal);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(url) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

export function useProductSchema(produit) {
  useEffect(() => {
    if (!produit || typeof document === 'undefined') return undefined;

    const origin = window.location.origin;
    const imgUrl = produit.image_url?.startsWith('http')
      ? produit.image_url
      : `${origin}${produit.image_url || '/images-articles/adaptateur_chargeur_rapide_67w.webp'}`;

    const schema = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: produit.libelle,
      sku: produit.code,
      image: [imgUrl],
      description: (produit.description || `${produit.libelle} chez BADRPHONE Agadir`).slice(0, 160),
      brand: {
        '@type': 'Brand',
        name: produit.marque_nom || 'BADRPHONE',
      },
      offers: {
        '@type': 'Offer',
        url: window.location.href,
        priceCurrency: 'MAD',
        price: Number(produit.prix_vente || 0).toFixed(2),
        availability: Number(produit.stock_reel) > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        seller: {
          '@type': 'Organization',
          name: 'BADRPHONE',
        },
      },
    };

    const scriptId = 'bp-product-jsonld';
    let script = document.getElementById(scriptId);
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(schema);

    const title = `${produit.libelle} | BADRPHONE`.slice(0, 60);
    const desc = `${produit.libelle} à ${Number(produit.prix_vente || 0).toFixed(2)} DH chez BADRPHONE Agadir. Livraison rapide partout au Maroc.`.slice(0, 160);
    document.title = title;
    setMetaTag('meta[name="description"]', 'name', 'description', desc);
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', title);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', desc);
    setMetaTag('meta[property="og:image"]', 'property', 'og:image', imgUrl);

    return () => {
      const existing = document.getElementById(scriptId);
      if (existing) existing.remove();
    };
  }, [produit]);
}

export default function SeoHead() {
  const { pathname } = useLocation();
  const { t } = useStore();

  useEffect(() => {
    const origin = window.location.origin;
    const cleanPath = pathname || '/';
    const canonical = `${origin}${cleanPath}`;
    const isNoIndex = NOINDEX_PATHS.some((p) => cleanPath.startsWith(p));

    const routeMeta = (() => {
      if (cleanPath === '/') {
        return {
          title: t('BADRPHONE Agadir | Téléphones, Accessoires & Réparation', 'BADRPHONE أكادير | تيليفونات، أكسسوارات وإصلاح'),
          desc: t(
            'Boutique BADRPHONE à Hay El Mohamadi, Agadir : téléphones, chargeurs rapides, accessoires et atelier réparation 7j/7.',
            'متجر BADRPHONE فالحي المحمدي، أكادير : هواتف، شارجورات سريعين، أكسسوارات وورشة إصلاح 7/7.'
          ),
        };
      }
      if (cleanPath.startsWith('/boutique') || cleanPath.startsWith('/categorie') || cleanPath.startsWith('/famille')) {
        return {
          title: t('Boutique High-Tech & Accessoires | BADRPHONE', 'متجر الهواتف والأكسسوارات | BADRPHONE'),
          desc: t(
            'Catalogue BADRPHONE : batteries, chargeurs GaN, câbles USB-C, écouteurs, smartwatches et accessoires certifiés.',
            'تصفح متجر BADRPHONE : باتريات، شارجورات، كابليات، إيكوتور، مكانات ذكية وأكسسوارات أصلية.'
          ),
        };
      }
      if (cleanPath.startsWith('/categories') || cleanPath.startsWith('/familles')) {
        return {
          title: t('Catégories Téléphonie & Accessoires | BADRPHONE', 'جميع الأصناف | BADRPHONE'),
          desc: t(
            'Parcourez toutes les catégories BADRPHONE : chargeurs, batteries externes, audio Bluetooth, gaming et supports.',
            'تصفح جميع أصناف BADRPHONE : شارجورات، باور بانك، صوتيات، گيمينغ وسوبور.'
          ),
        };
      }
      if (cleanPath.startsWith('/packs-offres')) {
        return {
          title: t('Promotions & Offres Spéciales | BADRPHONE', 'التخفيضات والعروض | BADRPHONE'),
          desc: t(
            'Profitez des promotions BADRPHONE sur les chargeurs, écouteurs, smartwatches et accessoires à Agadir et au Maroc.',
            'استفد من تخفيضات وعروض BADRPHONE على الشارجورات، الإيكوتور، المكانات والأكسسوارات.'
          ),
        };
      }
      if (cleanPath.startsWith('/nos-marques')) {
        return {
          title: t('Nos Marques : Apple, Samsung, JBL | BADRPHONE', 'الماركات ديالنا | BADRPHONE'),
          desc: t(
            'Découvrez nos marques : Apple iOS, Samsung, Xiaomi, Huawei, JBL, Nokia, Sony, Ugreen, Dinex et Jawda.',
            'كتاشف جميع الماركات عند BADRPHONE : آيفون، سامسونج، شاومي، هواوي، JBL و Ugreen.'
          ),
        };
      }
      if (cleanPath.startsWith('/services')) {
        return {
          title: t('Atelier Réparation & Préparation | BADRPHONE', 'ورشة الإصلاح وتحضير الهواتف | BADRPHONE'),
          desc: t(
            'Réparation afficheur, connecteur de charge, flashage, nettoyage complet et pose incassable à Agadir (10h–23h).',
            'إصلاح الشاشة، الشارج، الفلاش، التنظيف وتركيب incassable فأكادير من 10:00 لـ 23:00.'
          ),
        };
      }
      if (cleanPath.startsWith('/notre-location') || cleanPath.startsWith('/location')) {
        return {
          title: t('Notre Location à Hay El Mohamadi | BADRPHONE', 'الموقع ديالنا بأكادير | BADRPHONE'),
          desc: t(
            'Visitez BADRPHONE à Hay El Mohamadi, Agadir. Ouvert du lundi au dimanche de 10h00 à 23h00.',
            'زور محل BADRPHONE فالحي المحمدي، أكادير. مفتوح من الإثنين للأحد من 10:00 إلى 23:00.'
          ),
        };
      }
      if (cleanPath.startsWith('/contact')) {
        return {
          title: t('Contact Boutique Agadir | BADRPHONE', 'تواصل معانا | BADRPHONE'),
          desc: t(
            'Contactez BADRPHONE au +212 6 63 27 78 87 ou sur WhatsApp. Hay El Mohamadi, Agadir.',
            'تواصل مع BADRPHONE على الرقم +212 6 63 27 78 87. الحي المحمدي، أكادير.'
          ),
        };
      }
      return {
        title: 'BADRPHONE Agadir | Téléphones & Réparation',
        desc: 'Boutique BADRPHONE à Hay El Mohamadi, Agadir — téléphones, accessoires certifiés et réparation mobile.',
      };
    })();

    const finalTitle = routeMeta.title.slice(0, 60);
    const finalDesc = routeMeta.desc.slice(0, 160);
    const ogImg = `${origin}/logo-badrphone.webp`;

    document.title = finalTitle;
    setCanonical(canonical);
    setMetaTag('meta[name="description"]', 'name', 'description', finalDesc);
    setMetaTag('meta[name="robots"]', 'name', 'robots', isNoIndex ? 'noindex, nofollow' : 'index, follow');
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', finalTitle);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', finalDesc);
    setMetaTag('meta[property="og:url"]', 'property', 'og:url', canonical);
    setMetaTag('meta[property="og:image"]', 'property', 'og:image', ogImg);
    setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', finalTitle);
    setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', finalDesc);
    setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', ogImg);
  }, [pathname, t]);

  return null;
}

