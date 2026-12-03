import { create } from 'zustand';

const API_BASE = 'http://localhost:8000'; // Позже заменим на ngrok URL

export interface User {
  firstName: string;
  username: string;
  photoUrl: string;
  balanceTon: number;
  balanceUsdt: number;
  balancePoints: number;
}

export interface Gift {
  id: string;
  name: string;
  emoji: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

export type RocketStatus = 'waiting' | 'flying' | 'crashed';

interface RocketState {
  status: RocketStatus;
  multiplier: number;
  history: number[];
  hash: string;
}

interface AppState {
  user: User;
  nftInventory: Gift[];
  rocket: RocketState;
  fetchProfile: () => Promise<void>;
  fetchInventory: () => Promise<void>;
  placeBet: (amount: number) => Promise<void>;
  cashout: () => Promise<void>;
  connectWS: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  user: {
    firstName: 'Загрузка...',
    username: '',
    photoUrl: '',
    balanceTon: 0,
    balanceUsdt: 0,
    balancePoints: 0
  },
  nftInventory: [],
  rocket: {
    status: 'waiting',
    multiplier: 1,
    history: [1.24, 2.45, 1.82, 5.67, 3.21, 1.45],
    hash: ''
  },

  fetchProfile: async () => {
    try {
      const tg = window.Telegram?.WebApp;
      if (tg && tg.initData) {
        const response = await fetch(`${API_BASE}/api/profile`, {
          headers: { 'X-Init-Data': tg.initData }
        });
        if (response.ok) {
          const data = await response.json();
          set({
            user: {
              firstName: data.first_name || 'Друг',
              username: data.username || '',
              photoUrl: data.photo_url || '',
              balanceTon: data.balance_ton || 0,
              balanceUsdt: data.balance_usdt || 0,
              balancePoints: data.balance_points || 0
            }
          });
        }
      }
    } catch (e) {
      console.warn('Backend offline', e);
    }
  },

  fetchInventory: async () => {
    try {
      const tg = window.Telegram?.WebApp;
      if (tg && tg.initData) {
        const response = await fetch(`${API_BASE}/api/gifts/inventory`, {
          headers: { 'X-Init-Data': tg.initData }
        });
        if (response.ok) {
          const data = await response.json();
          set({ nftInventory: data });
        }
      }
    } catch (e) {
      console.warn('Inventory error', e);
    }
  },

  placeBet: async (amount) => {
    try {
      const tg = window.Telegram?.WebApp;
      if (tg && tg.initData) {
        const res = await fetch(`${API_BASE}/api/rocket/bet`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Init-Data': tg.initData
          },
          body: JSON.stringify({ amount, auto_cashout: null })
        });
        if (!res.ok) {
            const err = await res.json();
            alert(err.detail || 'Ошибка ставки');
        } else {
            get().fetchProfile(); // Обновляем баланс
        }
      }
    } catch (e) { console.warn(e); }
  },

  cashout: async () => {
    try {
      const tg = window.Telegram?.WebApp;
      if (tg && tg.initData) {
        const res = await fetch(`${API_BASE}/api/rocket/cashout`, {
          method: 'POST',
          headers: { 'X-Init-Data': tg.initData }
        });
        if (!res.ok) {
            const err = await res.json();
            alert(err.detail || 'Ошибка вывода');
        } else {
            get().fetchProfile(); // Обновляем баланс
        }
      }
    } catch (e) { console.warn(e); }
  },

  connectWS: () => {
    const wsProto = API_BASE.startsWith('https') ? 'wss' : 'ws';
    const wsUrl = API_BASE.replace(/^https?/, wsProto) + '/api/rocket/ws';
    const ws = new WebSocket(wsUrl);

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.type === 'round_start') {
        set((state) => ({ rocket: { ...state.rocket, status: 'waiting', multiplier: 1, hash: msg.hash } }));
      }
      if (msg.type === 'flying') {
        set((state) => ({ rocket: { ...state.rocket, status: 'flying', multiplier: msg.multiplier } }));
      }
      if (msg.type === 'tick') {
        set((state) => ({ rocket: { ...state.rocket, multiplier: msg.multiplier } }));
      }
      if (msg.type === 'crashed') {
        set((state) => ({
          rocket: {
            ...state.rocket,
            status: 'crashed',
            multiplier: msg.crash,
            history: [msg.crash, ...state.rocket.history].slice(0, 20)
          }
        }));
      }
    };
    
    ws.onclose = () => {
        setTimeout(() => get().connectWS(), 2000);
    }
  }
}));