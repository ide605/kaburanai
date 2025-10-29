import { TarotCard, ZodiacSign } from './types';

export const ZODIAC_SIGNS: { value: ZodiacSign; label: string }[] = [
  { value: ZodiacSign.Aries, label: '牡羊座' },
  { value: ZodiacSign.Taurus, label: '牡牛座' },
  { value: ZodiacSign.Gemini, label: '双子座' },
  { value: ZodiacSign.Cancer, label: '蟹座' },
  { value: ZodiacSign.Leo, label: '獅子座' },
  { value: ZodiacSign.Virgo, label: '乙女座' },
  { value: ZodiacSign.Libra, label: '天秤座' },
  { value: ZodiacSign.Scorpio, label: '蠍座' },
  { value: ZodiacSign.Sagittarius, label: '射手座' },
  { value: ZodiacSign.Capricorn, label: '山羊座' },
  { value: ZodiacSign.Aquarius, label: '水瓶座' },
  { value: ZodiacSign.Pisces, label: '魚座' },
];

export const TAROT_CARDS: TarotCard[] = [
  {
    name: '太陽 (The Sun)',
    imageUrl: 'https://images.unsplash.com/photo-1518173541487-b956a9089ee2', // Placeholder image
    interpretation: '希望、成功、活気。強気のムードです。',
    mood: '強気',
    mindset: '自信を持って行動する、新しい視点を取り入れる',
  },
  {
    name: '吊るされた男 (The Hanged Man)',
    imageUrl: 'https://images.unsplash.com/photo-1549414594-ce7518590637', // Placeholder image
    interpretation: '忍耐、視点の転換、自己犠牲。忍耐が試されるムードです。',
    mood: '不確実',
    mindset: '冷静に状況を見極める、焦らない、損切りも視野に入れる',
  },
  {
    name: '運命の輪 (Wheel of Fortune)',
    imageUrl: 'https://images.unsplash.com/photo-1582236814920-d6e27771761e', // Placeholder image
    interpretation: '変化、転機、好転。流れに乗るべきムードです。',
    mood: '転換期',
    mindset: 'チャンスを逃さない、変化を恐れない、臨機応変に対応する',
  },
  {
    name: '死神 (Death)',
    imageUrl: 'https://images.unsplash.com/photo-1598462057975-f5b1d4b68e7b', // Placeholder image
    interpretation: '終焉、再生、手放し。古いものを手放し、新しい始まりを受け入れるムードです。',
    mood: '再編',
    mindset: '執着を手放す、潔い決断をする、リスク管理を徹底する',
  },
  {
    name: '愚者 (The Fool)',
    imageUrl: 'https://images.unsplash.com/photo-1602447950794-cf2a9c1d1a12', // Placeholder image
    interpretation: '自由、無限の可能性、無謀な始まり。直感を信じ、新しいことに挑戦するムードです。',
    mood: '冒険',
    mindset: '恐れずに飛び込む、柔軟な思考を持つ、新しい情報を積極的に取り入れる',
  },
  {
    name: '力 (Strength)',
    imageUrl: 'https://images.unsplash.com/photo-1579782504863-718e8d8c3f7b', // Placeholder image
    interpretation: '内なる力、勇気、自己制御。困難に打ち勝つ精神力が必要です。',
    mood: '堅実',
    mindset: '冷静沈着に、感情に流されない、長期的な視点を持つ',
  },
  {
    name: '審判 (Judgment)',
    imageUrl: 'https://images.unsplash.com/photo-1592500021669-7e4d82f71f6d', // Placeholder image
    interpretation: '決断、再生、結果。重要な判断が求められる時です。',
    mood: '決定',
    mindset: '過去の行動を振り返る、客観的な分析、明確な目標設定',
  },
  {
    name: '世界 (The World)',
    imageUrl: 'https://images.unsplash.com/photo-1590487042857-7f91f7a6f2b4', // Placeholder image
    interpretation: '達成、統合、完成。目標達成の時が近づいています。',
    mood: '達成',
    mindset: 'これまでを評価する、次の目標を設定する、感謝の気持ちを持つ',
  },
];
