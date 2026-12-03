import { useEffect, useState, type ReactNode } from 'react';
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home as HomeIcon, Gift, Rocket as RocketIcon, User as UserIcon,
  ArrowUpRight, Sparkles, Clock, Zap, Package, CircleHelp
} from 'lucide-react';
import { useAppStore } from './store';

const transition = { duration: 0.35, ease: [0.22, 0.61, 0.36, 1] as const };

function LoadingScreen({ onComplete }: { onComplete: () => void }) {
  useEffect(() => {
    const timer = window.setTimeout(onComplete, 2200);
    return () => window.clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div className="loading-screen" exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
      <div className="loading-content">
        <svg className="loading-logo" viewBox="0 0 120 120" fill="none">
          <path d="M28 28 H94 L28 92 H94" stroke="#4C7DFF" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" pathLength="1" className="logo-path" />
        </svg>
        <motion.div className="loading-name" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1, duration: 0.6 }}>ZetUp</motion.div>
      </div>
    </motion.div>
  );
}

function Page({ children }: { children: ReactNode }) {
  return (
    <motion.div className="page" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={transition}>
      {children}
    </motion.div>
  );
}

function Avatar({ name, photo }: { name: string; photo?: string }) {
  return <div className="avatar">{photo ? <img src={photo} alt="Avatar" /> : name.charAt(0).toUpperCase()}</div>;
}

function Header() {
  const user = useAppStore((state) => state.user);
  return (
    <header className="topbar">
      <div className="brand"><span className="brand-symbol">Z</span><span>ZetUp</span></div>
      <Avatar name={user.firstName} photo={user.photoUrl} />
    </header>
  );
}

