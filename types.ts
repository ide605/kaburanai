export enum ZodiacSign {
  Aries = '牡羊座',
  Taurus = '牡牛座',
  Gemini = '双子座',
  Cancer = '蟹座',
  Leo = '獅子座',
  Virgo = '乙女座',
  Libra = '天秤座',
  Scorpio = '蠍座',
  Sagittarius = '射手座',
  Capricorn = '山羊座',
  Aquarius = '水瓶座',
  Pisces = '魚座',
}

export interface UserProfile {
  birthdate: string; // YYYY-MM-DD
  zodiacSign: ZodiacSign;
}

export interface DailyHoroscope {
  overallLuck: string; // Today's overall investment luck
  moneyLuck: string; // Profit/loss cutting luck
  decisionLuck: string; // Decision making luck
  patienceLuck: string; // Patience luck
  luckyAction: string;
  luckySector: string;
  shichusuimeiLuck: string; // Luck from Shichusuimei perspective
  luckyColor: string;
  luckyNumber: number;
}

export enum MarketSentiment {
  Bullish = '強気',
  Bearish = '弱気',
  Fear = '恐怖',
  Neutral = '中立',
}

export interface AiOracle {
  sentiment: MarketSentiment;
  oracleMessage: string;
}

export interface StockCompatibilityResult {
  stockName: string;
  compatibilityScore: number; // 0-100
  advice: string;
}

export interface TarotCard {
  name: string;
  imageUrl: string;
  interpretation: string;
  mood: string;
  mindset: string;
}

export interface Rune {
  name: string;
  imageUrl: string;
  interpretation: string;
  keyword: string;
}

export interface LuckyDay {
  date: string; // YYYY-MM-DD
  name: string; // e.g., "一粒万倍日"
  description: string;
}

export interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'ai';
}

export interface MarketMaxim {
  maximDate: string; // YYYY-MM-DD
  maximText: string;
}

// FIX: Add missing EconomicNewsItem interface.
export interface EconomicNewsItem {
  title: string;
  summary: string;
}
