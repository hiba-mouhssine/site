import React, { useEffect, useState } from 'react';
import { Lock, Plus, Trash2, Edit3, Database, Package, Layers, ShoppingCart, Mail, Building2, LogOut } from 'lucide-react';
import { formatDH, useStore } from '../context/StoreContext';

export default function AdminPage() {
  const { refreshBootstrap, notify, univers } = useStore();
  const [token, setToken] = useState(() => localStorage.getItem('bp_admin_token') || '');
  const [creds, setCreds] = useState({ username: 'admin', password: '' });
  const [tab, setTab] = useState('articles');

  const [stats, setStats] = useState(null);
  const [articles, setArticles] = useState([]);
  const [familles, setFamilles] = useState([]);
  const [commandes, setCommandes] = useState([]);
  const [b2b, setB2b] = useState([]);
  const [messages, setMessages] = useState([]);
  const [q, setQ] = useState('');

  // Formulaire Nouvel Article / Édition
  const [editingArt, setEditingArt] = useState(null);
  const [artForm, setArtForm] = useState({
    libelle: '',
    code: '',
    prix_vente: '',
    prix_ancien: '',
    stock_reel: '10',
    famille_id: '',
    image_url: '',
  });
  const [newFamName, setNewFamName] = useState('');
  const [newFamUnivers, setNewFamUnivers] = useState('telephones-batteries');

  const authHeaders = () => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  });

  const loadAll = async () => {
    if (!token) return;
    try {
      const [sRes, fRes, aRes, cRes, bRes, mRes] = await Promise.all([
        fetch('/api/admin/stats', { headers: authHeaders() }),
        fetch('/api/admin/familles', { headers: authHeaders() }),
        fetch(`/api/admin/articles?q=${encodeURIComponent(q)}&limit=30`, { headers: authHeaders() }),
        fetch('/api/admin/commandes', { headers: authHeaders() }),
        fetch('/api/admin/b2b', { headers: authHeaders() }),
        fetch('/api/admin/messages', { headers: authHeaders() }),
      ]);
      if (sRes.status === 401) {
        setToken('');
        localStorage.removeItem('bp_admin_token');
        return;
      }
      setStats(await sRes.json());
      const fJson = await fRes.json();
      setFamilles(fJson.familles || []);
      const aJson = await aRes.json();
      setArticles(aJson.items || []);
      setCommandes((await cRes.json()).commandes || []);
      setB2b((await bRes.json()).demandes || []);
      setMessages((await mRes.json()).messages || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadAll();
  }, [token, q]);

  const handleLogin = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(creds),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || 'Échec connexion', 'error');
    } else {
      localStorage.setItem('bp_admin_token', data.token);
      setToken(data.token);
      notify('Connecté au Back-Office BADRPHONE');
    }
  };

  const saveArticle = async (e) => {
    e.preventDefault();
    const url = editingArt ? `/api/admin/articles/${editingArt.id}` : '/api/admin/articles';
    const method = editingArt ? 'PUT' : 'POST';
    const res = await fetch(url, {
      method,
      headers: authHeaders(),
      body: JSON.stringify(artForm),
    });
    if (res.ok) {
      notify(editingArt ? 'Produit mis à jour' : 'Produit créé');
      setEditingArt(null);
      setArtForm({ libelle: '', code: '', prix_vente: '', prix_ancien: '', stock_reel: '10', famille_id: familles[0]?.id || '', image_url: '' });
      loadAll();
      refreshBootstrap();
    } else {
      const err = await res.json();
      notify(err.error || 'Erreur enregistrement', 'error');
    }
  };

  const deleteArticle = async (id) => {
    if (!confirm('Supprimer ce produit ?')) return;
    await fetch(`/api/admin/articles/${id}`, { method: 'DELETE', headers: authHeaders() });
    loadAll();
    refreshBootstrap();
  };

  const createFamily = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/admin/familles', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ libelle: newFamName, groupe_univers: newFamUnivers }),
    });
    if (res.ok) {
      setNewFamName('');
      notify('Nouvelle catégorie ajoutée');
      loadAll();
      refreshBootstrap();
    }
  };

  const updateOrderStatus = async (id, statut) => {
    await fetch(`/api/admin/commandes/${id}/statut`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ statut }),
    });
    notify(`Commande #${id} -> ${statut}`);
    loadAll();
  };

  if (!token) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white rounded-3xl border border-[#E2E8F0] p-8 shadow-lg space-y-5">
          <div className="w-12 h-12 rounded-2xl bg-[#0B132B] text-[#22D3EE] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <div className="text-center">
            <h1 className="font-display font-extrabold text-xl text-[#0B132B]">Administration BADRPHONE</h1>
            <p className="text-xs text-[#64748B] mt-1">Gestion des Catégories, Produits &amp; Commandes</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-3">
            <input
              required
              placeholder="Identifiant"
              value={creds.username}
              onChange={(e) => setCreds({ ...creds, username: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-[#CBD5E1] text-sm"
            />
            <input
              required
              type="password"
              placeholder="Mot de passe"
              value={creds.password}
              onChange={(e) => setCreds({ ...creds, password: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-[#CBD5E1] text-sm"
            />
            <button type="submit" className="w-full py-3 rounded-xl bg-[#1D4ED8] text-white font-bold text-sm cursor-pointer">
              Se connecter
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="bp-container py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-2xl text-[#0B132B]">Back-Office Boutique</h1>
          <p className="text-xs text-[#64748B] inline-flex items-center gap-1.5">
            <Database className="w-3.5 h-3.5 text-[#10B981]" />
            Moteur BDD actif : <strong className="uppercase">{stats?.db_mode || '...'}</strong>
          </p>
        </div>
        <button
          onClick={() => {
            localStorage.removeItem('bp_admin_token');
            setToken('');
          }}
          className="px-4 py-2 rounded-xl border border-[#CBD5E1] bg-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <LogOut className="w-4 h-4" /> Déconnexion
        </button>
      </div>

      {/* KPIs */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4">
            <div className="text-xs text-[#64748B]">Catégories / Produits</div>
            <div className="text-2xl font-extrabold text-[#0B132B] mt-1">{stats.familles_total} / {stats.articles_total}</div>
          </div>
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4">
            <div className="text-xs text-[#64748B]">Commandes ({stats.commandes_en_attente} en attente)</div>
            <div className="text-2xl font-extrabold text-[#1D4ED8] mt-1">{stats.commandes_total}</div>
          </div>
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4">
            <div className="text-xs text-[#64748B]">CA Commandes Web</div>
            <div className="text-2xl font-extrabold text-[#10B981] mt-1">{formatDH(stats.ca_total)}</div>
          </div>
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4">
            <div className="text-xs text-[#64748B]">B2B / Messages</div>
            <div className="text-2xl font-extrabold text-[#0284C7] mt-1">{stats.b2b_nouvelles} / {stats.messages_non_lus}</div>
          </div>
        </div>
      )}

      {/* Onglets */}
      <div className="flex flex-wrap gap-2">
        {[
          ['articles', 'Produits', Package],
          ['familles', 'Catégories', Layers],
          ['commandes', 'Commandes', ShoppingCart],
          ['b2b', 'Demandes B2B', Building2],
          ['messages', 'Messages SAV', Mail],
        ].map(([k, lbl, Icon]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer ${
              tab === k ? 'bg-[#1D4ED8] text-white' : 'bg-white border border-[#E2E8F0] text-[#334155]'
            }`}
          >
            <Icon className="w-4 h-4" /> {lbl}
          </button>
        ))}
      </div>

      {/* Onglet Articles */}
      {tab === 'articles' && (
        <div className="space-y-6">
          <form onSubmit={saveArticle} className="bg-white rounded-2xl border border-[#E2E8F0] p-5 grid grid-cols-1 sm:grid-cols-4 gap-3">
            <h3 className="sm:col-span-4 font-display font-bold text-sm text-[#0B132B]">
              {editingArt ? `Modifier : ${editingArt.libelle}` : 'Ajouter un nouveau produit'}
            </h3>
            <input required placeholder="Nom du produit *" value={artForm.libelle} onChange={(e) => setArtForm({ ...artForm, libelle: e.target.value })} className="sm:col-span-2 px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs" />
            <input placeholder="Code SKU" value={artForm.code} onChange={(e) => setArtForm({ ...artForm, code: e.target.value })} className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs" />
            <select required value={artForm.famille_id} onChange={(e) => setArtForm({ ...artForm, famille_id: e.target.value })} className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs bg-white">
              <option value="">Catégorie *</option>
              {familles.map((f) => <option key={f.id} value={f.id}>{f.libelle}</option>)}
            </select>
            <input required type="number" step="0.01" placeholder="Prix vente DH *" value={artForm.prix_vente} onChange={(e) => setArtForm({ ...artForm, prix_vente: e.target.value })} className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs" />
            <input type="number" step="0.01" placeholder="Ancien prix barré (opt.)" value={artForm.prix_ancien} onChange={(e) => setArtForm({ ...artForm, prix_ancien: e.target.value })} className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs" />
            <input type="number" placeholder="Stock réel" value={artForm.stock_reel} onChange={(e) => setArtForm({ ...artForm, stock_reel: e.target.value })} className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs" />
            <input placeholder="URL image (optionnel)" value={artForm.image_url} onChange={(e) => setArtForm({ ...artForm, image_url: e.target.value })} className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs" />
            <div className="sm:col-span-4 flex gap-2">
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#1D4ED8] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer">
                <Plus className="w-4 h-4" /> {editingArt ? 'Enregistrer' : 'Créer produit'}
              </button>
              {editingArt && (
                <button type="button" onClick={() => setEditingArt(null)} className="px-4 py-2 rounded-xl border border-[#CBD5E1] text-xs font-bold cursor-pointer">
                  Annuler
                </button>
              )}
            </div>
          </form>

          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5">
            <input
              placeholder="Rechercher un produit par nom, code ou code-barres..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="w-full mb-4 px-4 py-2.5 rounded-xl border border-[#CBD5E1] text-sm"
            />
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[#64748B]">
                    <th className="py-2.5">Code</th>
                    <th className="py-2.5">Produit</th>
                    <th className="py-2.5">Catégorie</th>
                    <th className="py-2.5">Achat HT</th>
                    <th className="py-2.5">Vente TTC</th>
                    <th className="py-2.5">Stock</th>
                    <th className="py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {articles.map((a) => (
                    <tr key={a.id}>
                      <td className="py-2.5 font-mono">{a.code}</td>
                      <td className="py-2.5 font-bold text-[#0B132B]">{a.libelle}</td>
                      <td className="py-2.5">{a.famille_libelle}</td>
                      <td className="py-2.5 text-[#64748B]">{formatDH(a.prix_achat_ht)}</td>
                      <td className="py-2.5 font-bold text-[#1D4ED8]">{formatDH(a.prix_vente)}</td>
                      <td className="py-2.5">{a.stock_reel}</td>
                      <td className="py-2.5 text-right space-x-2">
                        <button
                          onClick={() => {
                            setEditingArt(a);
                            setArtForm({
                              libelle: a.libelle,
                              code: a.code,
                              prix_vente: String(a.prix_vente),
                              prix_ancien: a.prix_ancien ? String(a.prix_ancien) : '',
                              stock_reel: String(a.stock_reel),
                              famille_id: String(a.famille_id),
                              image_url: a.image_url || '',
                            });
                          }}
                          className="text-[#1D4ED8] hover:underline cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4 inline" />
                        </button>
                        <button onClick={() => deleteArticle(a.id)} className="text-[#E11D48] cursor-pointer">
                          <Trash2 className="w-4 h-4 inline" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Onglet Familles */}
      {tab === 'familles' && (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-5">
          <form onSubmit={createFamily} className="flex flex-wrap gap-3">
            <input required placeholder="Nom nouvelle catégorie" value={newFamName} onChange={(e) => setNewFamName(e.target.value)} className="flex-1 px-3.5 py-2 rounded-xl border border-[#CBD5E1] text-sm" />
            <select value={newFamUnivers} onChange={(e) => setNewFamUnivers(e.target.value)} className="px-3.5 py-2 rounded-xl border border-[#CBD5E1] text-sm bg-white">
              {Object.entries(univers).map(([k, u]) => <option key={k} value={k}>{u.titre}</option>)}
            </select>
            <button type="submit" className="px-4 py-2 rounded-xl bg-[#1D4ED8] text-white text-xs font-bold cursor-pointer">+ Ajouter Catégorie</button>
          </form>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {familles.map((f) => (
              <div key={f.id} className="p-3.5 rounded-xl border border-[#E2E8F0] flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-[#0B132B]">{f.libelle}</div>
                  <div className="text-[#64748B]">Code: {f.code} • {f.nb_articles} produits</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Onglet Commandes */}
      {tab === 'commandes' && (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-3">
          {commandes.length === 0 ? (
            <p className="text-sm text-[#64748B]">Aucune commande pour le moment.</p>
          ) : (
            commandes.map((c) => (
              <div key={c.id} className="p-4 rounded-2xl border border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs space-y-1">
                  <div className="font-mono font-bold text-sm text-[#0B132B]">{c.numero_commande} — {formatDH(c.total)}</div>
                  <div>{c.client_nom} ({c.client_telephone}) • {c.ville_nom} — {c.adresse}</div>
                  <div className="text-[#64748B]">
                    {c.lignes?.map((l) => `${l.quantite}x ${l.libelle}`).join(', ')}
                  </div>
                </div>
                <select
                  value={c.statut}
                  onChange={(e) => updateOrderStatus(c.id, e.target.value)}
                  className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs font-bold bg-white"
                >
                  {['En attente', 'Confirmée', 'En préparation', 'Expédiée', 'Livrée', 'Annulée'].map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'b2b' && (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-3 text-xs">
          {b2b.length === 0 ? <p className="text-[#64748B]">Aucune demande B2B.</p> : b2b.map((d) => (
            <div key={d.id} className="p-4 rounded-xl border border-[#E2E8F0]">
              <div className="font-bold text-sm">{d.entreprise} ({d.contact_nom}) — {d.telephone}</div>
              <div className="text-[#64748B] mt-1">{d.famille_interet} • Qté: {d.quantite_estimee} • {d.ville}</div>
              <p className="mt-2 text-[#0F172A]">{d.message}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'messages' && (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-3 text-xs">
          {messages.length === 0 ? <p className="text-[#64748B]">Aucun message.</p> : messages.map((m) => (
            <div key={m.id} className="p-4 rounded-xl border border-[#E2E8F0]">
              <div className="font-bold text-sm">{m.sujet} — {m.nom} ({m.telephone})</div>
              <p className="mt-1 text-[#0F172A]">{m.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

