'use client';

import { useState, useRef, useEffect } from 'react';
import { useTheme } from '../lib/ThemeProvider';
import { useLanguage } from '../lib/LanguageProvider';

// Icons as components for cleaner code
const SunIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
    />
  </svg>
);

const MoonIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
    />
  </svg>
);

const ComputerIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
    />
  </svg>
);

const SettingsIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
    />
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
    />
  </svg>
);

const CheckIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2.5}
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
  </svg>
);

export function SettingsDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { theme, setTheme, resolvedTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close on escape key
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);

  const themeOptions = [
    { value: 'light' as const, label: t('settings.light'), icon: SunIcon },
    { value: 'dark' as const, label: t('settings.dark'), icon: MoonIcon },
    { value: 'system' as const, label: t('settings.system'), icon: ComputerIcon },
  ];

  const languageOptions = [
    { value: 'en' as const, label: 'English', flag: '🇺🇸' },
    { value: 'vi' as const, label: 'Tiếng Việt', flag: '🇻🇳' },
  ];

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`
          group relative flex h-10 w-10 items-center justify-center rounded-xl
          border border-gray-200 bg-white/80 shadow-sm backdrop-blur-xl
          transition-all duration-300 hover:border-gray-300 hover:shadow-md
          dark:border-gray-700 dark:bg-gray-800/80 dark:hover:border-gray-600
          ${isOpen ? 'border-blue-300 shadow-md ring-2 ring-blue-100 dark:border-blue-500 dark:ring-blue-900' : ''}
        `}
        aria-label={t('settings.title')}
        aria-expanded={isOpen}
      >
        <SettingsIcon
          className={`
            h-5 w-5 text-gray-600 transition-all duration-500
            group-hover:text-gray-900 dark:text-gray-400 dark:group-hover:text-gray-200
            ${isOpen ? 'rotate-90 text-blue-600 dark:text-blue-400' : ''}
          `}
        />
      </button>

      {/* Dropdown Menu */}
      <div
        className={`
          absolute right-0 top-full z-50 mt-2 w-72 origin-top-right
          rounded-2xl border border-gray-200 bg-white p-2 shadow-xl
          transition-all duration-300 ease-out
          dark:border-gray-700 dark:bg-gray-800
          ${isOpen
            ? 'visible translate-y-0 scale-100 opacity-100'
            : 'invisible -translate-y-2 scale-95 opacity-0'
          }
        `}
      >
        {/* Theme Section */}
        <div className="p-2">
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">
            {t('settings.theme')}
          </label>
          <div className="flex gap-1 rounded-xl bg-gray-100 p-1 dark:bg-gray-700/50">
            {themeOptions.map((option) => {
              const Icon = option.icon;
              const isSelected = theme === option.value;
              return (
                <button
                  key={option.value}
                  onClick={() => setTheme(option.value)}
                  className={`
                    group relative flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2
                    text-sm font-medium transition-all duration-300
                    ${isSelected
                      ? 'bg-white text-gray-900 shadow-sm dark:bg-gray-600 dark:text-white'
                      : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200'
                    }
                  `}
                >
                  <Icon
                    className={`
                      h-4 w-4 transition-all duration-300
                      ${isSelected ? 'scale-110' : 'group-hover:scale-110'}
                    `}
                  />
                  <span className="hidden sm:inline">{option.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Divider */}
        <div className="mx-2 my-1 h-px bg-gray-200 dark:bg-gray-700" />

        {/* Language Section */}
        <div className="p-2">
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">
            {t('settings.language')}
          </label>
          <div className="space-y-1">
            {languageOptions.map((option) => {
              const isSelected = language === option.value;
              return (
                <button
                  key={option.value}
                  onClick={() => setLanguage(option.value)}
                  className={`
                    group flex w-full items-center gap-3 rounded-xl px-3 py-2.5
                    transition-all duration-300
                    ${isSelected
                      ? 'bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/30 dark:to-purple-900/30'
                      : 'hover:bg-gray-100 dark:hover:bg-gray-700/50'
                    }
                  `}
                >
                  {/* Flag with animation */}
                  <span
                    className={`
                      text-xl transition-all duration-300
                      ${isSelected ? 'scale-110' : 'group-hover:scale-110'}
                    `}
                  >
                    {option.flag}
                  </span>

                  {/* Label */}
                  <span
                    className={`
                      flex-1 text-left text-sm font-medium transition-colors
                      ${isSelected
                        ? 'text-blue-700 dark:text-blue-300'
                        : 'text-gray-700 dark:text-gray-300'
                      }
                    `}
                  >
                    {option.label}
                  </span>

                  {/* Check indicator */}
                  <div
                    className={`
                      flex h-5 w-5 items-center justify-center rounded-full
                      transition-all duration-300
                      ${isSelected
                        ? 'scale-100 bg-gradient-to-r from-blue-500 to-purple-500 opacity-100'
                        : 'scale-75 bg-gray-200 opacity-0 dark:bg-gray-600'
                      }
                    `}
                  >
                    <CheckIcon className="h-3 w-3 text-white" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Current status indicator */}
        <div className="mx-2 mt-1 rounded-lg bg-gray-50 p-2 dark:bg-gray-700/30">
          <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
            <span className="flex items-center gap-1.5">
              {resolvedTheme === 'dark' ? (
                <MoonIcon className="h-3.5 w-3.5" />
              ) : (
                <SunIcon className="h-3.5 w-3.5" />
              )}
              <span>
                {resolvedTheme === 'dark'
                  ? t('settings.dark')
                  : t('settings.light')}
              </span>
            </span>
            <span className="flex items-center gap-1.5">
              <span>{language === 'en' ? '🇺🇸' : '🇻🇳'}</span>
              <span>{language === 'en' ? 'EN' : 'VI'}</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// Compact toggle version for mobile or smaller spaces
export function ThemeToggleCompact() {
  const { resolvedTheme, setTheme } = useTheme();

  const toggleTheme = () => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  };

  return (
    <button
      onClick={toggleTheme}
      className={`
        relative h-8 w-14 rounded-full p-1 transition-all duration-500
        ${resolvedTheme === 'dark'
          ? 'bg-gradient-to-r from-indigo-600 to-purple-600'
          : 'bg-gradient-to-r from-amber-400 to-orange-400'
        }
      `}
      aria-label="Toggle theme"
    >
      {/* Track background decoration */}
      <div className="absolute inset-0 overflow-hidden rounded-full">
        {/* Stars for dark mode */}
        <div
          className={`
            absolute inset-0 transition-opacity duration-500
            ${resolvedTheme === 'dark' ? 'opacity-100' : 'opacity-0'}
          `}
        >
          <div className="absolute left-2 top-1.5 h-1 w-1 rounded-full bg-white/50" />
          <div className="absolute left-4 top-3 h-0.5 w-0.5 rounded-full bg-white/30" />
          <div className="absolute left-3 top-5 h-0.5 w-0.5 rounded-full bg-white/40" />
        </div>
        {/* Clouds for light mode */}
        <div
          className={`
            absolute inset-0 transition-opacity duration-500
            ${resolvedTheme === 'light' ? 'opacity-100' : 'opacity-0'}
          `}
        >
          <div className="absolute left-1.5 top-2 h-2 w-3 rounded-full bg-white/40" />
          <div className="absolute left-4 top-4 h-1.5 w-2 rounded-full bg-white/30" />
        </div>
      </div>

      {/* Toggle knob */}
      <div
        className={`
          relative flex h-6 w-6 items-center justify-center rounded-full bg-white
          shadow-lg transition-all duration-500
          ${resolvedTheme === 'dark' ? 'translate-x-6' : 'translate-x-0'}
        `}
      >
        {/* Sun icon */}
        <SunIcon
          className={`
            absolute h-4 w-4 text-amber-500 transition-all duration-300
            ${resolvedTheme === 'light'
              ? 'rotate-0 scale-100 opacity-100'
              : '-rotate-90 scale-0 opacity-0'
            }
          `}
        />
        {/* Moon icon */}
        <MoonIcon
          className={`
            absolute h-4 w-4 text-indigo-600 transition-all duration-300
            ${resolvedTheme === 'dark'
              ? 'rotate-0 scale-100 opacity-100'
              : 'rotate-90 scale-0 opacity-0'
            }
          `}
        />
      </div>
    </button>
  );
}

// Language toggle pill
export function LanguageToggle() {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="flex items-center gap-1 rounded-full bg-gray-100 p-1 dark:bg-gray-800">
      <button
        onClick={() => setLanguage('en')}
        className={`
          flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium
          transition-all duration-300
          ${language === 'en'
            ? 'bg-white text-gray-900 shadow-sm dark:bg-gray-700 dark:text-white'
            : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200'
          }
        `}
      >
        <span>🇺🇸</span>
        <span>EN</span>
      </button>
      <button
        onClick={() => setLanguage('vi')}
        className={`
          flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium
          transition-all duration-300
          ${language === 'vi'
            ? 'bg-white text-gray-900 shadow-sm dark:bg-gray-700 dark:text-white'
            : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200'
          }
        `}
      >
        <span>🇻🇳</span>
        <span>VI</span>
      </button>
    </div>
  );
}
