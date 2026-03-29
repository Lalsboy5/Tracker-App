import { useState, useEffect, useRef } from "react";

// ── Global CSS animations ────────────────────────────────────────────────────
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap');
* { box-sizing: border-box; }
@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.3} }
@keyframes slideUp { from{transform:translateY(100%);opacity:0} to{transform:translateY(0);opacity:1} }
@keyframes fadeIn  { from{opacity:0} to{opacity:1} }
@keyframes cardIn  { from{opacity:0;transform:translateY(12px) scale(0.97)} to{opacity:1;transform:translateY(0) scale(1)} }
@keyframes ripple  { from{transform:scale(0);opacity:0.4} to{transform:scale(4);opacity:0} }
@keyframes spin    { to{transform:rotate(360deg)} }
@keyframes popIn   { 0%{transform:scale(0.85);opacity:0} 60%{transform:scale(1.05)} 100%{transform:scale(1);opacity:1} }
@keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }

.modal-enter { animation: slideUp 0.32s cubic-bezier(0.32,0.72,0,1) forwards; }
.overlay-enter { animation: fadeIn 0.2s ease forwards; }
.card-enter { animation: cardIn 0.28s cubic-bezier(0.34,1.56,0.64,1) forwards; }
.pop-in { animation: popIn 0.3s cubic-bezier(0.34,1.56,0.64,1) forwards; }

.ripple-btn {
  position: relative; overflow: hidden;
  transition: transform 0.1s ease, opacity 0.1s ease;
}
.ripple-btn:active { transform: scale(0.96); opacity: 0.85; }
.ripple-btn .ripple {
  position: absolute; border-radius: 50%;
  background: rgba(255,255,255,0.25);
  pointer-events: none;
  animation: ripple 0.5s ease-out forwards;
}

.tab-btn { transition: all 0.2s cubic-bezier(0.34,1.56,0.64,1); }
.tab-btn:active { transform: scale(0.93); }

.spin { animation: spin 1s linear infinite; display:inline-block; }

