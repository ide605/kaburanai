
import React, { useState, useEffect } from 'react';
import { StockCompatibilityResult, UserProfile } from '../types';
import { GoogleGenAI, Type } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// AI call for stock compatibility
const generateStockCompatibilityWithAI = async (
  userProfile: UserProfile,
  stockIdentifier: string,
): Promise<StockCompatibilityResult> => {
  const model = 'gemini-2.5-flash';
  const prompt = `あなたはエンターテイメント専門の金融占星術師です。
ユーザーの星座 (${userProfile.zodiacSign}) と指定された銘柄 (${stockIdentifier}) との「相性」を占ってください。
結果はエンターテイメントとして提供し、投資助言とは決して解釈されないようにしてください。

以下のJSONスキーマに従って、日本語で応答を生成してください。
- stockName: 銘柄の正式名称を調べて入力してください。
- compatibilityScore: 0から100までの相性スコアを生成してください。
- advice: 占いの結果に基づく、短く、ポジティブで、エンターテイメント性の高いアドバイスを生成してください。`;

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      stockName: { type: Type.STRING },
      compatibilityScore: { type: Type.INTEGER },
      advice: { type: Type.STRING },
    },
    required: ['stockName', 'compatibilityScore', 'advice'],
  };

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema,
      temperature: 0.9,
    },
  });

  return JSON.parse(response.text);
};

const StockCompatibility: React.FC = () => {
  const [stockIdentifier, setStockIdentifier] = useState<string>('');
  const [result, setResult] = useState<StockCompatibilityResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    // Load user profile from localStorage when component mounts
    const storedProfile = localStorage.getItem('userProfile');
    if (storedProfile) {
      setUserProfile(JSON.parse(storedProfile));
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stockIdentifier.trim()) {
      setError('銘柄コードまたは企業名を入力してください。');
      setResult(null);
      return;
    }

    if (!userProfile) {
      setError(
        'まずプロフィールページで生年月日を登録してください。',
      );
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const compatibilityResult = await generateStockCompatibilityWithAI(
        userProfile,
        stockIdentifier,
      );
      setResult(compatibilityResult);
    } catch (err) {
      setError('相性診断に失敗しました。もう一度お試しください。');
      console.error('Stock compatibility failed:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-4xl font-extrabold text-center text-indigo-700 mb-6">
        銘柄相性診断
      </h2>
      <p className="text-lg text-gray-700 text-center mb-6">
        あなたの生年月日と入力された銘柄の相性をAIが占います。
        エンターテイメントとしてお楽しみください。
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col items-center space-y-4">
        <input
          type="text"
          value={stockIdentifier}
          onChange={(e) => setStockIdentifier(e.target.value)}
          placeholder="銘柄コードまたは企業名 (例: 7203, トヨタ)"
          className="w-full md:w-2/3 lg:w-1/2 p-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200"
          aria-label="銘柄コードまたは企業名"
        />
        <button
          type="submit"
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-8 rounded-full shadow-md transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed text-lg"
          disabled={loading}
          aria-live="polite"
        >
          {loading ? (
            <span className="flex items-center">
              <span className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white mr-3"></span>
              AIが診断中...
            </span>
          ) : (
            '相性を占う'
          )}
        </button>
      </form>

      {error && (
        <div
          className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-md relative text-center w-full md:w-2/3 lg:w-1/2 mx-auto"
          role="alert"
        >
          {error}
        </div>
      )}

      {result && (
        <div className="bg-gradient-to-br from-purple-50 to-indigo-50 p-6 rounded-xl shadow-lg border border-indigo-200 text-center w-full md:w-2/3 lg:w-1/2 mx-auto animate-fade-in">
          <h3 className="text-3xl font-bold text-purple-700 mb-4 flex items-center justify-center">
            <span className="material-icons text-4xl mr-3 text-pink-500">💖</span>
            {result.stockName} との相性
          </h3>
          <div
            className="text-6xl font-extrabold text-indigo-600 mb-4 tracking-tight"
            aria-label={`${result.compatibilityScore}パーセント`}
          >
            {result.compatibilityScore}%
          </div>
          <p className="text-xl text-gray-800 leading-relaxed mb-4">
            {result.advice}
          </p>
          <p className="text-sm text-gray-500 italic">
            この結果はエンターテイメントとして提供されるものであり、投資判断の参考にするものではありません。
          </p>
        </div>
      )}
    </div>
  );
};

export default StockCompatibility;
