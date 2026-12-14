import { useCommunityPoll } from './lib/useCommunityPoll';
import React, { useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import {
  ArrowDown, ArrowRight, AlertTriangle, WifiOff, Droplets, Construction,
  CarFront, TrainFront, CloudRain, House, ShieldCheck, Check, RotateCcw,
  Trophy, ClipboardList, MapPin, Menu, X, Github, Heart, Zap, Share2
} from 'lucide-react';

const rules = [
  { no:'01', tag:'HAIR SECURITY', title:'Baalon ko notice period de do.', hindi:'Helmet pehno. Dust se bacho. Hairline ko backup plan bata do.', desc:'Dust, construction aur daily commute ka combo. Yahan tumhare baal aur bike dono ko dust allowance chahiye.', icon:'💇', risk:'HIGH RISK', color:'orange', tip:'A good helmet and a little patience are your new best friends.' },
  { no:'02', tag:'NETWORK SECURITY', title:'Network bhi WFH pe chala jaata hai.', hindi:'Client call pe tumhara “Hello? Hello?” hi daily stand-up ban jayega.', desc:'Important call ke beech network hide-and-seek khel sakta hai. “Can you hear me?” is now part of your job description.', icon:'📵', risk:'UNPREDICTABLE', color:'purple', tip:'Keep mobile data from a backup network if your work depends on calls.' },
  { no:'03', tag:'WATER MANAGEMENT', title:'Paani ka schedule: surprise calendar invite.', hindi:'PG final karne se pehle water supply ka episode dekh lena.', desc:'Sirf rent aur Wi-Fi dekhkar room book mat karna. Water timing, storage aur source ke baare mein current tenants se poochna.', icon:'🚰', risk:'CRITICAL', color:'blue', tip:'Ask existing tenants about water timings and storage before signing.' },
  { no:'04', tag:'ROAD DISCOVERY', title:'Road Google Maps pe hai. Bas wahi pe.', hindi:'Reality mein pothole treasure hunt ka premium edition milega.', desc:'Map par smooth blue line. Ground par suspension ka performance review. Unknown roads par slow chalo aur time buffer rakho.', icon:'🕳️', risk:'ADVENTURE MODE', color:'yellow', tip:'Slow down around construction zones and unfamiliar roads.' },
  { no:'05', tag:'TRAFFIC MANAGEMENT', title:'Office 3 km. Commute ek feature film.', hindi:'Ek podcast, do calls aur thoda character development included.', desc:'Distance kilometre mein measure hota hai. Travel time traffic, rain aur tumhari kismat ke hisaab se.', icon:'🚦', risk:'TIME CONSUMING', color:'orange', tip:'Try your commute at actual office hours before choosing a PG.' },
  { no:'06', tag:'METRO EXPERIENCE', title:'Metro se office? Side quest unlocked.', hindi:'Station tak pahunch gaye. Ab last-mile ka boss fight baaki hai.', desc:'Metro commute ka naya chapter hai. Station se office ya PG tak ka route bhi pehle plan kar lena.', icon:'🚇', risk:'NEW ERA', color:'green', tip:'Check the latest operating hours, route and feeder options before travelling.' },
  { no:'07', tag:'MONSOON SURVIVAL', title:'Socks ka antim sanskar mat hone dena.', hindi:'Raincoat optional nahi. Waterproof footwear is the dress code.', desc:'Rain, puddles, wet socks. Monsoon mein commute ek alag hi adventure game ban sakta hai.', icon:'🌧️', risk:'SEASONAL BOSS', color:'blue', tip:'Carry a compact raincoat and keep a spare pair of socks at work.' },
  { no:'08', tag:'RENT MANAGEMENT', title:'Salary aapki. Landlord ka festival.', hindi:'Deposit, rent, brokerage. Welcome package ready hai.', desc:'Room dekhte waqt rent ke saath deposit, maintenance, electricity aur water charges bhi poochna. Surprise charges ka subscription mat lena.', icon:'🏠', risk:'BUDGET ALERT', color:'purple', tip:'Get all costs and notice-period terms in writing before paying.' },
  { no:'09', tag:'HEALTHCARE SIDE QUEST', title:'Pet ko bhi onboarding chahiye.', hindi:'PG ka Wi-Fi password milte hi nearby clinic ka number bhi save kar lena.', desc:'Naya PG, naya khana, naya paani — stomach kabhi-kabhi feedback form bhar sakta hai. Safe drinking water aur hygienic food choose karo; nearby clinic aur pharmacy ka location pehle se save rakho.', icon:'🩺', risk:'TAKE CARE', color:'green', tip:'Check drinking-water arrangements, food hygiene and nearby clinics before settling in. Persistent or severe symptoms deserve medical advice.' },
];

const questions = [
  { q:'Your office is 4 km away. How early will you leave?', a:['Exactly 10 minutes before. I trust Google Maps.','At least 40 minutes early. I have learned.','I have already moved next door.'], correct:1, explain:'A little buffer can save your morning. Test the route during peak hours.' },
  { q:'Your PG owner says “24x7 water”. What do you do?', a:['Believe it. What could go wrong?','Ask current tenants about actual timings.','Buy a swimming pool.'], correct:1, explain:'Always verify water supply with people currently living there.' },
  { q:'Your network disappears during a client call.', a:['Panic professionally.','Switch to backup network / Wi-Fi.','Start communicating through carrier pigeons.'], correct:1, explain:'A backup connection is a practical survival tool.' },
  { q:'It starts raining just as you leave for work.', a:['Wear white sneakers.','Take rain protection and allow extra time.','Challenge the clouds to a duel.'], correct:1, explain:'Monsoon prep is not optional.' },
  { q:'You are choosing a PG. What matters most?', a:['Only the Instagram-worthy room.','Rent, water, commute, safety and terms.','The landlord’s motivational quotes.'], correct:1, explain:'Check the essentials, not just the room tour.' },
];

const pollOptions = [
  { id:'traffic', label:'Traffic & commute', icon:'🚦' },
  { id:'roads', label:'Roads & potholes', icon:'🕳️' },
  { id:'water', label:'Water supply', icon:'🚰' },
  { id:'network', label:'Network issues', icon:'📵' },
  { id:'rent', label:'Rent & deposits', icon:'🏠' },
  { id:'dust', label:'Dust & construction', icon:'💨' },
];

const kitItems = ['Helmet','Power bank','Water bottle','Raincoat / umbrella','Comfortable footwear','Backup internet plan','Basic first-aid kit','Emergency cash','Patience (non-refundable)'];

function readStore(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
  catch { return fallback; }
}

function Header() {
  const [open, setOpen] = useState(false);
  const links = [['The rules','#rules'],['Survival test','#quiz'],['Community poll','#poll'],['Survival kit','#kit']];
  return <header className="header">
    <a className="brand" href="#top"><span className="brand-mark">H.</span><span>HINJEWADI<span className="brand-dot">®</span><small>UNOFFICIAL SURVIVAL GUIDE</small></span></a>
    <nav id="primary-nav" aria-label="Main" className={open ? 'nav nav-open' : 'nav'}>
      {links.map(([label,href])=><a key={href} href={href} onClick={()=>setOpen(false)}>{label}</a>)}
      <a className="nav-cta" href="#quiz" onClick={()=>setOpen(false)}>Test your survival <ArrowRight size={15}/></a>
      <a className="nav-github" href="https://github.com/karanainule/welcome-to-hinjewadi" target="_blank" rel="noopener noreferrer" aria-label="GitHub (opens in a new tab)"><Github size={16} aria-hidden="true"/>GitHub</a>
    </nav>
    <button className="menu-btn" onClick={()=>setOpen(!open)} aria-label="Toggle menu" aria-expanded={open} aria-controls="primary-nav">{open?<X/>:<Menu/>}</button>
  </header>;
}

function SectionLabel({children}) { return <div className="section-label"><span/> {children}</div>; }

function Hero({onEnter}) {
  return <section className="hero" id="top">
    <div className="hero-grid"/>
    <div className="hero-content">
      <div className="eyebrow"><span className="live-dot"/> AN UNOFFICIAL PUBLIC SERVICE ANNOUNCEMENT <span className="eyebrow-line"/></div>
      <h1>WELCOME<br/>TO <span>HINJEWADI.</span></h1>
      <p className="hero-sub">Dream job mil gayi? <b>Congratulations.</b><br/>Ab real challenges ke liye ready ho jao.</p>
      <div className="hero-warning"><AlertTriangle size={18}/><span><b>NOTICE:</b> Your offer letter is confirmed. Your survival is not.</span></div>
      <div className="hero-actions">
        <a className="btn btn-primary" href="#rules" onClick={onEnter}>Read the survival rules <ArrowDown size={17}/></a>
        <a className="btn btn-ghost" href="#quiz">Am I ready? <ArrowRight size={17}/></a>
      </div>
      <div className="hero-meta"><span><MapPin size={14}/> HINJEWADI, PUNE</span><span>EST. WHENEVER THE TRAFFIC STARTED</span></div>
    </div>
    <div className="hero-art" role="img" aria-label="Hinjewadi skyline with an orange sun and traffic">
      <div className="sun-orbit"><div className="sun"/></div>
      <div className="cloud cloud-one">☁</div><div className="cloud cloud-two">☁</div>
      <div className="building b1"><i/><i/><i/><i/><i/><i/></div>
      <div className="building b2"><i/><i/><i/><i/><i/><i/><i/><i/></div>
      <div className="building b3"><i/><i/><i/><i/><i/><i/></div>
      <div className="building b4"><i/><i/><i/><i/><i/></div>
      <div className="road"><div className="road-line"/></div>
      <div className="traffic-car">🚗</div><div className="traffic-bike">🏍️</div>
      <div className="art-stamp"><span>100%</span><small>REALITY<br/>CHECK</small></div>
      <div className="art-caption">THE IT HUB<br/><b>…WITH PLOT TWISTS.</b></div>
    </div>
    <div className="hero-bottom"><span>SCROLL TO BEGIN YOUR ORIENTATION</span><div className="scroll-line"/></div>
  </section>;
}

function RuleCard({rule, index}) {
  return <article className={`rule-card ${rule.color}`} style={{'--delay':`${index*70}ms`}}>
    <div className="rule-top"><span className="rule-no">RULE / {rule.no}</span><span className="risk">{rule.risk}</span></div>
    <div className="rule-icon">{rule.icon}</div>
    <div className="rule-tag">{rule.tag}</div>
    <h3>{rule.title}</h3>
    <p className="rule-hindi">{rule.hindi}</p>
    <p className="rule-desc">{rule.desc}</p>
    <div className="rule-tip"><ShieldCheck size={15}/><span>{rule.tip}</span></div>
  </article>;
}

function Quiz() {
  const [step,setStep] = useState(0);
  const [answers,setAnswers] = useState([]);
  const [finished,setFinished] = useState(false);
  const score = answers.reduce((sum,a,i)=>sum+(a===questions[i].correct?1:0),0);
  const choose = (i) => {
    const next=[...answers]; next[step]=i; setAnswers(next);
  };
  const next = () => { if(step===questions.length-1) setFinished(true); else setStep(step+1); };
  const reset = () => {setStep(0);setAnswers([]);setFinished(false);};
  return <section className="quiz-section section-wrap" id="quiz">
    <div className="quiz-intro"><SectionLabel>THE HINJEWADI READINESS TEST</SectionLabel><h2>Think you can<br/><span>survive here?</span></h2><p>5 questions. No wrong answers. Just questionable life choices.</p><div className="quiz-stats"><span><Zap size={15}/> 2 MINUTES</span><span><Trophy size={15}/> SURVIVAL SCORE</span></div></div>
    <div className="quiz-panel">
      {!finished ? <>
        <div className="quiz-panel-top"><span>QUESTION {String(step+1).padStart(2,'0')} <i>/ 05</i></span><span>{Math.round(step/questions.length*100)}% COMPLETE</span></div>
        <div className="progress"><span style={{width:`${(step/questions.length)*100}%`}}/></div>
        <h3>{questions[step].q}</h3>
        <div className="answer-list">{questions[step].a.map((a,i)=><button key={a} className={`answer ${answers[step]===i?'selected':''}`} aria-pressed={answers[step]===i} onClick={()=>choose(i)}><span className="answer-letter">{String.fromCharCode(65+i)}</span>{a}<span className="answer-check">{answers[step]===i?<Check size={17}/>:<ArrowRight size={16}/>}</span></button>)}</div>
        <div className="quiz-footer"><span>{answers.length} / 5 ANSWERED</span><button className="btn btn-primary" disabled={answers[step]===undefined} onClick={next}>{step===4?'See my result':'Next question'} <ArrowRight size={16}/></button></div>
      </> : <div className="quiz-result" role="status">
        <div className="result-icon">{score>=4?'🏆':score>=2?'🧭':'🫠'}</div>
        <span className="result-kicker">YOUR OFFICIAL-ISH RESULT</span>
        <div className="result-score">{score*20}<small>/100</small></div>
        <h3>{score>=4?'HINJEWADI READY.':score>=2?'POTENTIAL SURVIVOR.':'PLEASE READ THE RULES AGAIN.'}</h3>
        <p>{score>=4?'You have the instincts. Keep the backup network and water bottle close.':score>=2?'You are learning. A little planning will go a long way.':'Your optimism is admirable. Your preparation needs work.'}</p>
        <button className="btn btn-primary" onClick={reset}><RotateCcw size={16}/> Retake the test</button>
      </div>}
    </div>
  </section>;
}

function Poll() {
  const { results, connected, busy, error, myVote, changeVote, retry, configured } = useCommunityPoll(pollOptions);
  const votes = Object.fromEntries((results || []).map(row => [row.id, row.vote_count]));
  const total = Object.values(votes).reduce((a, b) => a + b, 0);
  const ranked = results && [...pollOptions].sort((a, b) => votes[b.id] - votes[a.id]);
  const unavailable = !configured || results === false;

  return <section className="poll-section section-wrap" id="poll">
    <div className="poll-heading">
      <div><SectionLabel>THE PEOPLE HAVE SPOKEN</SectionLabel><h2>What’s your<br/><span>biggest boss fight?</span></h2>
        <p>Pick one. You can undo your vote in this browser.</p>
      </div>
      <div className="poll-total" aria-live="polite"><b>{results ? total : '—'}</b><span>COMMUNITY {total === 1 ? 'VOTE' : 'VOTES'}</span></div>
    </div>
    {unavailable && <div className="poll-message" role="alert">Community poll unavailable. {configured &&
      <button className="btn btn-ghost" onClick={retry}>Retry</button>}</div>}
    <div className="poll-layout">
      <div className="poll-options" aria-busy={busy}>
        {pollOptions.map(o => <button key={o.id} onClick={() => changeVote(o.id)}
          disabled={!results || busy || !!myVote} aria-pressed={myVote === o.id}
          className={myVote === o.id ? 'poll-option voted' : 'poll-option'}>
          <span className="poll-emoji" aria-hidden="true">{o.icon}</span><span>{o.label}</span>
          <span className="poll-vote" aria-hidden="true">{myVote === o.id ? <Check size={17}/> : <ArrowRight size={17}/>}</span>
        </button>)}
        <div role="status" className="vote-thanks">
          {busy ? 'Saving…' : myVote && <><Check size={16}/> Vote recorded. <button onClick={() => changeVote()}>Undo vote</button></>}
        </div>
        {error && <div className="poll-message" role="alert">{error}</div>}
      </div>
      <div className="poll-results">
        <div className="results-head"><b>COMMUNITY MOOD</b>
          <span role="status">{results ? connected ? <><i className="live-dot"/> Live Community Results</> : 'Connecting to live updates…' : !unavailable && 'Loading results…'}</span>
        </div>
        {results && total === 0 && <p>No votes yet. Be the first!</p>}
        {ranked && ranked.map(o => {
          const count = votes[o.id];
          const pct = total ? Math.round(count / total * 100) : 0;
          return <div className="result-row" key={o.id}>
            <div><span>{o.icon} {o.label}</span><b>{count} · {pct}%</b></div>
            <div className="result-track"><span style={{width: pct + '%'}}/></div>
          </div>;
        })}
      </div>
    </div>
  </section>;
}

function Kit() {
  const [checked,setChecked] = useState(()=>readStore('hinjewadi-kit',[]));
  const toggle=(item)=>{const next=checked.includes(item)?checked.filter(x=>x!==item):[...checked,item];setChecked(next);localStorage.setItem('hinjewadi-kit',JSON.stringify(next));};
  const percent=Math.round(checked.length/kitItems.length*100);
  return <section className="kit-section section-wrap" id="kit">
    <div className="kit-heading"><SectionLabel>PACK SMART. SURVIVE SMARTER.</SectionLabel><h2>Your Hinjewadi<br/><span>survival kit.</span></h2><p>Tick off your essentials before moving. Your future self says thanks.</p></div>
    <div className="kit-box"><div className="kit-box-head"><div><ClipboardList size={20}/><b>PRE-DEPARTURE CHECKLIST</b></div><span>{checked.length}/{kitItems.length} READY</span></div><div className="kit-progress"><span style={{width:`${percent}%`}}/></div><div className="kit-items">{kitItems.map((item,i)=><label key={item} className={checked.includes(item)?'kit-item done':'kit-item'}><input type="checkbox" checked={checked.includes(item)} onChange={()=>toggle(item)}/><span className="custom-check"><Check size={13}/></span><span>{item}</span>{i===kitItems.length-1&&<em>VERY IMPORTANT</em>}</label>)}</div><div className="kit-foot"><span>{percent===100?'YOU ARE OFFICIALLY PREPARED. (MOSTLY)':'Your checklist progress is saved on this device.'}</span><button onClick={()=>{setChecked([]);localStorage.removeItem('hinjewadi-kit')}}><RotateCcw size={14}/> Reset</button></div></div>
  </section>;
}

function Stories() {
  const stories=[
    {quote:'“Google Maps said 12 minutes. I reached after one podcast, two phone calls and a life reflection.”',name:'THE DAILY COMMUTER',icon:'🚗'},
    {quote:'“The room looked perfect in photos. Then I asked about water supply. Plot twist.”',name:'THE PG HUNTER',icon:'🏠'},
    {quote:'“Joined IT to debug code. Now I debug my route to office every morning.”',name:'THE NEW JOINER',icon:'💻'},
  ];
  return <section className="stories-section section-wrap"><SectionLabel>FIELD REPORTS FROM THE SURVIVORS</SectionLabel><div className="stories-head"><h2>We came. We saw.<br/><span>We adjusted.</span></h2><p>Every Hinjewadi resident has a story. These are fictional, but emotionally familiar.</p></div><div className="story-grid">{stories.map((s,i)=><article className="story-card" key={s.name}><div className="story-top"><span>{s.icon}</span><span>FIELD NOTE / 0{i+1}</span></div><p>{s.quote}</p><b>{s.name}</b></article>)}</div></section>;
}

function Footer() {
  return <footer className="footer"><div className="footer-main"><a className="brand" href="#top"><span className="brand-mark">H.</span><span>HINJEWADI<span className="brand-dot">®</span><small>UNOFFICIAL SURVIVAL GUIDE</small></span></a><p>For the brave, the employed,<br/>and the permanently stuck in traffic.</p><a href="#top" className="back-top">BACK TO TOP ↑</a></div><div className="footer-bottom"><span>© 2026 WELCOME TO HINJEWADI</span><span>MADE WITH ☕, PATIENCE & SARCASM IN PUNE</span><span>NOT AN OFFICIAL GOVERNMENT OR CIVIC WEBSITE</span></div></footer>;
}

function DisclaimerModal({close}) {
  return <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="disclaimer-title" aria-describedby="disclaimer-note"><div className="disclaimer-modal"><div className="modal-icon"><AlertTriangle size={26}/></div><span className="modal-kicker">BEFORE YOU PROCEED</span><h2 id="disclaimer-title">ARE YOU<br/><span>ABSOLUTELY SURE?</span></h2><p>You are about to enter Hinjewadi. Your previous lifestyle may not survive this experience.</p><div id="disclaimer-note" className="modal-note">This is a satirical, unofficial website. Experiences vary by area and time. Please verify practical details locally.</div><button className="btn btn-primary" autoFocus onClick={close}>I ACCEPT THE RISK <ArrowRight size={16}/></button><button className="modal-close" onClick={close}>I NEED A MOMENT</button></div></div>;
}

export default function App() {
  const [showDisclaimer,setShowDisclaimer] = useState(()=>!sessionStorage.getItem('hinjewadi-entered'));
  const closeDisclaimer=()=>{sessionStorage.setItem('hinjewadi-entered','yes');setShowDisclaimer(false);};
  return <><Header/><main><Hero/><section className="intro-strip"><span>ATTENTION, FUTURE HINJEWADI RESIDENTS</span><p>Before you relocate for that dream job, there are a few things HR forgot to mention.</p><span className="intro-stamp">READ BEFORE RELOCATING ↗</span></section><section className="rules-section section-wrap" id="rules"><div className="section-heading"><div><SectionLabel>THE OFFICIAL-ISH RULEBOOK</SectionLabel><h2>{rules.length} rules of<br/><span>Hinjewadi survival.</span></h2></div><p>Consider this your unofficial onboarding document. HR will not be covering these topics.</p></div><div className="rules-grid">{rules.map((r,i)=><RuleCard key={r.no} rule={r} index={i}/>)}</div></section><Quiz/><Poll/><Kit/><Stories/><section className="final-cta"><div className="final-glow"/><SectionLabel>YOU HAVE BEEN WARNED</SectionLabel><h2>WELCOME TO<br/><span>THE EXPERIENCE.</span></h2><p>Career growth? Absolutely. Character development? Guaranteed-ish.</p><a className="btn btn-light" href="#top">START OVER <RotateCcw size={16}/></a><div className="final-coordinates">18.59° N &nbsp; 73.74° E &nbsp; / &nbsp; HINJEWADI, PUNE</div></section></main><Footer/>{showDisclaimer&&<DisclaimerModal close={closeDisclaimer}/>}<Analytics /></>;
}