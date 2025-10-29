import React, { useState, useEffect } from 'react';
import { GoogleGenAI, Type } from '@google/genai';
import { LuckyDay } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// AI call to generate lucky days for a given month
const generateLuckyDaysForMonth = async (year: number, month: number): Promise<LuckyDay[]> => {
  const model = 'gemini-2.5-flash';
  const prompt = `あなたは日本の暦と、投資などの金運に関する吉日に詳しい専門家です。
指定された年月 (${year}年${month}月) の投資に関連する吉日のリストを生成してください。
含めるべき吉日は、「一粒万倍日」「天赦日」「寅の日」「巳の日」などです。また、「満月」もあれば含めてください。
各吉日には、その日付、名称、そして投資家向けの簡単な説明を付けてください。

以下のJSONスキーマに従って、日本語で応答を生成してください。日付は 'YYYY-MM-DD' 形式でお願いします。`;

  const responseSchema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        date: { type: Type.STRING },
        name: { type: Type.STRING },
        description: { type: Type.STRING },
      },
      required: ['date', 'name', 'description'],
    },
  };

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema,
      temperature: 0.5,
    },
  });

  const luckyDays: LuckyDay[] = JSON.parse(response.text);
  // Sort the days by date just in case the AI doesn't
  return luckyDays.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
};

const LuckyDaysCalendar: React.FC = () => {
  const [luckyDays, setLuckyDays] = useState<LuckyDay[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentMonthDisplay, setCurrentMonthDisplay] = useState('');

  useEffect(() => {
    const loadLuckyDays = async () => {
      setLoading(true);
      setError(null);
      try {
        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth() + 1; // 1-12 for prompt
        setCurrentMonthDisplay(now.toLocaleString('ja-JP', { year: 'numeric', month: 'long' }));
        
        const data = await generateLuckyDaysForMonth(year, month);
        setLuckyDays(data);
      } catch (err) {
        setError('吉日カレンダーの読み込みに失敗しました。もう一度お試しください。');
        console.error("Failed to load lucky days:", err);
      } finally {
        setLoading(false);
      }
    };
    loadLuckyDays();
  }, []);

  const getDayColor = (name: string) => {
    if (name.includes('天赦日')) return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    if (name.includes('一粒万倍日')) return 'bg-green-100 text-green-800 border-green-300';
    if (name.includes('寅の日')) return 'bg-orange-100 text-orange-800 border-orange-300';
    if (name.includes('巳の日')) return 'bg-purple-100 text-purple-800 border-purple-300';
    if (name.includes('満月')) return 'bg-blue-100 text-blue-800 border-blue-300';
    return 'bg-gray-100 text-gray-800 border-gray-300';
  };

  const getDayIcon = (name: string) => {
    if (name.includes('天赦日')) return '✨';
    if (name.includes('一粒万倍日')) return '🌾';
    if (name.includes('寅の日')) return '🐅';
    if (name.includes('巳の日')) return '🐍';
    if (name.includes('満月')) return '🌕';
    return '🗓️';
  };
  
  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-full">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-indigo-500"></div>
        <p className="mt-4 text-gray-600">AIが今月の吉日を調べています...</p>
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

  return (
    <div className="space-y-8">
      <h2 className="text-4xl font-extrabold text-center text-indigo-700 mb-6">
        投資吉日カレンダー
      </h2>
      <p className="text-lg text-gray-700 text-center mb-6">
        投資行動（新規購入、利益確定など）の参考となる吉日をAIがご紹介します。
      </p>

      <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
        <h3 className="text-2xl font-bold text-indigo-800 mb-5 border-b pb-3 border-indigo-100">
          {currentMonthDisplay}
        </h3>
        {luckyDays.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {luckyDays.map((day) => (
              <div
                key={day.date}
                className={`p-5 rounded-lg shadow-md transition-all duration-300 hover:shadow-xl ${getDayColor(
                  day.name,
                )}`}
              >
                <p className="text-2xl font-bold mb-2 flex items-center">
                  <span className="text-3xl mr-2">{getDayIcon(day.name)}</span>
                  {day.name}
                </p>
                <p className="text-lg text-gray-700 mb-3">{day.date}</p>
                <p className="text-gray-600 text-base">{day.description}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500 py-8">
            今月の特別な吉日は見つかりませんでした。
          </p>
        )}
      </div>

      <p className="mt-8 text-sm text-gray-500 italic text-center">
        これらの吉日は古来の暦に基づいたものであり、投資の成果を保証するものではありません。ご自身の判断でご活用ください。
      </p>
    </div>
  );
};

export default LuckyDaysCalendar;