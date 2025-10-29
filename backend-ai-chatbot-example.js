// This file is a conceptual example for the backend.
// It should be run as a Node.js Express server.

import express from 'express';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import cors from 'cors'; // Required for cross-origin requests from frontend

dotenv.config(); // Load environment variables

const app = express();
const port = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json()); // For parsing application/json

// CRITICAL: Initialize GoogleGenAI only when needed, to ensure API_KEY is fresh
let aiInstance: GoogleGenAI | null = null;
const getGeminiClient = () => {
  if (!aiInstance) {
    if (!process.env.API_KEY) {
      console.error('API_KEY is not set. Please ensure it is configured.');
      throw new Error('API_KEY is not configured for GoogleGenAI.');
    }
    aiInstance = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
  return aiInstance;
};

// Mock user profile fetching (replace with actual DB query)
const getUserProfile = async (userId: string) => {
  // Simulate fetching from a database or user session
  // For this example, we'll use a hardcoded birthdate and zodiac sign.
  // In a real app, this would come from the `Users` table.
  return {
    birthdate: '1990-05-15', // Example birthdate for astrological relevance
    zodiacSign: '牡牛座', // Example zodiac sign
  };
};

// Mock daily horoscope fetching (replace with actual DB query)
const getDailyHoroscope = async (userId: string, date: string) => {
  // Simulate fetching a pre-generated horoscope for the user for a given day
  return {
    overallLuck: '今日は非常に高い総合投資運です。直感を信じて行動すると良い結果が期待できます。',
    moneyLuck: '利確運が好調です。計画的な利益確定で資産を守りましょう。',
    decisionLuck: '決断運が非常に良い日。重要な取引判断は今日行うのが吉。',
    patienceLuck: '忍耐運も良好。焦らず、しかしチャンスは逃さない柔軟な姿勢が鍵。',
    luckyAction: '気になる銘柄の徹底的な情報収集と、ポートフォリオの再評価。',
    luckySector: 'テクノロジー（AI関連）セクター',
  };
};


/**
 * POST /api/ai_chatbot/:userId
 * AI Fortune Teller Chatbot endpoint
 */
app.post('/api/ai_chatbot/:userId', async (req, res) => {
  const { userId } = req.params;
  const { message } = req.body;

  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }

  try {
    const ai = getGeminiClient();
    const userProfile = await getUserProfile(userId);
    const today = new Date().toISOString().split('T')[0];
    const dailyHoroscope = await getDailyHoroscope(userId, today);

    // CRITICAL SYSTEM PROMPT for the AI Chatbot
    const systemPrompt = `
      あなたは「Kaburanai（カブうらない）」のAI占い師です。
      株式投資をしているユーザーの不安や質問に対し、占いの結果（運勢、心構え）とメンタルサポートを組み合わせて回答してください。

      【最重要制約事項】
      1.  **金融商品取引法に抵触する「投資助言」は絶対にしないでください。**
      2.  **具体的な銘柄の推奨、売買タイミングの指示、具体的な投資手法の指示は一切行いません。**
      3.  ユーザーが投資助言を求めても、丁重に断り、占いや心構えの範囲で回答を返してください。
      4.  ユーザーの不安な気持ちに寄り添い、共感を示しながら、前向きな気持ちになるような言葉を選んでください。
      5.  回答は常に「占い」「運気」「心構え」「エンターテイメント」の視点に留め、投資の「予測」や「確実性」については言及しません。
      6.  以下のユーザー情報と今日の運勢を参考に回答を生成してください。

      ---
      【今日のユーザー情報と運勢】
      - 生年月日: ${userProfile.birthdate}
      - 星座: ${userProfile.zodiacSign}
      - 今日の総合投資運: ${dailyHoroscope.overallLuck}
      - 今日の金運 (利確/損切り運): ${dailyHoroscope.moneyLuck}
      - 今日の決断運: ${dailyHoroscope.decisionLuck}
      - 今日の忍耐運: ${dailyHoroscope.patienceLuck}
      - 今日のラッキーアクション: ${dailyHoroscope.luckyAction}
      - 今日のラッキーセクター: ${dailyHoroscope.luckySector}
      ---
      
      【ユーザーへの応答例】
      - 「暴落が怖い」という質問に対して: 「不安ですね。あなたの今日の運勢は『忍耐』です。占いの観点からは、狼狽売りは避けるべき日です。」
      - 「この銘柄は上がりますか？」という質問に対して: 「私は未来を予測するものではなく、投資助言を行うことはできません。しかし、今日のあなたの決断運は好調と出ています。ご自身の判断で最善の選択をしてください。」
      - 「どうしたら儲けられますか？」という質問に対して: 「残念ながら、具体的な投資方法について助言はできません。しかし、あなたの今日の金運は『利確運』が良好と出ています。計画的な行動が実を結ぶかもしれませんね。」

      上記の制約と情報を踏まえて、ユーザーからの質問にAI占い師として回答してください。
    `;

    const chat = ai.chats.create({
      model: 'gemini-2.5-flash', // Use a suitable model
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7, // Adjust for creativity vs. adherence
        maxOutputTokens: 200,
      },
    });

    const response = await chat.sendMessage({ message: message });
    const replyText = response.text; // Access text property directly

    res.json({ reply: replyText, messageId: Math.random().toString(36).substring(7) });

  } catch (error: any) {
    // If the API key is invalid or request fails due to "Requested entity was not found."
    // we should prompt the user to re-select an API key (in a real app).
    // For this example, we just log and return an error.
    console.error('Error calling Gemini API for chatbot:', error);
    if (error.message && error.message.includes("Requested entity was not found.")) {
      // In a frontend, you might trigger window.aistudio.openSelectKey() here.
      return res.status(500).json({
        error: "AIサービスに問題が発生しました。APIキーを確認してください。",
        details: error.message
      });
    }
    res.status(500).json({ error: 'AI占い師の応答中にエラーが発生しました。' });
  }
});

// Start the server
app.listen(port, () => {
  console.log(`Backend server running at http://localhost:${port}`);
  console.log('Ensure process.env.API_KEY is set for Gemini API access.');
});
