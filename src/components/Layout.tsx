import { Link, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { LayoutDashboard, Scissors, FileText, LogOut, PanelLeftClose, PanelLeft, Palette, Settings, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../lib/utils';

export function Layout() {
  const { logout } = useAuth();
  const { t, lang, toggleLanguage } = useLanguage();
  const { theme, setTheme } = useTheme();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);

  const navItems = [
    { name: t('nav.dashboard'), icon: LayoutDashboard, path: '/' },
    { name: t('nav.new_customer'), icon: UserPlus, path: '/orders/new' },
    { name: t('nav.settings'), icon: Settings, path: '/settings' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between bg-white border-b border-gray-200 p-4">
        <h1 className="text-xl font-bold tracking-tighter truncate max-w-[200px]">{t('app.title')}</h1>
        <div className="flex items-center gap-2">
          <button onClick={() => setThemeOpen(!themeOpen)} className="p-2 text-gray-600 bg-gray-100 rounded-md">
            <Palette size={20} />
          </button>
          <button onClick={toggleLanguage} className="p-2 text-sm font-bold bg-gray-100 rounded-md">
            {lang === 'en' ? 'اردو' : 'EN'}
          </button>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 bg-gray-50 rounded-md">
            {sidebarOpen ? <PanelLeftClose size={20} /> : <PanelLeft size={20} />}
          </button>
        </div>
      </div>

      {/* Sidebar */}
      <div className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 transform transition-transform duration-200 ease-in-out flex flex-col",
        sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0",
        "md:relative md:flex"
      )}>
        <div className="p-6 border-b border-gray-200 hidden md:flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tighter">{t('app.title')}</h1>
            <p className="text-sm text-gray-500 font-medium mt-1">{t('app.subtitle')}</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setThemeOpen(!themeOpen)} className="p-2 text-gray-600 bg-gray-100 rounded-md hover:bg-gray-200" title="Change Theme">
              <Palette size={16} />
            </button>
            <button onClick={toggleLanguage} className="p-2 text-xs font-bold text-gray-600 bg-gray-100 rounded-md hover:bg-gray-200" title="Change Language">
              {lang === 'en' ? 'اردو' : 'EN'}
            </button>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center px-4 py-3 rounded-md transition-colors font-medium border",
                  isActive 
                    ? "bg-primary text-white border-primary" 
                    : "text-gray-600 border-transparent hover:bg-gray-100"
                )}
              >
                <item.icon className={cn("w-5 h-5", lang === 'ur' ? "ml-3" : "mr-3")} />
                {item.name}
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-gray-200">
          <button 
            onClick={() => {
              setSidebarOpen(false);
              logout();
            }}
            className="flex items-center w-full px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-md transition-colors font-medium"
          >
            <LogOut className={cn("w-5 h-5", lang === 'ur' ? "ml-3" : "mr-3")} />
            {t('nav.signout')}
          </button>
        </div>
      </div>

      {/* Main Content Overlay for Mobile */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/20 z-40 md:hidden" 
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Theme popover menu */}
      {themeOpen && (
        <div className="absolute right-4 top-16 md:top-20 md:left-64 ml-4 z-50 w-48 bg-white border border-gray-200 shadow-xl rounded-lg p-2">
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 px-2 pt-1">{t('theme.options')}</div>
          {(['noir', 'navy', 'emerald', 'ruby'] as const).map((tValue) => (
            <button
              key={tValue}
              onClick={() => { setTheme(tValue); setThemeOpen(false); }}
              className={cn(
                "w-full text-left px-3 py-2 text-sm rounded-md transition-colors mb-1",
                theme === tValue ? "bg-primary text-white" : "hover:bg-gray-100 text-gray-700"
              )}
            >
              {t(`theme.${tValue}`)}
            </button>
          ))}
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-0 w-full overflow-y-auto">
        <div className="p-4 md:p-8 flex-1 max-w-7xl mx-auto w-full">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
