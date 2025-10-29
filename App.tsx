import React, { useState } from 'react';
import Dashboard from './components/Dashboard';
import StockCompatibility from './components/StockCompatibility';
import MarketTarot from './components/MarketTarot';
import MarketRunes from './components/MarketRunes';
import LuckyDaysCalendar from './components/LuckyDaysCalendar';
import Chatbot from './components/Chatbot';
import UserProfile from './components/UserProfile';

type View =
  | 'dashboard'
  | 'stock-compatibility'
  | 'tarot'
  | 'runes'
  | 'lucky-days'
  | 'chatbot'
  | 'profile';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('dashboard');

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard />;
      case 'stock-compatibility':
        return <StockCompatibility />;
      case 'tarot':
        return <MarketTarot />;
      case 'runes':
        return <MarketRunes />;
      case 'lucky-days':
        return <LuckyDaysCalendar />;
      case 'chatbot':
        return <Chatbot />;
      case 'profile':
        return <UserProfile />;
      default:
        return <Dashboard />;
    }
  };

  const menuItems = [
    { id: 'dashboard', label: '今日の占いダッシュボード' },
    { id: 'stock-compatibility', label: '銘柄相性診断' },
    { id: 'tarot', label: '相場タロット' },
    { id: 'runes', label: '相場ルーン' },
    { id: 'lucky-days', label: '投資吉日カレンダー' },
    { id: 'chatbot', label: 'AI占い師チャット' },
    { id: 'profile', label: 'プロフィール' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gray-100">
      {/* Header */}
      <header className="bg-gradient-to-r from-indigo-600 to-purple-700 text-white p-4 shadow-md z-10">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-3xl font-bold tracking-tight">カブうらない</h1>
          <nav className="hidden md:block">
            <ul className="flex space-x-6">
              {menuItems.map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => setCurrentView(item.id as View)}
                    className={`text-lg font-medium hover:text-indigo-200 transition-colors ${
                      currentView === item.id ? 'border-b-2 border-white' : ''
                    }`}
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex flex-1 container mx-auto p-4 md:py-8 md:px-6">
        {/* Sidebar for smaller screens */}
        <aside className="w-full md:w-64 bg-white md:bg-transparent rounded-lg shadow-lg md:shadow-none p-4 md:p-0 mb-4 md:mr-6 md:block">
          <nav className="md:sticky md:top-4">
            <h2 className="text-xl font-semibold mb-3 hidden md:block">メニュー</h2>
            <ul className="flex md:flex-col flex-wrap gap-2 md:gap-1">
              {menuItems.map((item) => (
                <li key={item.id} className="w-full">
                  <button
                    onClick={() => setCurrentView(item.id as View)}
                    className={`w-full text-left px-4 py-2 rounded-md transition-colors duration-200 ${
                      currentView === item.id
                        ? 'bg-indigo-500 text-white shadow-md'
                        : 'text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        <section className="flex-1 bg-white rounded-lg shadow-xl p-6 relative">
          {renderView()}
          {/* CRITICAL CONSTRAINT: Disclaimer */}
          <div className="mt-8 pt-4 border-t border-gray-200 text-sm text-gray-500 text-center italic">
            本サービスはエンターテイメントを目的としており、投資助言を行うものではありません。実際の投資判断はご自身の責任において行ってください。
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white p-4 text-center mt-auto">
        <p>&copy; 2024 カブうらない. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default App;