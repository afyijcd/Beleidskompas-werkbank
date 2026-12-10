/* Doorgeefdienst voor feedback zonder GitHub-account (Cloudflare Worker, gratis plan).
   De werkbank stuurt {titel, tekst}; deze dienst maakt er een issue van in de openbare feedback-repo.
   Het GitHub-token staat alleen hier, als geheim (GITHUB_TOKEN), nooit in het HTML-bestand.
   Geef het token zo weinig mogelijk rechten: fine-grained, alleen de feedback-repo, alleen Issues: read and write. */
const REPO = 'afyijcd/Beleidskompas-feedback';
const MAX = 6000;
const CORS = {'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type'};
const recent = new Map();   // per IP, best effort: hooguit 5 per uur per Worker-instantie

export default {
  async fetch(req, env){
    if (req.method === 'OPTIONS') return new Response(null, {headers: CORS});
    if (req.method !== 'POST') return new Response('Alleen POST', {status: 405, headers: CORS});
    const ip = req.headers.get('CF-Connecting-IP') || '?', nu = Date.now();
    const lijst = (recent.get(ip) || []).filter(t => nu - t < 3600e3);
    if (lijst.length >= 5) return new Response('Te veel in korte tijd', {status: 429, headers: CORS});
    let d; try { d = JSON.parse(await req.text()); } catch(e) { return new Response('Geen geldige feedback', {status: 400, headers: CORS}); }
    const titel = String(d.titel || '').slice(0, 120), tekst = String(d.tekst || '');
    if (!titel.startsWith('Feedback ') || !tekst || tekst.length > MAX) return new Response('Geen geldige feedback', {status: 400, headers: CORS});
    lijst.push(nu); recent.set(ip, lijst);
    const r = await fetch(`https://api.github.com/repos/${REPO}/issues`, {
      method: 'POST',
      headers: {'Authorization': `Bearer ${env.GITHUB_TOKEN}`, 'Accept': 'application/vnd.github+json', 'User-Agent': 'beleidskompas-feedback', 'X-GitHub-Api-Version': '2022-11-28'},
      body: JSON.stringify({title: titel, body: tekst + '\n\n_Verstuurd zonder GitHub-account, via de werkbank._', labels: ['feedback', 'zonder-account']})
    });
    return new Response(r.ok ? 'ok' : 'GitHub weigerde', {status: r.ok ? 201 : 502, headers: CORS});
  }
};