.loading-shimmer {
  background: linear-gradient(90deg, #12121a 25%, #1a1a26 50%, #12121a 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s ease infinite;
  border-radius: 8px;
  height: 20px;
}
`;

function injectCSS() {
  if (document.getElementById('mutabiCSS')) return;
  const s = document.createElement('style');
  s.id = 'mutabiCSS';
  s.textContent = CSS;
  document.head.appendChild(s);
}

// ── Ripple Button ────────────────────────────────────────────────────────────
function RippleBtn({ style, onClick, children, className = '' }) {
  const ref = useRef();
  function handleClick(e) {
    const btn = ref.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = e.clientX - rect.left - size/2;
    const y = e.clientY - rect.top  - size/2;
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    ripple.style.cssText = `width:${size}px;height:${size}px;left:${x}px;top:${y}px`;
    btn.appendChild(ripple);
    setTimeout(() => ripple.remove(), 520);
    onClick?.(e);
  }
  return (
    <button ref={ref} style={style} onClick={handleClick} className={`ripple-btn ${className}`}>
      {children}
    </button>
  );
}

const CURRENCIES = [
  { code: 'SAR', symbol: 'ر.س', name: 'ريال سعودي', flag: '🇸🇦' },
  { code: 'USD', symbol: '$',    name: 'دولار أمريكي', flag: '🇺🇸' },
  { code: 'EUR', symbol: '€',    name: 'يورو', flag: '🇪🇺' },
  { code: 'GBP', symbol: '£',    name: 'جنيه إسترليني', flag: '🇬🇧' },
  { code: 'EGP', symbol: 'ج.م',  name: 'جنيه مصري', flag: '🇪🇬' },
  { code: 'SDG', symbol: 'ج.س',  name: 'جنيه سوداني', flag: '🇸🇩' },
  { code: 'AED', symbol: 'د.إ',  name: 'درهم إماراتي', flag: '🇦🇪' },
  { code: 'KWD', symbol: 'د.ك',  name: 'دينار كويتي', flag: '🇰🇼' },
  { code: 'QAR', symbol: 'ر.ق',  name: 'ريال قطري', flag: '🇶🇦' },
  { code: 'OMR', symbol: 'ر.ع',  name: 'ريال عُماني', flag: '🇴🇲' },
  { code: 'JOD', symbol: 'د.أ',  name: 'دينار أردني', flag: '🇯🇴' },
  { code: 'LBP', symbol: 'ل.ل',  name: 'ليرة لبنانية', flag: '🇱🇧' },
  { code: 'MAD', symbol: 'د.م',  name: 'درهم مغربي', flag: '🇲🇦' },
  { code: 'TRY', symbol: '₺',    name: 'ليرة تركية', flag: '🇹🇷' },
  { code: 'INR', symbol: '₹',    name: 'روبية هندية', flag: '🇮🇳' },
  { code: 'JPY', symbol: '¥',    name: 'ين ياباني', flag: '🇯🇵' },
  { code: 'CNY', symbol: '¥',    name: 'يوان صيني', flag: '🇨🇳' },
  { code: 'CAD', symbol: 'C$',   name: 'دولار كندي', flag: '🇨🇦' },
  { code: 'AUD', symbol: 'A$',   name: 'دولار أسترالي', flag: '🇦🇺' },
  { code: 'TND', symbol: 'د.ت',  name: 'دينار تونسي', flag: '🇹🇳' },
  { code: 'DZD', symbol: 'د.ج',  name: 'دينار جزائري', flag: '🇩🇿' },
  { code: 'IQD', symbol: 'د.ع',  name: 'دينار عراقي', flag: '🇮🇶' },
  { code: 'PKR', symbol: '₨',    name: 'روبية باكستانية', flag: '🇵🇰' },
  { code: 'BHD', symbol: 'د.ب',  name: 'دينار بحريني', flag: '🇧🇭' },
];

const STATIC_RATES = {
  USD:1, SAR:3.75, EUR:0.92, GBP:0.79, EGP:48.5, SDG:601,
  AED:3.67, KWD:0.31, BHD:0.38, QAR:3.64, OMR:0.38,
  JOD:0.71, LBP:89500, MAD:10.1, TND:3.12, DZD:134.5,
  IQD:1310, TRY:32.5, INR:83.1, PKR:278,
  JPY:149, CNY:7.24, CAD:1.36, AUD:1.53,
};

const PERIODS = { monthly:'شهري', yearly:'سنوي', weekly:'أسبوعي', daily:'يومي' };

function toMonthly(amount, period) {
  if (period === 'yearly') return amount / 12;
  if (period === 'weekly') return amount * 4.33;
  if (period === 'daily')  return amount * 30;
  return amount;
}

function daysUntil(d) {
  if (!d) return null;
  const today = new Date(); today.setHours(0,0,0,0);
  return Math.ceil((new Date(d) - today) / 86400000);
}

function fmtDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('ar-SA', { year:'numeric', month:'short', day:'numeric' });
}

// ── tiny storage helper (in-memory since localStorage blocked) ──────────────
const store = { subs: [], salaries: [], base: 'SAR' };

export default function App() {
  const [tab, setTab]           = useState('subs');
  const [subs, setSubs]         = useState(store.subs);
  const [salaries, setSalaries] = useState(store.salaries);
  const [base, setBase]         = useState(store.base);
  const [rates, setRates]       = useState(STATIC_RATES);
  const [rLoading, setRLoading] = useState(false);

  // modals
  const [addSub, setAddSub]   = useState(false);
  const [addSal, setAddSal]   = useState(false);
  const [pickBase, setPickBase] = useState(false);

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    injectCSS();
    setTimeout(() => setMounted(true), 80);
    fetchRates();
  }, []);

  async function fetchRates() {
    setRLoading(true);
    try {
      const r = await fetch('https://open.er-api.com/v6/latest/USD');
      const d = await r.json();
      if (d?.rates) setRates(d.rates);
    } catch {}
    setRLoading(false);
  }

  function cvt(amount, from, to) {
    return (amount / (rates[from]||1)) * (rates[to]||1);
  }

  function fmt(amountInOrigCur, origCur) {
    const val = cvt(amountInOrigCur, origCur, base);
    const sym = CURRENCIES.find(c => c.code === base)?.symbol || '';
    return `${val.toLocaleString('ar', { maximumFractionDigits:2 })} ${sym}`;
  }

  function saveSubs(arr)     { store.subs = arr; setSubs([...arr]); }
  function saveSals(arr)     { store.salaries = arr; setSalaries([...arr]); }

  const totalSubsM = subs.reduce((a,s)     => a + toMonthly(cvt(s.amount, s.currency, 'SAR'), s.period), 0);
  const totalSalM  = salaries.reduce((a,s) => a + toMonthly(cvt(s.amount, s.currency, 'SAR'), s.period), 0);
  const net = totalSalM - totalSubsM;

  const allEvents = [
    ...subs.map(s => ({name:s.name, date:s.nextDate, type:'اشتراك'})),
    ...salaries.map(s => ({name:s.name, date:s.nextDate, type:'راتب'})),
  ].filter(e => e.date).sort((a,b) => new Date(a.date)-new Date(b.date));
  const nextEv   = allEvents[0];
  const nextDays = nextEv ? daysUntil(nextEv.date) : null;
  const baseCur  = CURRENCIES.find(c => c.code === base);

  if (!mounted) return (
    <div dir="rtl" style={{...st.root, display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', gap:16}}>
      <div style={{fontSize:52, animation:'popIn 0.5s cubic-bezier(0.34,1.56,0.64,1) forwards'}}>📊</div>
      <div style={{fontSize:28, fontWeight:900, background:'linear-gradient(90deg,#fff,#b0a8ff)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', animation:'fadeIn 0.4s 0.15s both'}}>مُتَابِع</div>
      <div style={{width:32, height:32, border:'3px solid #2a2a40', borderTopColor:'#7c6af7', borderRadius:'50%', animation:'spin 0.8s linear infinite', marginTop:8}} />
    </div>
  );

  return (
    <div dir="rtl" style={st.root}>
      {/* ── Header ── */}
      <div style={st.header}>
        <div style={st.headerRow}>
          <div>
            <div style={st.headerTitle}>مُتَابِع 📊</div>
            <div style={st.headerSub}>تتبع اشتراكاتك ورواتبك</div>
          </div>
          <RippleBtn style={st.curBtn} onClick={() => setPickBase(true)}>
            {baseCur?.flag} {baseCur?.code}
          </RippleBtn>
        </div>

        <div style={st.summaryRow}>
          <div style={{...st.sumCard, borderColor:'#7c6af740'}}>
            <div style={st.sumLabel}>الاشتراكات / شهر</div>
            <div style={{...st.sumVal, color:'#f87171'}}>{fmt(toMonthly(totalSubsM,  'monthly'), 'SAR')}</div>
            <div style={st.sumSub}>{subs.length} اشتراك</div>
          </div>
          <div style={{...st.sumCard, borderColor:'#f7a26a40'}}>
            <div style={st.sumLabel}>صافي الدخل / شهر</div>
            <div style={{...st.sumVal, color: net>=0 ? '#4ade80':'#f87171'}}>{fmt(Math.abs(net), 'SAR')}</div>
            <div style={st.sumSub}>{salaries.length} مصدر</div>
          </div>
        </div>

        {nextEv && (
          <div style={st.ribbon}>
            <div style={st.dot} />
            <span style={{color:'#6b6b8a', fontSize:12}}>
              الحدث القادم: <strong style={{color:'#e8e8f0'}}>{nextEv.type}: {nextEv.name}</strong>{' '}
              {nextDays===0 ? 'اليوم!' : nextDays < 0 ? `انتهى منذ ${Math.abs(nextDays)} يوم` : `بعد ${nextDays} يوم`}
            </span>
          </div>
        )}
      </div>

      {/* ── Tabs ── */}
      <div style={st.tabs}>
        {[['subs','الاشتراكات'],['salary','الراتب'],['convert','تحويل 💱']].map(([k,l]) => (
          <RippleBtn key={k} style={{...st.tab, ...(tab===k?st.tabActive:{})}} className="tab-btn" onClick={() => setTab(k)}>{l}</RippleBtn>
        ))}
      </div>

      {/* ── Content ── */}
      <div style={st.content}>

        {/* SUBS */}
        {tab==='subs' && <>
          <RippleBtn style={st.addBtn} onClick={() => setAddSub(true)}>+ إضافة اشتراك</RippleBtn>
          {subs.length===0
            ? <Empty icon="📭" text="لا يوجد اشتراكات بعد" />
            : subs.map((s,i) => (
              <ItemCard key={i} item={s} type="sub"
                label={`-${fmt(s.amount, s.currency)}`}
                onDel={() => { const a=[...subs]; a.splice(i,1); saveSubs(a); }} />
            ))
          }
        </>}

        {/* SALARY */}
        {tab==='salary' && <>
          <RippleBtn style={{...st.addBtn, background:'#f7a26a15', borderColor:'#f7a26a50', color:'#f7a26a'}} onClick={() => setAddSal(true)}>
            + إضافة دخل
          </RippleBtn>
          {salaries.length===0
            ? <Empty icon="💰" text="لا يوجد مصادر دخل بعد" />
            : salaries.map((s,i) => (
              <ItemCard key={i} item={s} type="sal"
                label={`+${fmt(s.amount, s.currency)}`}
                onDel={() => { const a=[...salaries]; a.splice(i,1); saveSals(a); }} />
            ))
          }
        </>}

        {/* CONVERTER */}
        {tab==='convert' && <Converter rates={rates} loading={rLoading} onRefresh={fetchRates} />}
      </div>

      {/* ── Modals ── */}
      {addSub && (
        <FormModal title="إضافة اشتراك" accentColor="#7c6af7"
          onClose={() => setAddSub(false)}
          onAdd={item => { saveSubs([...subs, item]); setAddSub(false); }} />
      )}
      {addSal && (
        <FormModal title="إضافة دخل / راتب" accentColor="#f7a26a"
          onClose={() => setAddSal(false)}
          onAdd={item => { saveSals([...salaries, item]); setAddSal(false); }} />
      )}
      {pickBase && (
        <CurrencyModal selected={base}
          onSelect={c => { store.base=c; setBase(c); setPickBase(false); }}
          onClose={() => setPickBase(false)} />
      )}
    </div>
  );
}

// ── ItemCard ──────────────────────────────────────────────────────────────────
function ItemCard({ item, type, label, onDel }) {
  const days = daysUntil(item.nextDate);
  const border = days===null ? '#2a2a40' : days<=3 ? '#f8717150' : days<=7 ? '#fbbf2450' : '#4ade8030';
  const badgeColor = days===null ? null : days<=3 ? '#f87171' : days<=7 ? '#fbbf24' : '#4ade80';
  const badgeBg    = days===null ? null : days<=3 ? '#f8717118' : days<=7 ? '#fbbf2418' : '#4ade8018';
  const badgeTxt   = days===null ? null : days<0 ? `انتهى ${Math.abs(days)}ي` : days===0 ? 'اليوم!' : `${days} يوم`;
  const cur = CURRENCIES.find(c => c.code === item.currency);

  return (
    <div className="card-enter" style={{...st.card, borderColor: border}}>
      <div style={{...st.cardIcon, background: type==='sub' ? '#7c6af720':'#f7a26a20'}}>
        {type==='sub' ? '📱' : '💼'}
      </div>
      <div style={{flex:1, minWidth:0}}>
        <div style={st.cardName}>{item.name}</div>
        <div style={st.cardMeta}>
          <span style={{...st.badge, background:'#7c6af720', color:'#7c6af7'}}>{PERIODS[item.period]}</span>
          <span style={{...st.badge, background:'#ffffff10', color:'#6b6b8a'}}>{cur?.flag} {cur?.code}</span>
          {badgeTxt && <span style={{...st.badge, background:badgeBg, color:badgeColor}}>{badgeTxt}</span>}
        </div>
        <div style={st.cardDate}>{type==='sub'?'التجديد':'الاستلام'}: {fmtDate(item.nextDate)}</div>
      </div>
      <div style={{textAlign:'left'}}>
        <div style={{...st.cardAmt, color: type==='sub'?'#f87171':'#4ade80'}}>{label}</div>
        <button style={st.delBtn} onClick={onDel}>🗑</button>
      </div>
    </div>
  );
}

// ── Converter ─────────────────────────────────────────────────────────────────
function Converter({ rates, loading, onRefresh }) {
  const [amount, setAmount] = useState('100');
  const [from, setFrom]     = useState('USD');
  const [to, setTo]         = useState('SAR');
  const [search, setSearch] = useState('');
  const [picking, setPicking] = useState(null); // 'from'|'to'|null

  const result = ((parseFloat(amount)||0) / (rates[from]||1) * (rates[to]||1))
    .toLocaleString('ar', { maximumFractionDigits:4 });

  const fromC = CURRENCIES.find(c=>c.code===from);
  const toC   = CURRENCIES.find(c=>c.code===to);
  const filtered = CURRENCIES.filter(c =>
    c.name.includes(search) || c.code.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div style={st.card}>
        {/* From */}
        <div style={{width:'100%', marginBottom:10}}>
          <div style={st.label}>من</div>
          <button style={st.curPickBtn} onClick={() => setPicking('from')}>
            {fromC?.flag} {fromC?.code} — {fromC?.name} ▾
          </button>
          <input style={st.cvtInput} value={amount} onChange={e=>setAmount(e.target.value)}
            type="number" placeholder="المبلغ" />
        </div>

        <RippleBtn style={st.swapBtn} onClick={() => { setFrom(to); setTo(from); }}>⇅</RippleBtn>

        {/* To */}
        <div style={{width:'100%', marginBottom:10}}>
          <div style={st.label}>إلى</div>
          <button style={st.curPickBtn} onClick={() => setPicking('to')}>
            {toC?.flag} {toC?.code} — {toC?.name} ▾
          </button>
          <div style={{...st.cvtInput, display:'flex', alignItems:'center', justifyContent:'flex-end'}}>
            <span style={{color:'#4ade80', fontWeight:900, fontSize:18}}>{result}</span>
          </div>
        </div>

        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', width:'100%'}}>
          <span style={{color:'#6b6b8a', fontSize:12}}>
            1 {from} = {((rates[to]||1)/(rates[from]||1)).toLocaleString('ar',{maximumFractionDigits:4})} {to}
          </span>
          <RippleBtn style={st.refreshBtn} onClick={onRefresh}>
            <span className={loading ? 'spin' : ''}>🔄</span>{loading ? '' : ' تحديث'}
          </RippleBtn>
        </div>
      </div>

      {/* Quick table */}
      <div style={st.sectionTitle}>مقارنة سريعة — {amount || 1} {from}</div>
      {['SAR','USD','EGP','SDG','AED','EUR','GBP','TRY','KWD'].filter(c=>c!==from).map(code => {
        const c = CURRENCIES.find(x=>x.code===code);
        const v = ((parseFloat(amount)||1)*(rates[code]||1)/(rates[from]||1))
          .toLocaleString('ar',{maximumFractionDigits:2});
        return (
          <div key={code} style={{...st.card, paddingTop:10, paddingBottom:10, justifyContent:'space-between'}}>
            <span style={{color:'#e8e8f0', fontSize:14}}>{c?.flag} {c?.name}</span>
            <span style={{color:'#f7a26a', fontWeight:700, fontSize:14}}>{v} {c?.symbol}</span>
          </div>
        );
      })}

      {/* Currency picker dropdown */}
      {picking && (
        <div className="overlay-enter" style={st.overlay} onClick={() => setPicking(null)}>
          <div className="modal-enter" style={st.pickerBox} onClick={e => e.stopPropagation()}>
            <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:10}}>
              <span style={{color:'#e8e8f0', fontWeight:700, fontSize:16}}>اختر العملة</span>
              <button style={st.closeBtn} onClick={() => setPicking(null)}>✕</button>
            </div>
            <input style={st.searchInput} value={search} onChange={e=>setSearch(e.target.value)}
              placeholder="بحث..." />
            <div style={{maxHeight:280, overflowY:'auto'}}>
              {filtered.map(c => (
                <button key={c.code} style={st.pickerItem} onClick={() => {
                  if (picking==='from') setFrom(c.code); else setTo(c.code);
                  setPicking(null); setSearch('');
                }}>
                  <span>{c.flag} {c.name}</span>
                  <span style={{color:'#6b6b8a'}}>{c.code}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── FormModal ─────────────────────────────────────────────────────────────────
function FormModal({ title, accentColor, onClose, onAdd }) {
  const [name, setName]         = useState('');
  const [amount, setAmount]     = useState('');
  const [period, setPeriod]     = useState('monthly');
  const [currency, setCurrency] = useState('SAR');
  const [nextDate, setNextDate] = useState('');
  const [pickCur, setPickCur]   = useState(false);
  const [search, setSearch]     = useState('');

  const selCur = CURRENCIES.find(c=>c.code===currency);
  const filtered = CURRENCIES.filter(c =>
    c.name.includes(search) || c.code.toLowerCase().includes(search.toLowerCase())
  );

  function submit() {
    if (!name.trim() || !amount) { alert('يرجى إدخال الاسم والمبلغ'); return; }
    onAdd({ name:name.trim(), amount:parseFloat(amount), period, currency, nextDate });
  }

  return (
    <div className="overlay-enter" style={st.overlay} onClick={onClose}>
      <div className="modal-enter" style={st.modal} onClick={e=>e.stopPropagation()}>

        <label style={st.label}>الاسم</label>
        <input style={st.input} value={name} onChange={e=>setName(e.target.value)} placeholder="Netflix, الراتب..." />

        <div style={{display:'flex', gap:10, marginBottom:12}}>
          <div style={{flex:1}}>
            <label style={st.label}>المبلغ</label>
            <input style={st.input} value={amount} onChange={e=>setAmount(e.target.value)} type="number" placeholder="0" />
          </div>
          <div style={{flex:1}}>
            <label style={st.label}>العملة</label>
            <button style={{...st.input, cursor:'pointer', textAlign:'right'}} onClick={() => setPickCur(!pickCur)}>
              {selCur?.flag} {selCur?.code} ▾
            </button>
          </div>
        </div>

        {pickCur && (
          <div style={{background:'#1a1a26', borderRadius:10, padding:10, marginBottom:12, maxHeight:200, overflowY:'auto'}}>
            <input style={st.searchInput} value={search} onChange={e=>setSearch(e.target.value)} placeholder="بحث عملة..." />
            {filtered.map(c => (
              <button key={c.code} style={st.pickerItem} onClick={() => { setCurrency(c.code); setPickCur(false); setSearch(''); }}>
                <span>{c.flag} {c.name}</span>
                <span style={{color:'#6b6b8a'}}>{c.code}</span>
              </button>
            ))}
          </div>
        )}

        <label style={st.label}>النوع</label>
        <div style={{display:'flex', gap:6, flexWrap:'wrap', marginBottom:12}}>
          {Object.entries(PERIODS).map(([k,v]) => (
            <button key={k}
              style={{...st.periodBtn, ...(period===k ? {background:accentColor, borderColor:accentColor, color:'#fff'} : {})}}
              onClick={() => setPeriod(k)}>{v}</button>
          ))}
        </div>

        <label style={st.label}>التاريخ القادم</label>
        <input style={st.input} value={nextDate} onChange={e=>setNextDate(e.target.value)} type="date" />

        <div style={{display:'flex', gap:10, marginTop:16}}>
          <RippleBtn style={st.btnCancel} onClick={onClose}>إلغاء</RippleBtn>
          <RippleBtn style={{...st.btnSubmit, background:accentColor}} onClick={submit}>إضافة ✓</RippleBtn>
        </div>
      </div>
    </div>
  );
}

// ── CurrencyModal ─────────────────────────────────────────────────────────────
function CurrencyModal({ selected, onSelect, onClose }) {
  const [search, setSearch] = useState('');
  const filtered = CURRENCIES.filter(c =>
    c.name.includes(search) || c.code.toLowerCase().includes(search.toLowerCase())
  );
  return (
    <div className="overlay-enter" style={st.overlay} onClick={onClose}>
      <div className="modal-enter" style={st.modal} onClick={e=>e.stopPropagation()}>
        <div style={st.modalHandle} />
        <div style={{display:'flex', justifyContent:'space-between', marginBottom:12}}>
          <span style={{fontSize:17, fontWeight:900, color:'#e8e8f0'}}>عملة العرض</span>
          <button style={st.closeBtn} onClick={onClose}>✕</button>
        </div>
        <input style={st.searchInput} value={search} onChange={e=>setSearch(e.target.value)} placeholder="بحث..." />
        <div style={{maxHeight:360, overflowY:'auto'}}>
          {filtered.map(c => (
            <button key={c.code} style={{...st.pickerItem, ...(c.code===selected?{background:'#7c6af715'}:{})}}
              onClick={() => onSelect(c.code)}>
              <span>{c.flag} {c.name}</span>
              <span style={{color: c.code===selected ? '#7c6af7':'#6b6b8a'}}>
                {c.code===selected ? '✓ ' : ''}{c.code}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function Empty({ icon, text }) {
  return (
    <div style={{textAlign:'center', padding:'40px 20px', color:'#6b6b8a'}}>
      <div style={{fontSize:40, opacity:0.4}}>{icon}</div>
      <div style={{marginTop:12, fontSize:14}}>{text}</div>
    </div>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const st = {
  root: { fontFamily:'Cairo, Noto Sans Arabic, sans-serif', background:'#0a0a0f', color:'#e8e8f0', minHeight:'100vh', direction:'rtl', overflowX:'hidden' },
  header: { background:'linear-gradient(135deg,#0f0f1a,#0a0a14)', padding:'40px 16px 16px' },
  headerRow: { display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:16 },
  headerTitle: { fontSize:26, fontWeight:900, background:'linear-gradient(90deg,#fff,#b0a8ff)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' },
  headerSub: { fontSize:12, color:'#6b6b8a', marginTop:2 },
  curBtn: { background:'#12121a', border:'1px solid #2a2a40', borderRadius:10, color:'#e8e8f0', fontSize:13, fontWeight:700, padding:'7px 12px', cursor:'pointer' },
  summaryRow: { display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:12 },
  sumCard: { background:'#12121a', border:'1px solid', borderRadius:14, padding:14 },
  sumLabel: { fontSize:11, color:'#6b6b8a', fontWeight:700 },
  sumVal: { fontSize:18, fontWeight:900, marginTop:4 },
  sumSub: { fontSize:11, color:'#6b6b8a', marginTop:2 },
  ribbon: { display:'flex', alignItems:'center', gap:10, background:'#1a1030', border:'1px solid #7c6af730', borderRadius:12, padding:'10px 12px' },
  dot: { width:8, height:8, borderRadius:4, background:'#7c6af7', flexShrink:0, animation:'pulse 1.5s infinite' },
  tabs: { display:'flex', gap:8, padding:'14px 16px' },
  tab: { flex:1, padding:'10px 0', background:'#12121a', border:'1px solid #2a2a40', borderRadius:12, color:'#6b6b8a', fontWeight:700, fontSize:12, cursor:'pointer', fontFamily:'inherit' },
  tabActive: { background:'#7c6af7', borderColor:'#7c6af7', color:'#fff' },
  content: { padding:'0 16px 60px' },
  addBtn: { width:'100%', padding:14, background:'#7c6af715', border:'1px solid #7c6af750', borderRadius:12, color:'#7c6af7', fontWeight:700, fontSize:15, cursor:'pointer', marginBottom:14, fontFamily:'inherit' },
  card: { background:'#12121a', border:'1px solid #2a2a40', borderRadius:14, padding:14, marginBottom:10, display:'flex', alignItems:'center', gap:12 },
  cardIcon: { width:44, height:44, borderRadius:12, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, flexShrink:0 },
  cardName: { fontSize:15, fontWeight:700, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' },
  cardMeta: { display:'flex', gap:6, marginTop:4, flexWrap:'wrap' },
  badge: { fontSize:10, fontWeight:700, padding:'2px 8px', borderRadius:20 },
  cardDate: { fontSize:11, color:'#6b6b8a', marginTop:4 },
  cardAmt: { fontSize:15, fontWeight:900, textAlign:'left' },
  delBtn: { background:'none', border:'none', cursor:'pointer', fontSize:15, marginTop:4, display:'block', marginRight:'auto' },
  sectionTitle: { fontSize:12, color:'#6b6b8a', fontWeight:700, letterSpacing:1, marginBottom:10, marginTop:20 },
  // Converter
  curPickBtn: { width:'100%', background:'#1a1a26', border:'1px solid #2a2a40', borderRadius:10, color:'#e8e8f0', padding:'10px 12px', textAlign:'right', cursor:'pointer', fontFamily:'inherit', fontSize:13, marginBottom:8 },
  cvtInput: { width:'100%', background:'#1a1a26', border:'1px solid #2a2a40', borderRadius:10, color:'#e8e8f0', padding:'10px 12px', fontSize:16, fontWeight:700, textAlign:'right', boxSizing:'border-box', fontFamily:'inherit' },
  swapBtn: { background:'#1a1a26', border:'1px solid #2a2a40', borderRadius:22, width:44, height:44, fontSize:20, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 10px', color:'#e8e8f0' },
  refreshBtn: { background:'none', border:'none', color:'#7c6af7', cursor:'pointer', fontSize:13, fontFamily:'inherit' },
  // Modals
  overlay: { position:'fixed', inset:0, background:'rgba(0,0,0,0.7)', display:'flex', alignItems:'flex-end', justifyContent:'center', zIndex:100 },
  modal: { background:'#12121a', borderRadius:'24px 24px 0 0', padding:20, width:'100%', maxWidth:480, maxHeight:'90vh', overflowY:'auto' },
  modalHandle: { width:40, height:4, background:'#2a2a40', borderRadius:2, margin:'0 auto 16px' },
  pickerBox: { background:'#12121a', borderRadius:20, padding:20, width:'calc(100% - 32px)', maxWidth:440, maxHeight:'85vh', overflowY:'auto', margin:'0 16px 16px' },
  pickerItem: { display:'flex', justifyContent:'space-between', alignItems:'center', width:'100%', background:'none', border:'none', borderBottom:'1px solid #2a2a40', padding:'11px 0', cursor:'pointer', color:'#e8e8f0', fontSize:14, fontFamily:'inherit', textAlign:'right' },
  searchInput: { width:'100%', background:'#1a1a26', border:'1px solid #2a2a40', borderRadius:10, padding:'10px 12px', color:'#e8e8f0', marginBottom:8, boxSizing:'border-box', fontFamily:'inherit', fontSize:14 },
  closeBtn: { background:'none', border:'none', color:'#6b6b8a', cursor:'pointer', fontSize:18 },
  label: { fontSize:11, color:'#6b6b8a', fontWeight:700, marginBottom:6, display:'block' },
  input: { width:'100%', background:'#1a1a26', border:'1px solid #2a2a40', borderRadius:10, padding:'11px 12px', color:'#e8e8f0', fontSize:14, marginBottom:12, boxSizing:'border-box', fontFamily:'inherit', display:'block' },
  periodBtn: { padding:'7px 14px', background:'#1a1a26', border:'1px solid #2a2a40', borderRadius:20, color:'#6b6b8a', fontSize:12, fontWeight:700, cursor:'pointer', fontFamily:'inherit' },
  btnCancel: { flex:1, padding:13, background:'#1a1a26', border:'none', borderRadius:12, color:'#6b6b8a', fontWeight:700, cursor:'pointer', fontFamily:'inherit' },
  btnSubmit: { flex:2, padding:13, border:'none', borderRadius:12, color:'#fff', fontWeight:700, cursor:'pointer', fontFamily:'inherit', fontSize:15 },
};