function BottomNavigation() {
  const location = useLocation();
  const navigate = useNavigate();
  const items = [
    { path: '/', label: 'Главная', icon: HomeIcon },
    { path: '/cases', label: 'Кейсы', icon: Gift },
    { path: '/rocket', label: 'Rocket', icon: RocketIcon },
    { path: '/profile', label: 'Профиль', icon: UserIcon }
  ];
  return (
    <nav className="bottom-nav">
      {items.map((item) => {
        const active = location.pathname === item.path;
        const Icon = item.icon;
        return (
          <button key={item.path} className={`nav-item ${active ? 'active' : ''}`} onClick={() => navigate(item.path)}>
            <Icon size={21} strokeWidth={1.8} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

function RoundBubble({ value }: { value: number }) {
  let color = 'blue';
  if (value >= 2 && value <= 5) color = 'mint';
  if (value > 5) color = 'pink';
  return <div className={`round-bubble ${color}`}>{value.toFixed(2)}x</div>;
}

function Home() {
  const user = useAppStore((state) => state.user);
  const history = useAppStore((state) => state.rocket.history);
  const navigate = useNavigate();
  return (
    <Page>
      <Header />
      <section className="welcome">
        <div className="eyebrow"><Sparkles size={14} /> YOUR SPACE STARTS HERE</div>
        <h1>Привет, <span>{user.firstName}</span></h1>
        <p>Играй. Открывай. Исследуй.</p>
      </section>
      <motion.section className="rocket-card" whileTap={{ scale: 0.99 }}>
        <div className="rocket-glow" />
        <div className="rocket-card-top">
          <span className="rocket-label"><span className="live-dot" /> ARCADE EXPERIENCE</span>
          <span className="rocket-tag"><Zap size={13} /> LIVE</span>
        </div>
        <motion.div className="rocket-art" animate={{ y: [0, -12, 0], rotate: [-2, 2, -2] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}>
          <div className="rocket-orbit orbit-one" />
          <div className="rocket-orbit orbit-two" />
          <span className="rocket-emoji">🚀</span>
        </motion.div>
        <div className="rocket-card-info">
          <h2>Rocket</h2>
          <p>Открой космос и исследуй новые высоты</p>
          <button className="primary-button" onClick={() => navigate('/rocket')}>Играть <ArrowUpRight size={18} /></button>
        </div>
      </motion.section>
      <section className="rounds-section">
        <div className="section-heading">
          <div><h3>Последние раунды</h3><p>История космических полётов</p></div>
          <Clock size={19} />
        </div>
        <div className="rounds-list">
          {history.map((value, index) => <RoundBubble key={`${value}-${index}`} value={value} />)}
        </div>
      </section>
    </Page>
  );
}

function Cases() {
  const cases = [
    { id: 'cosmos', name: 'Cosmos', emoji: '🌌', price: '10 Gram' },
    { id: 'neon', name: 'Neon', emoji: '💎', price: '50 Gram' },
    { id: 'galaxy', name: 'Galaxy', emoji: '🪐', price: '100 Gram' },
    { id: 'legend', name: 'Legend', emoji: '👑', price: '500 Gram' }
  ];
  return (
    <Page>
      <Header />
      <div className="page-heading">
        <div className="eyebrow"><Sparkles size={14} /> DIGITAL COLLECTIONS</div>
        <h1>Кейсы</h1>
        <p>Собирай уникальные цифровые предметы</p>
      </div>
      <div className="cases-grid">
        {cases.map((item) => (
          <motion.article className="case-card glass-card" key={item.id} whileTap={{ scale: 0.97 }}>
            <div className="case-emoji">{item.emoji}</div>
            <span className="case-rarity">CASE</span>
            <h3>{item.name}</h3>
            <div className="case-price">{item.price}</div>
            <button className="primary-button">Открыть</button>
          </motion.article>
        ))}
      </div>
      <div className="info-note">
        <CircleHelp size={18} />
        Кейсы открываются за Gram (TON). Внутри могут быть NFT-подарки.
      </div>
    </Page>
  );
}

function RocketGame() {
  const rocket = useAppStore((state) => state.rocket);
  const user = useAppStore((state) => state.user);
  const placeBet = useAppStore((state) => state.placeBet);
  const cashout = useAppStore((state) => state.cashout);
  const connectWS = useAppStore((state) => state.connectWS);
  const [betAmount, setBetAmount] = useState(0.5);
  const [isBetPlaced, setIsBetPlaced] = useState(false);

  useEffect(() => {
    connectWS();
  }, [connectWS]);

  const multiplierColor = rocket.status === 'flying' ? 'mint' : rocket.status === 'crashed' ? 'pink' : 'blue';

  const handleBet = () => {
    placeBet(betAmount);
    setIsBetPlaced(true);
  };

  const handleCashout = () => {
    cashout();
    setIsBetPlaced(false);
  };

  // Сброс ставки при новом раунде или краше
  useEffect(() => {
    if (rocket.status === 'crashed' || rocket.status === 'waiting') {
        if (rocket.status === 'crashed') setIsBetPlaced(false);
    }
  }, [rocket.status]);

  return (
    <Page>
      <Header />
      <div className="page-heading">
        <div className="eyebrow"><Zap size={14} /> ARCADE MODE</div>
        <h1>Rocket</h1>
        <p>Баланс: {user.balanceTon.toFixed(2)} Gram</p>
      </div>

      <section className="game-card glass-card">
        <div className="game-status">
          <span className={`status-badge ${rocket.status}`}>
            <span className="status-dot" />
            {rocket.status.toUpperCase()}
          </span>
        </div>

        <div className="game-space">
          <div className="game-stars" />
          <motion.div className="game-rocket" animate={rocket.status === 'flying' ? { y: [-10, -35, -10], rotate: [-5, 5, -5] } : { y: [0, -8, 0] }} transition={{ duration: 1, repeat: Infinity, ease: 'easeInOut' }}>
            🚀
          </motion.div>
          <motion.div key={multiplierColor} className={`game-multiplier ${multiplierColor}`} initial={{ scale: 0.85 }} animate={{ scale: 1 }}>
            {rocket.multiplier.toFixed(2)}x
          </motion.div>
          <p className="game-caption">{rocket.hash ? `HASH: ${rocket.hash.slice(0, 10)}...` : 'ОЖИДАНИЕ'}</p>
        </div>

        <div className="game-controls">
          {isBetPlaced && rocket.status === 'flying' ? (
            <button className="primary-button" style={{ background: 'var(--mint)', color: '#000' }} onClick={handleCashout}>
              Забрать { (betAmount * rocket.multiplier).toFixed(2) } Gram
            </button>
          ) : (
            <div style={{ display: 'flex', gap: 10 }}>
                <input type="number" value={betAmount} onChange={e => setBetAmount(Number(e.target.value))} disabled={isBetPlaced} style={{ width: 80, background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: 10, color: '#fff', padding: '0 10px', textAlign: 'center' }} />
                <button className="primary-button" onClick={handleBet} disabled={isBetPlaced || rocket.status !== 'waiting'}>
                  Поставить
                </button>
            </div>
          )}
        </div>
      </section>

      <section className="history-section">
        <div className="section-heading"><h3>История полётов</h3><Clock size={19} /></div>
        <div className="history-list">
          {rocket.history.map((value, index) => <RoundBubble key={`${value}-${index}`} value={value} />)}
        </div>
      </section>
    </Page>
  );
}

function Profile() {
  const user = useAppStore((state) => state.user);
  const inventory = useAppStore((state) => state.nftInventory);

  return (
    <Page>
      <Header />
      <div className="page-heading">
        <div className="eyebrow"><UserIcon size={14} /> YOUR ACCOUNT</div>
        <h1>Профиль</h1>
      </div>

      <section className="profile-user glass-card">
        <Avatar name={user.firstName} photo={user.photoUrl} />
        <div className="profile-user-info">
          <h2>{user.firstName}</h2>
          <p>@{user.username}</p>
        </div>
      </section>

      <section className="balance-section">
        <div className="section-heading"><h3>Баланс</h3></div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="balance-card glass-card" style={{ padding: 15, flexDirection: 'column', alignItems: 'flex-start' }}>
              <p>Gram (TON)</p>
              <h2 style={{ color: 'var(--blue)' }}>{user.balanceTon.toFixed(2)}</h2>
            </div>
            <div className="balance-card glass-card" style={{ padding: 15, flexDirection: 'column', alignItems: 'flex-start' }}>
              <p>USDT</p>
              <h2 style={{ color: 'var(--mint)' }}>{user.balanceUsdt.toFixed(2)}</h2>
            </div>
        </div>
        <button className="primary-button" style={{ marginTop: 15 }}>Пополнить</button>
      </section>

      <section className="inventory-section">
        <div className="section-heading">
          <div><h3>Мои NFT-подарки</h3><p>{inventory.length} предметов</p></div>
          <Package size={19} />
        </div>

        {inventory.length === 0 ? (
          <div className="empty-state glass-card">
            <div className="empty-icon">🎁</div>
            <h3>Пока пусто</h3>
            <p>Нет подарков. Посети раздел кейсов.</p>
          </div>
        ) : (
          <div className="inventory-grid">
            {inventory.map((gift) => (
              <div className="inventory-item glass-card" key={gift.id}>
                <div>{gift.emoji}</div>
                <h4>{gift.name}</h4>
                <span className={`rarity-${gift.rarity}`}>{gift.rarity}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </Page>
  );
}

function App() {
  const [loading, setLoading] = useState(true);
  const fetchProfile = useAppStore((state) => state.fetchProfile);
  const fetchInventory = useAppStore((state) => state.fetchInventory);

  useEffect(() => {
    void fetchProfile();
    void fetchInventory();
  }, [fetchProfile, fetchInventory]);

  return (
    <div className="app-shell">
      <AnimatePresence mode="wait">
        {loading ? (
          <LoadingScreen key="loading" onComplete={() => setLoading(false)} />
        ) : (
          <motion.div className="app-content" key="application" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
            <main className="main-content">
              <AnimatePresence mode="wait">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/cases" element={<Cases />} />
                  <Route path="/rocket" element={<RocketGame />} />
                  <Route path="/profile" element={<Profile />} />
                </Routes>
              </AnimatePresence>
            </main>
            <BottomNavigation />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;