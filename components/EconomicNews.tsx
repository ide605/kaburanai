import React, { useEffect, useState } from 'react';
import { GoogleGenAI, Type } from '@google/genai';
import { EconomicNewsItem } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const generateEconomicNews = async (): Promise<EconomicNewsItem[]> => {
  const model = 'gemini-2.5-flash';
  const today = new Date().toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const prompt = `あなたは中立的な金融ニュースのアナリストです。
今日の主要な経済ニュースを5つ、投資家向けに客観的な事実のみを要約してリストアップしてください。
特定の銘柄の推奨や投資助言は絶対に含めないでください。

以下のJSONスキーマに従って、日本語で応答を生成してください。
- title: ニュースの簡潔な見出し。
- summary: ニュースの要点を2〜3文でまとめた客観的な要約。`;

  const responseSchema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        summary: { type: Type.STRING },
      },
      required: ['title', 'summary'],
    },
  };

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema,
      temperature: 0.3, // Factual, so low temperature
    },
  });

  return JSON.parse(response.text);
};

const EconomicNews: React.FC = () => {
  const [news, setNews] = useState<EconomicNewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchNews = async () => {
      setLoading(true);
      setError(null);
      try {
        const newsData = await generateEconomicNews();
        setNews(newsData);
      } catch (err) {
        setError('経済ニュースの読み込みに失敗しました。');
        console.error('Failed to fetch economic news:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-full">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-indigo-500"></div>
        <p className="ml-4 text-gray-600">AIが最新ニュースを収集中...</p>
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
        今日の経済ニュース (AI要約)
      </h2>
      <p className="text-lg text-gray-700 text-center mb-6">
        AIが生成した、今日の主要な経済ニュースの要約です。客観的な情報収集にお役立てください。
      </p>

      <div className="space-y-6">
        {news.length > 0 ? (
          news.map((item, index) => (
            <div
              key={index}
              className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 transition-all duration-300 hover:shadow-xl hover:border-indigo-300"
            >
              <h3 className="text-2xl font-bold text-indigo-800 mb-3 flex items-center">
                <span className="material-icons text-3xl mr-3 text-indigo-500">
                  article
                </span>
                {item.title}
              </h3>
              <p className="text-gray-700 text-lg leading-relaxed">
                {item.summary}
              </p>
            </div>
          ))
        ) : (
          <div className="text-center text-gray-500 py-8 bg-gray-50 rounded-lg">
            <p>本日分のニュースは現在準備中です。</p>
          </div>
        )}
      </div>

       <p className="mt-8 text-sm text-gray-500 italic text-center">
        このニュース要約はAIによって自動生成されたものであり、内容の完全性や正確性を保証するものではありません。
      </p>
    </div>
  );
};

export default EconomicNews;
