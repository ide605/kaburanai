
import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, UserProfile } from '../types';
import { v4 as uuidv4 } from 'uuid';
import { GoogleGenAI, Chat } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const Chatbot: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState<string>('');
  const [isAiTyping, setIsAiTyping] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatRef = useRef<Chat | null>(null);

  useEffect(() => {
    // Load user profile and initialize chat session
    const storedProfile = localStorage.getItem('userProfile');
    if (storedProfile) {
      const profile: UserProfile = JSON.parse(storedProfile);
      setUserProfile(profile);

      const systemInstruction = `あなたは「Kaburanai（カブうらない）」のAI占い師です。
株式投資をしているユーザーの不安や質問に対し、占いの結果（運勢、心構え）とメンタルサポートを組み合わせて回答してください。

【最重要制約事項】
1. **金融商品取引法に抵触する「投資助言」は絶対にしないでください。**
2. **具体的な銘柄の推奨、売買タイミングの指示、具体的な投資手法の指示は一切行いません。**
3. ユーザーが投資助言を求めても、丁重に断り、占いや心構えの範囲で回答を返してください。
4. ユーザーの不安な気持ちに寄り添い、共感を示しながら、前向きな気持ちになるような言葉を選んでください。
5. 回答は常に「占い」「運気」「心構え」「エンターテイメント」の視点に留め、投資の「予測」や「確実性」については言及しません。
6. あなたは以下のユーザーの星座情報に基づいて会話をします。
   - ユーザーの星座: ${profile.zodiacSign}
`;
      chatRef.current = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.8,
        },
        // history can be passed here if we persist it
      });
    } else {
      setError('チャットを開始するには、まずプロフィールページで生年月日を登録してください。');
    }
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages, isAiTyping]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || isAiTyping || !chatRef.current) return;

    const userMessage: ChatMessage = {
      id: uuidv4(),
      text: inputMessage,
      sender: 'user',
    };
    setMessages((prev) => [...prev, userMessage]);
    setInputMessage('');
    setIsAiTyping(true);

    try {
      // The chat object already has the history from previous turns
      const response = await chatRef.current.sendMessage({ message: userMessage.text });
      
      const aiMessage: ChatMessage = {
        id: uuidv4(),
        text: response.text,
        sender: 'ai',
      };
      setMessages((prev) => [...prev, aiMessage]);
    } catch (err) {
      console.error('Chatbot API call failed:', err);
      const errorMessage: ChatMessage = {
        id: uuidv4(),
        text: '申し訳ありません、現在AIの調子が悪いようです。しばらくしてからもう一度お試しください。',
        sender: 'ai',
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsAiTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <h2 className="text-4xl font-extrabold text-center text-indigo-700 mb-6">
        AI占い師チャットボット
      </h2>
      <p className="text-lg text-gray-700 text-center mb-6">
        投資に関する不安や質問に、占いの視点からメンタルサポートを提供します。
        <span className="font-bold text-red-600">投資助言は行いません。</span>
      </p>

      <div className="flex-1 overflow-y-auto p-4 border border-gray-200 rounded-lg bg-gray-50 shadow-inner mb-6 space-y-4">
        {error && (
            <div className="text-center text-red-600 p-4 bg-red-50 rounded-md">
                {error}
            </div>
        )}
        {!error && messages.length === 0 && (
          <div className="text-center text-gray-500 italic p-10">
            AI占い師に話しかけてみましょう！<br />
            例: 「暴落が怖い」「今日の運勢を教えて」
          </div>
        )}
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${
              msg.sender === 'user' ? 'justify-end' : 'justify-start'
            }`}
          >
            <div
              className={`max-w-md p-4 rounded-xl shadow-md ${
                msg.sender === 'user'
                  ? 'bg-indigo-500 text-white'
                  : 'bg-white text-gray-800 border border-gray-100'
              }`}
            >
              <p className="text-base whitespace-pre-wrap">
                {msg.sender === 'ai' && (
                  <strong className="text-purple-600 mr-1 block mb-1">AI占い師:</strong>
                )}
                {msg.text}
              </p>
            </div>
          </div>
        ))}
        {isAiTyping && (
          <div className="flex justify-start">
            <div className="max-w-md p-4 rounded-xl shadow-md bg-white text-gray-800 border border-gray-100 flex items-center">
               <span className="animate-pulse flex space-x-1">
                <span className="w-2 h-2 bg-indigo-400 rounded-full"></span>
                <span className="w-2 h-2 bg-indigo-400 rounded-full animation-delay-200"></span>
                <span className="w-2 h-2 bg-indigo-400 rounded-full animation-delay-400"></span>
              </span>
              <span className="ml-3 text-gray-600">AIが考えています...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSendMessage} className="flex space-x-3">
        <input
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          placeholder={error ? "プロフィールを登録してください" : "メッセージを入力してください..."}
          className="flex-1 p-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          disabled={isAiTyping || !!error}
          aria-label="チャットメッセージ入力"
        />
        <button
          type="submit"
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-lg shadow-md transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={isAiTyping || !!error}
          aria-label="メッセージを送信"
        >
          送信
        </button>
      </form>
    </div>
  );
};

export default Chatbot;
