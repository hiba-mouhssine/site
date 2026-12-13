import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

const StoreContext = createContext(null);

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function detectInitialLang() {
  if (typeof window === 'undefined') return 'fr';
  const params = new URLSearchParams(window.location.search);
  const qLang = (params.get('lang') || '').toLowerCase();
  if (['ary', 'darija', 'ar', 'ma'].includes(qLang)) return 'ary';
  if (qLang === 'fr') return 'fr';
  try {
    const saved = localStorage.getItem('bp_lang_v1');
    if (saved === 'ary' || saved === 'fr') return saved;
  } catch {}
  return 'fr';
}

export function formatDH(val, lang = 'fr') {
  const num = Number(val || 0);
  const formatted = num.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return lang === 'ary' ? `${formatted} درهم` : `${formatted} DH`;
}

export function StoreProvider({ children }) {
  const [lang, setLangState] = useState(detectInitialLang);
  const [bootstrap, setBootstrap] = useState({
    parametres: {
      boutique_nom: 'BADRPHONE',
      telephone: '+212 6 63 27 78 87',
      whatsapp: '212702911187',
      instagram: 'https://www.instagram.com/badrphonne',
      instagram_handle: '@badrphonne',
      adresse_agadir: 'Hay El Mohamadi, Agadir, Maroc',
      email_support: 'support@badrphone.ma',
      email_b2b: 'b2b@badrphone.ma',
      seuil_livraison_gratuite: '350',
      seuil_acompte: '1000',
      montant_acompte: '100',
      activer_b2b: '0',
    },
    univers: {},
    familles: [],
    marques: [],
    regions: [],
    loaded: false,
  });

  const [cart, setCart] = useState(() => readStorage('bp_cart_v1', []));
  const [wishlist, setWishlist] = useState(() => readStorage('bp_wishlist_v1', []));
  const [compareList, setCompareList] = useState(() => readStorage('bp_compare_v1', []));
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [quickViewArticle, setQuickViewArticle] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [techToken, setTechToken] = useState(() => {
    try {
      return localStorage.getItem('bp_tech_token') || '';
    } catch {
      return '';
    }
  });
  const [technicien, setTechnicien] = useState(null);

  const techAuthHeaders = (extra = {}) =>
    techToken ? { ...extra, Authorization: `Bearer ${techToken}` } : { ...extra };

  const syncCartWithCurrentPricing = async (tokenOverride = techToken) => {
    setCart((prev) => {
      if (!prev.length) return prev;
      const ids = prev.map((i) => i.id);
      const hdrs = { 'Content-Type': 'application/json' };
      if (tokenOverride) hdrs.Authorization = `Bearer ${tokenOverride}`;
      fetch('/api/articles/batch', {
        method: 'POST',
        headers: hdrs,
        body: JSON.stringify({ ids }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (!d?.items) return;
          const map = new Map(d.items.map((a) => [Number(a.id), a]));
          setCart((curr) =>
            curr.map((item) => {
              const fresh = map.get(Number(item.id));
              return fresh
                ? {
                    ...item,
                    prix_vente: Number(fresh.prix_vente),
                    prix_ancien: fresh.prix_ancien ? Number(fresh.prix_ancien) : null,
                    is_prix_technicien: Boolean(fresh.is_prix_technicien),
                  }
                : item;
            })
          );
        })
        .catch(() => {});
      return prev;
    });
  };

  const loginTechnicien = (token, techData) => {
    try {
      localStorage.setItem('bp_tech_token', token);
    } catch {}
    setTechToken(token);
    setTechnicien(techData);
    syncCartWithCurrentPricing(token);
  };

  const logoutTechnicien = () => {
    try {
      localStorage.removeItem('bp_tech_token');
    } catch {}
    setTechToken('');
    setTechnicien(null);
    syncCartWithCurrentPricing('');
  };

  const setLang = (nextLang) => {
    const clean = nextLang === 'ary' ? 'ary' : 'fr';
    setLangState(clean);
    try {
      localStorage.setItem('bp_lang_v1', clean);
    } catch {}
  };

  useEffect(() => {
    document.documentElement.dir = lang === 'ary' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang === 'ary' ? 'ar-MA' : 'fr';
  }, [lang]);

  const isDarija = lang === 'ary';
  const t = (frText, aryText) => (isDarija ? aryText : frText);
  const formatPrice = (val) => formatDH(val, lang);

  const refreshBootstrap = async () => {
    try {
      const res = await fetch('/api/bootstrap');
      if (res.ok) {
        const data = await res.json();
        setBootstrap({ ...data, loaded: true });
      }
    } catch (err) {
      console.error('Bootstrap error:', err);
    }
  };

  useEffect(() => {
    refreshBootstrap();
  }, []);

  useEffect(() => {
    if (!techToken) {
      setTechnicien(null);
      return;
    }
    fetch('/api/technicien/me', { headers: { Authorization: `Bearer ${techToken}` } })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.technicien) {
          setTechnicien(d.technicien);
        } else {
          logoutTechnicien();
        }
      })
      .catch(() => {});
  }, [techToken]);

  useEffect(() => {
    try {
      localStorage.setItem('bp_cart_v1', JSON.stringify(cart));
    } catch {}
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('bp_wishlist_v1', JSON.stringify(wishlist));
    } catch {}
  }, [wishlist]);

  useEffect(() => {
    try {
      localStorage.setItem('bp_compare_v1', JSON.stringify(compareList));
    } catch {}
  }, [compareList]);

  const notify = (message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 3200);
  };

  const addToCart = (article, qty = 1, openDrawer = true) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === article.id);
      if (existing) {
        return prev.map((i) => (i.id === article.id ? { ...i, qty: Math.min(99, i.qty + qty) } : i));
      }
      return [
        ...prev,
        {
          id: article.id,
          code: article.code,
          libelle: article.libelle,
          slug: article.slug,
          prix_vente: Number(article.prix_vente),
          prix_ancien: article.prix_ancien ? Number(article.prix_ancien) : null,
          famille_id: article.famille_id,
          famille_libelle: article.famille_libelle,
          marque_nom: article.marque_nom,
          image_url: article.image_url,
          specs: article.specs || {},
          qty,
        },
      ];
    });
    notify(isDarija ? `تزاد "${article.libelle}" للسلة` : `"${article.libelle}" ajouté au panier`);
    if (openDrawer) setIsCartOpen(true);
  };

  const updateCartQty = (id, qty) => {
    const cleanQty = Math.max(1, Math.min(99, Number(qty || 1)));
    setCart((prev) => prev.map((i) => (i.id === id ? { ...i, qty: cleanQty } : i)));
  };

  const removeFromCart = (id) => {
    setCart((prev) => prev.filter((i) => i.id !== id));
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (article) => {
    setWishlist((prev) => {
      const exists = prev.some((i) => i.id === article.id);
      if (exists) {
        notify(isDarija ? 'تحيد من المفضلة' : 'Retiré des favoris', 'info');
        return prev.filter((i) => i.id !== article.id);
      }
      notify(isDarija ? 'تزاد للمفضلة' : `Ajouté à votre liste d'envies`);
      return [...prev, article];
    });
  };

  const toggleCompare = (article) => {
    setCompareList((prev) => {
      const exists = prev.some((i) => i.id === article.id);
      if (exists) {
        notify(isDarija ? 'تحيد من المقارنة' : 'Retiré du comparateur', 'info');
        return prev.filter((i) => i.id !== article.id);
      }
      if (prev.length >= 4) {
        notify(isDarija ? 'أقصى حد هو 4 منتوجات فالمقارنة' : 'Maximum 4 produits dans le comparateur', 'error');
        return prev;
      }
      notify(isDarija ? `تزاد للمقارنة (${prev.length + 1}/4)` : `Ajouté au comparateur (${prev.length + 1}/4)`);
      return [...prev, article];
    });
  };

  const cartSummary = useMemo(() => {
    const count = cart.reduce((acc, i) => acc + i.qty, 0);
    const subtotal = cart.reduce((acc, i) => acc + i.prix_vente * i.qty, 0);
    const freeThreshold = Number(bootstrap.parametres?.seuil_livraison_gratuite || 350);
    return {
      count,
      subtotal: Math.round(subtotal * 100) / 100,
      freeThreshold,
      remainingForFree: Math.max(0, Math.round((freeThreshold - subtotal) * 100) / 100),
      progressPct: Math.min(100, Math.round((subtotal / freeThreshold) * 100)),
    };
  }, [cart, bootstrap.parametres]);

  const value = {
    ...bootstrap,
    lang,
    setLang,
    isDarija,
    t,
    formatPrice,
    refreshBootstrap,
    cart,
    cartSummary,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    isCartOpen,
    setIsCartOpen,
    wishlist,
    toggleWishlist,
    compareList,
    toggleCompare,
    quickViewArticle,
    setQuickViewArticle,
    notify,
    toasts,
    techToken,
    technicien,
    loginTechnicien,
    logoutTechnicien,
    techAuthHeaders,
  };

  return (
    <StoreContext.Provider value={value}>
      {children}
      {/* Toasts */}
      <div className="fixed top-20 inset-x-3 sm:inset-x-auto sm:end-4 sm:max-w-sm z-[90] flex flex-col gap-2 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto px-4 py-3 rounded-xl shadow-lg text-sm font-medium text-white flex items-center gap-2 transition-all ${
              toast.type === 'error'
                ? 'bg-[#E11D48]'
                : toast.type === 'info'
                ? 'bg-[#0B132B]'
                : 'bg-[#10B981]'
            }`}
          >
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore() {
  return useContext(StoreContext);
}
