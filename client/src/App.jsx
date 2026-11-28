import { useCallback, useEffect, useRef, useState } from "react";
import { Heart, X, Sparkles, Users, Home, RotateCcw, MapPin, SlidersHorizontal } from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:4000";
const fallback = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=900&q=85";
async function api(path, options) {
  const response = await fetch(API + path, { headers: { "Content-Type": "application/json" }, ...options });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error || "Request failed");
  return body;
}
export default function App() {
  const [tab, setTab] = useState("discover"), [feed, setFeed] = useState([]), [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true), [error, setError] = useState(""), [match, setMatch] = useState(null);
  const [notice, setNotice] = useState(""), [drag, setDrag] = useState({ x: 0, y: 0 }), [busy, setBusy] = useState(false);
  const pointer = useRef(null);
  const refresh = useCallback(async () => {
    setLoading(true); setError("");
    try { const [f, m] = await Promise.all([api("/feed"), api("/matches")]); setFeed(f); setMatches(m); }
    catch (e) { setError(e.message); } finally { setLoading(false); }
  }, []);
  useEffect(() => { refresh(); }, [refresh]);
  const swipe = async (direction) => {
    if (!feed.length || busy) return;
    setBusy(true); setNotice("");
    const person = feed[0];
    try {
      const result = await api("/swipe", { method: "POST", body: JSON.stringify({ profileId: person.id, direction }) });
      setFeed((old) => old.slice(1)); setDrag({ x: 0, y: 0 });
      if (result.matched) { setMatch(result.match); setMatches((old) => old.some((p) => p.id === result.match.id) ? old : [...old, result.match]); }
      else setNotice(direction === "like" ? "Like sent" : "Passed");
    } catch (e) { setNotice(e.message); await refresh(); } finally { setBusy(false); }
  };
  const down = (e) => { pointer.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId); };
  const move = (e) => { if (pointer.current) setDrag({ x: e.clientX - pointer.current.x, y: e.clientY - pointer.current.y }); };
  const up = () => { if (!pointer.current) return; const x = drag.x; pointer.current = null; if (x > 105) swipe("like"); else if (x < -105) swipe("pass"); else setDrag({ x: 0, y: 0 }); };

  const current = feed[0], rotation = drag.x / 18;
  return <div className="app-shell">
    <header className="topbar"><a className="brand" href="#" onClick={(e)=>e.preventDefault()}>coy<span>.</span></a><div className="top-note"><i/> A little closer to something real</div><button className="icon-button" aria-label="Preferences"><SlidersHorizontal size={19}/></button></header>
    <main>
      {tab === "home" ? <section className="home-placeholder"><div className="placeholder-mark"><Sparkles size={28}/></div><h1>Your space, your pace.</h1><p>Your Coy home experience will live here.</p></section> :
      tab === "matches" ? <section className="matches-page"><div className="eyebrow">THE GOOD PART</div><h1>Your connections</h1><p className="subheading">The feeling is mutual. Say hello.</p>{matches.length ? <div className="match-grid">{matches.map(p=><article className="match-tile" key={p.id}><img src={p.photo||fallback} alt={p.name}/><div><strong>{p.name}, {p.age}</strong><span>{p.city}</span></div></article>)}</div> : <div className="empty-matches"><Heart size={25}/><h3>Your story starts with a like</h3><p>When you and someone like each other, you'll find them here.</p><button className="primary-button" onClick={()=>setTab("discover")}>Explore people</button></div>}</section> :
      <section className="discover-page"><div className="discover-heading"><div><div className="eyebrow">GOOD THINGS BEGIN HERE</div><h1>Discover <span>your kind</span></h1><p>Meet people beyond the usual circles.</p></div><div className="count-pill"><Users size={15}/>{feed.length} profiles</div></div>
        {error ? <div className="error-state"><p>{error}</p><button className="primary-button" onClick={refresh}>Try again</button></div> :
        loading ? <div className="loading-state"><div className="loader"/><p>Finding your people...</p></div> :
        current ? <div className="swipe-layout"><div className="card-stage">
          <article className="profile-card" style={{ transform:`translate(${drag.x}px,${drag.y}px) rotate(${rotation}deg)`, transition:pointer.current?"none":"transform .28s ease" }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
            <img className="profile-photo" src={current.photo||fallback} alt={current.name} draggable="false"/><div className="photo-shade"/>
            <div className="swipe-stamp like-stamp" style={{opacity:Math.min(Math.max(drag.x/100,0),1)}}>LIKE</div><div className="swipe-stamp pass-stamp" style={{opacity:Math.min(Math.max(-drag.x/100,0),1)}}>PASS</div>
            <div className="card-content"><div className="profile-location"><MapPin size={13}/>{current.city||current.college}</div><h2>{current.name}, {current.age}</h2><p className="bio">{current.bio}</p><div className="interest-list">{(current.interests||[]).map(v=><span key={v}>{v}</span>)}</div></div>
          </article><div className="swipe-actions"><button className="action-button pass-action" onClick={()=>swipe("pass")} disabled={busy} aria-label="Pass"><X size={27}/></button><button className="action-button like-action" onClick={()=>swipe("like")} disabled={busy} aria-label="Like"><Heart size={25} fill="currentColor"/></button></div><p className="swipe-hint">← Pass <span>Drag the card</span> Like →</p>
        </div><aside className="privacy-note"><div className="privacy-icon"><Sparkles size={17}/></div><strong>Good things are mutual.</strong><p>Likes stay private. You'll only know when you both feel the same way.</p></aside></div> :
        <div className="empty-feed"><div className="empty-illustration"><Heart size={30}/><Sparkles size={18}/></div><h2>That's everyone for now.</h2><p>You've seen all the profiles. Check back for more people.</p><button className="secondary-button" onClick={refresh}><RotateCcw size={15}/> Refresh feed</button></div>}
        {notice && <div className="toast">{notice}</div>}
      </section>}
    </main>
    <nav className="bottom-nav"><button className={tab==="home"?"active":""} onClick={()=>setTab("home")}><Home size={19}/><span>Home</span></button><button className={tab==="discover"?"active":""} onClick={()=>setTab("discover")}><Sparkles size={19}/><span>Discover</span></button><button className={tab==="matches"?"active":""} onClick={()=>setTab("matches")}><Heart size={19}/><span>Matches</span>{matches.length>0&&<i>{matches.length}</i>}</button></nav>
    {match&&<div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="It's a match"><div className="match-modal"><button className="modal-close" onClick={()=>setMatch(null)} aria-label="Close">×</button><div className="match-sparkle"><Sparkles size={26}/></div><div className="eyebrow">SOMETHING MUTUAL</div><h2>It's a <span>match!</span></h2><p>You and {match.name} like each other.</p><img src={match.photo||fallback} alt={match.name}/><strong>{match.name}, {match.age}</strong><button className="primary-button" onClick={()=>{setMatch(null);setTab("matches");}}>See your matches</button></div></div>}
  </div>;
}
