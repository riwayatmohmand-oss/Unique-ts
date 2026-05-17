import React, { createContext, useContext, useState, useEffect } from 'react';

type Theme = 'noir' | 'navy' | 'emerald' | 'ruby';

interface ThemeContextType {
  theme: Theme;
  setTheme: (t: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType>({} as ThemeContextType);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<Theme>(() => {
    return (localStorage.getItem('app_theme') as Theme) || 'noir';
  });

  const setTheme = (t: Theme) => {
    setThemeState(t);
  };

  useEffect(() => {
    localStorage.setItem('app_theme', theme);
    if (theme === 'noir') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', theme);
    }
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
