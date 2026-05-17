import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { Settings as SettingsIcon, LogOut, Palette, Globe, Shield } from 'lucide-react';
import { cn } from '../lib/utils';

export function Settings() {
  const { logout, user } = useAuth();
  const { t, lang, toggleLanguage } = useLanguage();
  const { theme, setTheme } = useTheme();

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-gray-900">{t('nav.settings')}</h2>
        <p className="text-sm text-gray-500">Manage your application preferences and account.</p>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-gray-200 flex items-center space-x-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-full">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Account details</h3>
            <p className="text-sm text-gray-500 font-medium">Logged in as: {user?.email}</p>
          </div>
        </div>

        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3 mb-4">
            <Palette className="w-5 h-5 text-gray-400" />
            <h3 className="text-sm font-semibold text-gray-900">{t('theme.options')}</h3>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {(['noir', 'navy', 'emerald', 'ruby'] as const).map((tValue) => (
              <button
                key={tValue}
                onClick={() => setTheme(tValue)}
                className={cn(
                  "px-4 py-3 text-sm font-medium rounded-md transition border",
                  theme === tValue 
                    ? "bg-primary text-white border-primary" 
                    : "bg-white text-gray-700 hover:bg-gray-50 border-gray-200"
                )}
              >
                {t(`theme.${tValue}`)}
              </button>
            ))}
          </div>
        </div>

        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3 mb-4">
            <Globe className="w-5 h-5 text-gray-400" />
            <h3 className="text-sm font-semibold text-gray-900">Language preference</h3>
          </div>
          <div className="flex gap-4">
            <button
              onClick={toggleLanguage}
              className="px-6 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 font-medium rounded-md transition"
            >
              Switch to {lang === 'en' ? 'Urdu (اردو)' : 'English'}
            </button>
          </div>
        </div>

        <div className="p-6 bg-gray-50">
          <button
            onClick={logout}
            className="flex items-center space-x-2 text-red-600 hover:text-red-700 font-medium px-4 py-2 hover:bg-red-50 rounded-md transition"
          >
            <LogOut className="w-5 h-5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );
}
