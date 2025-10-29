
import React, { useEffect, useState } from 'react';
import { GoogleGenAI, Type } from '@google/genai';
import {
  DailyHoroscope,
  MarketSentiment,
  AiOracle,
  MarketMaxim,
  UserProfile,
} from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const generateDashboardDataWithAI = async (
  userProfile: UserProfile,
  date: string,
): Promise<{
  horoscope: DailyHoroscope;
  marketSentiment: MarketSentiment;
  aiOracle: AiOracle;
  marketMaxim: MarketMaxim;
}> => {
  const model = 'gemini-2.5-flash';
  const prompt = `あなたはプロの金融占星術師であり、四柱推命鑑定士でもあります。
以下のユーザープロフィールと指定された日付に基づき、西洋占星術と東洋占術（四柱推命）の両方の観点から、投資占いダッシュボードのデータを生成してください。

- ユーザーの星座: ${userProfile.zodiacSign}
- ユーザーの生年月日: ${userProfile.birthdate}
- 占う日付: ${date}

以下のJSONスキーマに従って、すべてのフィールドを日本語で、創造的かつ示唆に富む内容で生成してください。
- overallLuck (総合投資運): 西洋占星術に基づく全体運。
- moneyLuck (金運): 利確や損切りに関する運勢。
- decisionLuck (決断運): 取引判断に関する運勢。
- patienceLuck (忍耐運): 待つことに関する運勢。
- luckyAction (ラッキーアクション): 運気を上げるための具体的な行動。
- luckySector (ラッキーセクター): 幸運を呼ぶ可能性のある株式市場のセクター。
- shichusuimeiLuck (四柱推命運): ユーザーの生年月日から導き出される四柱推命（日干など）を考慮した、その日の総合的な運勢。
- luckyColor (ラッキーカラー): 運気を高める色。
- luckyNumber (ラッキーナンバー): その日の幸運の数字。
- marketSentiment (市場センチメント): 市場全体の雰囲気を "強気", "弱気", "恐怖", "中立" のいずれかで判断。
- oracleMessage (AIオラクルメッセージ): 全ての占いの結果と市場センチメントを統合し、ユーザーへの助言メッセージを作成。
- maximText (その日の相場格言): 投資家向けのオリジナルで示唆に富む格言。`;

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      horoscope: {
        type: Type.OBJECT,
        properties: {
          overallLuck: { type: Type.STRING },
          moneyLuck: { type: Type.STRING },
          decisionLuck: { type: Type.STRING },
          patienceLuck: { type: Type.STRING },
          luckyAction: { type: Type.STRING },
          luckySector: { type: Type.STRING },
          shichusuimeiLuck: { type: Type.STRING },
          luckyColor: { type: Type.STRING },
          luckyNumber: { type: Type.INTEGER },
        },
        required: [
          'overallLuck',
          'moneyLuck',
          'decisionLuck',
          'patienceLuck',
          'luckyAction',
          'luckySector',
          'shichusuimeiLuck',
          'luckyColor',
          'luckyNumber',
        ],
      },
      marketSentiment: {
        type: Type.STRING,
        enum: [
          MarketSentiment.Bullish,
          MarketSentiment.Bearish,
          MarketSentiment.Fear,
          MarketSentiment.Neutral,
        ],
      },
      aiOracle: {
        type: Type.OBJECT,
        properties: {
          oracleMessage: { type: Type.STRING },
        },
        required: ['oracleMessage'],
      },
      marketMaxim: {
        type: Type.OBJECT,
        properties: {
          maximText: { type: Type.STRING },
        },
        required: ['maximText'],
      },
    },
    required: ['horoscope', 'marketSentiment', 'aiOracle', 'marketMaxim'],
  };

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema,
      temperature: 0.8,
    },
  });

  const parsedJson = JSON.parse(response.text);

  return {
    horoscope: parsedJson.horoscope,
    marketSentiment: parsedJson.marketSentiment,
    aiOracle: {
      sentiment: parsedJson.marketSentiment,
      oracleMessage: parsedJson.aiOracle.oracleMessage,
    },
    marketMaxim: {
      maximDate: date,
      maximText: parsedJson.marketMaxim.maximText,
    },
  };
};

