
import React, { useState } from 'react';
import { TarotCard } from '../types';
import { GoogleGenAI, Type } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

interface GeneratedTarotCard extends Omit<TarotCard, 'imageUrl'> {
  imageQuery: string;
}

const generateTarotReadingWithAI = async (): Promise<GeneratedTarotCard> => {
  const model = 'gemini-2.5-flash';
  const prompt = `あなたは投資家向けの神秘的なタロット占い師です。
今日の株式市場のムードとエネルギーを象徴するタロットカードを1枚「引き」、その解釈を生成してください。
伝統的なタロットカード（大アルカナ）から1枚選び、その名前と、投資家向けのユニークな解釈を提供してください。

以下のJSONスキーマに従って、日本語で応答を生成してください。
- name: 引いたカードの名前（例：「太陽 (The Sun)」）。
- interpretation: 投資家が今日の市場で心に留めておくべき解釈。
- mood: カードが示す市場のムード（例：「強気」「不確実」「転換期」など）。
- mindset: 投資家が持つべき心構え。
- imageQuery: カードを象徴する画像を検索するための、簡潔で芸術的な英語のキーワード（例: "sun rising over bullish stock chart"）。`;

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      name: { type: Type.STRING },
      interpretation: { type: Type.STRING },
      mood: { type: Type.STRING },
      mindset: { type: Type.STRING },
      imageQuery: { type: Type.STRING },
    },
    required: ['name', 'interpretation', 'mood', 'mindset', 'imageQuery'],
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

const MarketTarot: React.FC = () => {
  const [drawnCard, setDrawnCard] = useState<TarotCard | null>(null);
  const [drawing, setDrawing] = useState(false);

  const drawCard = async () => {
    setDrawing(true);
    setDrawnCard(null);
    try {
      const generatedCard = await generateTarotReadingWithAI();
      const cardWithImage: TarotCard = {
        ...generatedCard,
        imageUrl: `https://source.unsplash.com/400x600/?${encodeURIComponent(
          generatedCard.imageQuery,
        )}`,
      };
      setDrawnCard(cardWithImage);
    } catch (error) {
      console.error('Failed to draw tarot card with AI:', error);
      // Fallback or error message could be shown here
    } finally {
      setDrawing(false);
    }
  };

  return (
    <div className="space-y-6 text-center">
      <h2 className="text-4xl font-extrabold text-indigo-700 mb-6">
        相場タロット
      </h2>
      <p className="text-lg text-gray-700 mb-6">
        「占う」ボタンを押すと、AIが今日の相場のムードや投資家としての心構えを占うタロットカードを1枚引きます。
      </p>

      <button
        onClick={drawCard}
        className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-8 rounded-full shadow-md transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed text-lg"
        disabled={drawing}
        aria-label="タロットカードを引く"
      >
        {drawing ? (
          <span className="flex items-center">
            <span className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white mr-3"></span>
            カードを引いています...
          </span>
        ) : (
          '今日の相場を占う'
        )}
      </button>

      {drawing && !drawnCard && (
        <div className="mt-8">
          <p className="text-indigo-500 text-xl font-semibold">
            AIがカードを選んでいます...
          </p>
          <div className="relative w-40 h-60 mx-auto bg-gray-300 rounded-lg shadow-xl overflow-hidden flex items-center justify-center mt-4 animate-pulse">
            <span className="text-gray-500 text-2xl">?</span>
          </div>
        </div>
      )}

      {drawnCard && !drawing && (
        <div className="mt-8 bg-gradient-to-br from-indigo-50 to-purple-50 p-6 rounded-xl shadow-lg border border-indigo-200 animate-fade-in">
          <h3 className="text-3xl font-bold text-purple-700 mb-4 flex items-center justify-center">
            <span className="material-icons text-4xl mr-3 text-yellow-500">🔮</span>
            今日のカード: {drawnCard.name}
          </h3>
          <div className="flex flex-col md:flex-row items-center md:items-start md:space-x-6">
            <img
              src={drawnCard.imageUrl}
              alt={drawnCard.name}
              className="w-40 h-60 object-cover rounded-lg shadow-md flex-shrink-0 mb-4 md:mb-0 bg-gray-200"
            />
            <div className="text-left space-y-3">
              <p className="text-gray-800 text-lg leading-relaxed">
                <strong className="text-indigo-600">解釈:</strong>{' '}
                {drawnCard.interpretation}
              </p>
              <p className="text-gray-800 text-lg leading-relaxed">
                <strong className="text-indigo-600">相場のムード:</strong>{' '}
                {drawnCard.mood}
              </p>
              <p className="text-gray-800 text-lg leading-relaxed">
                <strong className="text-indigo-600">投資家としての心構え:</strong>{' '}
                {drawnCard.mindset}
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

export default MarketTarot;
