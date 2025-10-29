import React, { useState, useEffect } from 'react';
import { UserProfile as UserProfileType, ZodiacSign } from '../types';
import { ZODIAC_SIGNS } from '../constants';

// Utility to determine zodiac sign from birthdate (simplified)
const getZodiacSignFromDate = (dateString: string): ZodiacSign => {
  const date = new Date(dateString);
  const month = date.getMonth() + 1; // 1-12
  const day = date.getDate();

  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return ZodiacSign.Aries;
  if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return ZodiacSign.Taurus;
  if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) return ZodiacSign.Gemini;
  if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) return ZodiacSign.Cancer;
  if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return ZodiacSign.Leo;
  if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return ZodiacSign.Virgo;
  if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) return ZodiacSign.Libra;
  if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) return ZodiacSign.Scorpio;
  if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) return ZodiacSign.Sagittarius;
  if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return ZodiacSign.Capricorn;
  if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return ZodiacSign.Aquarius;
  if ((month === 2 && day >= 19) || (month === 3 && day <= 20)) return ZodiacSign.Pisces;
  return ZodiacSign.Aries; // Default or error case
};

// Mock API calls for user profile
const mockFetchUserProfile = async (userId: string): Promise<UserProfileType | null> => {
  await new Promise((resolve) => setTimeout(resolve, 500));
  // Simulate fetching existing profile
  const storedProfile = localStorage.getItem('userProfile');
  return storedProfile ? JSON.parse(storedProfile) : null;
};

const mockSaveUserProfile = async (
  userId: string,
  profile: UserProfileType,
): Promise<UserProfileType> => {
  await new Promise((resolve) => setTimeout(resolve, 700));
  localStorage.setItem('userProfile', JSON.stringify(profile));
  return profile;
};

const UserProfile: React.FC = () => {
  const [birthdate, setBirthdate] = useState<string>('');
  const [zodiacSign, setZodiacSign] = useState<ZodiacSign | ''>('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );

  useEffect(() => {
    const loadProfile = async () => {
      setLoading(true);
      const userId = 'mock-user-id-123'; // Placeholder
      const profile = await mockFetchUserProfile(userId);
      if (profile) {
        setBirthdate(profile.birthdate);
        setZodiacSign(profile.zodiacSign);
      }
      setLoading(false);
    };
    loadProfile();
  }, []);

  const handleBirthdateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newBirthdate = e.target.value;
    setBirthdate(newBirthdate);
    if (newBirthdate) {
      setZodiacSign(getZodiacSignFromDate(newBirthdate));
    } else {
      setZodiacSign('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!birthdate || !zodiacSign) {
      setMessage({ type: 'error', text: '生年月日を入力してください。' });
      return;
    }

    setLoading(true);
    setMessage(null);
    try {
      const userId = 'mock-user-id-123'; // Placeholder
      const savedProfile = await mockSaveUserProfile(userId, {
        birthdate,
        zodiacSign: zodiacSign as ZodiacSign,
      });
      setMessage({ type: 'success', text: 'プロフィールが保存されました！' });
      // You might want to update global user context here
    } catch (err) {
      setMessage({ type: 'error', text: 'プロフィールの保存に失敗しました。' });
      console.error('Failed to save profile:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <h2 className="text-4xl font-extrabold text-center text-indigo-700 mb-6">
        ユーザープロフィール
      </h2>
      <p className="text-lg text-gray-700 text-center mb-6">
        占いの基礎となる生年月日と星座を登録してください。
      </p>

      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-xl shadow-lg border border-gray-200 w-full md:w-2/3 lg:w-1/2 mx-auto space-y-6"
      >
        <div>
          <label htmlFor="birthdate" className="block text-xl font-medium text-gray-800 mb-2">
            生年月日
          </label>
          <input
            type="date"
            id="birthdate"
            value={birthdate}
            onChange={handleBirthdateChange}
            className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-200 text-lg"
            required
            aria-required="true"
          />
        </div>

        <div>
          <label htmlFor="zodiacSign" className="block text-xl font-medium text-gray-800 mb-2">
            星座
          </label>
          <select
            id="zodiacSign"
            value={zodiacSign}
            onChange={(e) => setZodiacSign(e.target.value as ZodiacSign)}
            className="w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-200 text-lg"
            disabled // Zodiac sign is derived from birthdate
            aria-readonly="true"
          >
            <option value="" disabled>
              生年月日を選択してください
            </option>
            {ZODIAC_SIGNS.map((sign) => (
              <option key={sign.value} value={sign.value}>
                {sign.label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-8 rounded-full shadow-md transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed text-xl"
          disabled={loading || !birthdate}
          aria-live="polite"
        >
          {loading ? (
            <span className="flex items-center justify-center">
              <span className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-white mr-3"></span>
              保存中...
            </span>
          ) : (
            'プロフィールを保存'
          )}
        </button>

        {message && (
          <div
            className={`px-4 py-3 rounded-md text-center text-lg ${
              message.type === 'success'
                ? 'bg-green-100 border border-green-400 text-green-700'
                : 'bg-red-100 border border-red-400 text-red-700'
            }`}
            role="status"
          >
            {message.text}
          </div>
        )}
      </form>
    </div>
  );
};

export default UserProfile;