const Dashboard: React.FC = () => {
  const [horoscope, setHoroscope] = useState<DailyHoroscope | null>(null);
  const [marketSentiment, setMarketSentiment] = useState<MarketSentiment | null>(
    null,
  );
  const [aiOracle, setAiOracle] = useState<AiOracle | null>(null);
  const [marketMaxim, setMarketMaxim] = useState<MarketMaxim | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0],
  );

  useEffect(() => {
    const loadDashboardData = async () => {
      setLoading(true);
      setError(null);
      try {
        const storedProfile = localStorage.getItem('userProfile');
        const profile = storedProfile ? JSON.parse(storedProfile) : null;
        if (!userProfile && profile) {
          setUserProfile(profile);
        }

        if (profile) {
          const data = await generateDashboardDataWithAI(profile, selectedDate);
          setHoroscope(data.horoscope);
          setMarketSentiment(data.marketSentiment);
          setAiOracle(data.aiOracle);
          setMarketMaxim(data.marketMaxim);
        }
      } catch (err) {
        setError('ダッシュボードデータの読み込みに失敗しました。');
        console.error('Failed to load dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, [selectedDate]); // Re-run when selectedDate changes

  if (loading) {
    return (
      <div className="flex justify-center items-center h-full">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-indigo-500"></div>
        <p className="ml-4 text-gray-600">AIがあなたの運勢を生成中...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-red-600 text-center p-4 bg-red-100 rounded-md">
        {error}
      </div>
    );
  }

  if (!userProfile) {
    return (
      <div className="text-center p-8 bg-yellow-50 rounded-lg shadow-md border border-yellow-200">
        <h3 className="text-2xl font-bold text-yellow-800 mb-4">ようこそ！</h3>
        <p className="text-gray-700 text-lg">
          まずはじめに、プロフィールページであなたの生年月日を登録してください。
          <br />
          あなただけの投資占いが表示されるようになります。
        </p>
        <p className="mt-4 text-sm text-gray-500">
          左、または上のメニューから「プロフィール」を選択してください。
        </p>
      </div>
    );
  }

  if (!horoscope || !marketSentiment || !aiOracle || !marketMaxim) {
    return (
      <div className="text-gray-600 text-center p-4">
        占いデータの読み込みに失敗しました。
      </div>
    );
  }

  const getSentimentColor = (sentiment: MarketSentiment) => {
    switch (sentiment) {
      case MarketSentiment.Bullish:
        return 'text-green-600 bg-green-50';
      case MarketSentiment.Bearish:
        return 'text-red-600 bg-red-50';
      case MarketSentiment.Fear:
        return 'text-orange-600 bg-orange-50';
      case MarketSentiment.Neutral:
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <h2 className="text-4xl font-extrabold text-center text-indigo-700 mb-2">
        {selectedDate}の投資運ダッシュボード
      </h2>

      {/* Date Picker */}
      <div className="flex justify-center mb-6">
        <div className="relative w-full max-w-xs">
          <label htmlFor="date-picker" className="block text-center text-gray-600 mb-2 font-medium">
            別の日を占う
          </label>
          <input
            type="date"
            id="date-picker"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* User Info */}
      <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-6 rounded-xl shadow-lg border border-indigo-200">
        <h3 className="text-2xl font-bold text-indigo-800 mb-3">
          {userProfile.zodiacSign} のあなたの運勢
        </h3>
        <p className="text-gray-700 text-lg">
          生年月日: {userProfile.birthdate} | 星座: {userProfile.zodiacSign}
        </p>
      </div>
      
      {/* Astrologies */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Western Astrology */}
        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 space-y-4">
          <h3 className="text-2xl font-bold text-purple-700 flex items-center">
            <span className="material-icons text-3xl mr-2">🌟</span> 西洋占星術の観点
          </h3>
          <p><strong className="text-indigo-600">総合投資運:</strong> {horoscope.overallLuck}</p>
          <p><strong className="text-indigo-600">金運 (利確/損切り):</strong> {horoscope.moneyLuck}</p>
          <p><strong className="text-indigo-600">決断運:</strong> {horoscope.decisionLuck}</p>
          <p><strong className="text-indigo-600">忍耐運:</strong> {horoscope.patienceLuck}</p>
        </div>
        
        {/* Eastern Astrology */}
        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 space-y-4">
          <h3 className="text-2xl font-bold text-green-700 flex items-center">
            <span className="material-icons text-3xl mr-2">public</span> 東洋占術の観点
          </h3>
          <p><strong className="text-emerald-600">四柱推命運:</strong> {horoscope.shichusuimeiLuck}</p>
          <div className="flex items-center space-x-6">
             <p><strong className="text-emerald-600">ラッキーカラー:</strong> {horoscope.luckyColor}</p>
             <p><strong className="text-emerald-600">ラッキーナンバー:</strong> {horoscope.luckyNumber}</p>
          </div>
        </div>
      </div>


      {/* Lucky Action & Sector */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
          <h3 className="text-2xl font-bold text-purple-700 mb-4 flex items-center">
            <span className="material-icons text-3xl mr-2">🚀</span> ラッキーアクション
          </h3>
          <p className="text-gray-800 text-lg leading-relaxed">{horoscope.luckyAction}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
          <h3 className="text-2xl font-bold text-purple-700 mb-4 flex items-center">
            <span className="material-icons text-3xl mr-2">📈</span> ラッキーセクター
          </h3>
          <p className="text-gray-800 text-lg leading-relaxed">{horoscope.luckySector}</p>
        </div>
      </div>

      {/* AI Sentiment & AI Oracle */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-100 p-6 rounded-xl shadow-lg border border-blue-200">
        <h3 className="text-2xl font-bold text-blue-800 mb-4 flex items-center">
          <span className="material-icons text-3xl mr-2">🤖</span> AIセンチメント × 占い
        </h3>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-4 pb-4 border-b border-blue-200">
          <p className="text-xl font-semibold text-gray-700 mr-4">
            市場センチメント:{' '}
            <span
              className={`inline-block px-3 py-1 rounded-full text-lg font-bold ${getSentimentColor(
                aiOracle.sentiment,
              )}`}
            >
              {aiOracle.sentiment}
            </span>
          </p>
        </div>
        <div className="bg-white p-5 rounded-lg shadow-md border border-blue-100">
          <h4 className="text-xl font-bold text-blue-700 mb-3">AIオラクルからの助言</h4>
          <p className="text-gray-800 text-lg leading-relaxed">
            {aiOracle.oracleMessage}
          </p>
        </div>
      </div>

      {/* AI Market Maxim */}
      <div className="bg-gradient-to-br from-green-50 to-emerald-100 p-6 rounded-xl shadow-lg border border-green-200">
        <h3 className="text-2xl font-bold text-emerald-800 mb-4 flex items-center">
          <span className="material-icons text-3xl mr-2"> wisdom</span> その日の相場格言 (AI生成)
        </h3>
        <div className="bg-white p-5 rounded-lg shadow-md border border-green-100">
          <p className="text-gray-800 text-lg italic leading-relaxed">
            "{marketMaxim.maximText}"
          </p>
          <p className="text-right text-sm text-gray-500 mt-2">
            ({marketMaxim.maximDate})
          </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;