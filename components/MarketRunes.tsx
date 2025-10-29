
import React, { useState } from 'react';
import { Rune } from '../types';
import { GoogleGenAI, Type } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// A type for the AI response before adding the image URL
interface GeneratedRune extends Omit<Rune, 'imageUrl'> {
  imageQuery: string;
}

const generateRuneReadingWithAI = async (): Promise<GeneratedRune> => {
  const model = 'gemini-2.5-flash';
  const prompt = `あなたは投資家向けの神秘的なルーンマスターです。
今日の株式市場のエネルギーを象徴するルーン文字を1つ選び、その解釈を生成してください。
古代のルーン文字（エルダー・フサルク）から1つ選び、その名前と、投資家向けのユニークな解釈を提供してください。

以下のJSONスキーマに従って、日本語で応答を生成してください。
- name: ルーンの名前（例：「フェオ (Fehu)」）。
- interpretation: 投資家が今日の市場で心に留めておくべき解釈。
- keyword: ルーンが示すキーワード（例：「富」「警告」「成長」など）。
- imageQuery: ルーン文字を象徴する画像を検索するための、簡潔で芸術的な英語のキーワード（例: "ancient nordic rune stone glowing with power"）。`;

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      name: { type: Type.STRING },
      interpretation: { type: Type.STRING },
      keyword: { type: Type.STRING },
      imageQuery: { type: Type.STRING },
    },
    required: ['name', 'interpretation', 'keyword', 'imageQuery'],
  };

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema,
      temperature: 1.0,
    },
  });

  return JSON.parse(response.text);
};

const MarketRunes: React.FC = () => {
  const [drawnRune, setDrawnRune] = useState<Rune | null>(null);
  const [drawing, setDrawing] = useState(false);

  const drawRune = async () => {
    setDrawing(true);
    setDrawnRune(null);
    try {
      const generatedRune = await generateRuneReadingWithAI();
      const runeWithImage: Rune = {
        ...generatedRune,
        imageUrl: `https://source.unsplash.com/400x400/?${encodeURIComponent(
          generatedRune.imageQuery,
        )}`,
      };
      setDrawnRune(runeWithImage);
    } catch (error) {
      console.error('Failed to draw rune with AI:', error);
      // Fallback or error message could be shown here
    } finally {
      setDrawing(false);
    }
  };

  return (
    <div className="space-y-6 text-center">
      <h2 className="text-4xl font-extrabold text-indigo-700 mb-6">
        相場ルーン
      </h2>
      <p className="text-lg text-gray-700 mb-6">
        「占う」ボタンを押すと、AIが今日の相場のエネルギーを読み解くルーン文字を1つ選びます。
      </p>

      <button
        onClick={drawRune}
        className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-8 rounded-full shadow-md transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed text-lg"
        disabled={drawing}
        aria-label="ルーンを引く"
      >
        {drawing ? (
          <span className="flex items-center">
            <span className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white mr-3"></span>
            ルーンを選んでいます...
          </span>
        ) : (
          '今日の相場を占う'
        )}
      </button>

      {drawing && !drawnRune && (
        <div className="mt-8">
          <p className="text-green-500 text-xl font-semibold">
            AIがルーンを選んでいます...
          </p>
          <div className="relative w-40 h-40 mx-auto bg-gray-300 rounded-full shadow-xl flex items-center justify-center mt-4 animate-pulse">
            <span className="text-gray-500 text-4xl font-mono">?</span>
          </div>
        </div>
      )}

      {drawnRune && !drawing && (
        <div className="mt-8 bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-xl shadow-lg border border-green-200 animate-fade-in">
          <h3 className="text-3xl font-bold text-green-700 mb-4 flex items-center justify-center">
            <span className="material-icons text-4xl mr-3 text-yellow-600">grain</span>
            今日のルーン: {drawnRune.name}
          </h3>
          <div className="flex flex-col md:flex-row items-center md:items-start md:space-x-6">
            <img
              src={drawnRune.imageUrl}
              alt={drawnRune.name}
              className="w-40 h-40 object-cover rounded-full shadow-md flex-shrink-0 mb-4 md:mb-0 bg-gray-200"
            />
            <div className="text-left space-y-3">
              <p className="text-gray-800 text-lg leading-relaxed">
                <strong className="text-green-600">キーワード:</strong>{' '}
                {drawnRune.keyword}
              </p>
              <p className="text-gray-800 text-lg leading-relaxed">
                <strong className="text-green-600">投資家への解釈:</strong>{' '}
                {drawnRune.interpretation}
              </p>
            </div>
          </div>
          <p className="mt-6 text-sm text-gray-500 italic">
            この結果はエンターテイメント目的のものです。実際の投資判断はご自身の責任で行ってください。
          </p>
        </div>
      )}
    </div>
  );
};

export default MarketRunes;
