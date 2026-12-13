import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { COUNTRY_DIAL_CODES, DEFAULT_COUNTRY } from '../data/countryDialCodes';
import { MobileBottomSheet, useIsMobile } from './MobileBottomSheet';

const CountryFlag = ({ iso, name, eager = false }) => {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [iso]);

  if (imgError) {
    return (
      <span className="w-6 h-[17px] rounded-[4px] bg-[#EAEFE1] dark:bg-white/10 text-[9px] font-extrabold text-primary dark:text-accent uppercase inline-flex items-center justify-center shrink-0">
        {iso}
      </span>
    );
  }

  return (
    <img
      src={`/media/flags/countries/${iso}.svg`}
      alt={name}
      width={24}
      height={18}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setImgError(true)}
      className="w-6 h-[17px] rounded-[4px] object-cover shrink-0 shadow-[0_0_0_1px_rgba(0,0,0,0.09)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.12)]"
    />
  );
};

const formatLocalDigits = (digits, iso) => {
  if (!digits) return '';
  if (iso === 'uz') {
    const d = digits.slice(0, 9);
    const p1 = d.slice(0, 2);
    const p2 = d.slice(2, 5);
    const p3 = d.slice(5, 7);
    const p4 = d.slice(7, 9);
    return [p1, p2, p3, p4].filter(Boolean).join(' ');
  }
  if (iso === 'ru' || iso === 'kz' || iso === 'us' || iso === 'ca') {
    const d = digits.slice(0, 10);
    const p1 = d.slice(0, 3);
    const p2 = d.slice(3, 6);
    const p3 = d.slice(6, 8);
    const p4 = d.slice(8, 10);
    return [p1, p2, p3, p4].filter(Boolean).join(' ');
  }
  const d = digits.slice(0, 12);
  return d.replace(/(\d{3})(?=\d)/g, '$1 ').trim();
};

// Sort dial codes by descending length so longer codes (+998, +1242) match before shorter ones (+1, +7)
const SORTED_BY_DIAL_LENGTH = [...COUNTRY_DIAL_CODES].sort(
  (a, b) => b.dial.length - a.dial.length
);

export const PhoneCountryInput = ({
  id = 'contact-phone',
  value = '',
  onChange,
  searchPlaceholder = 'Davlat yoki kodni qidiring...',
  pickerTitle = 'Davlat kodini tanlang',
  emptyText = 'Davlat topilmadi',
}) => {
  const isMobile = useIsMobile();
  const [country, setCountry] = useState(DEFAULT_COUNTRY);
  const [localDigits, setLocalDigits] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');

  const wrapperRef = useRef(null);
  const searchInputRef = useRef(null);
  const numberInputRef = useRef(null);

  // Sync external reset (e.g. after successful form submit)
  useEffect(() => {
    if (!value) {
      setLocalDigits('');
    }
  }, [value]);

  // Close desktop dropdown on outside click or Escape
  useEffect(() => {
    if (!isOpen || isMobile) return;

    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, isMobile]);

  // Focus search box when dropdown opens on desktop
  useEffect(() => {
    if (isOpen && !isMobile) {
      const idTimer = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 30);
      return () => clearTimeout(idTimer);
    }
    if (!isOpen) {
      setQuery('');
    }
  }, [isOpen, isMobile]);

  const filteredCountries = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COUNTRY_DIAL_CODES;
    const numericQ = q.replace(/^\+/, '');
    return COUNTRY_DIAL_CODES.filter((c) => {
      const dialDigits = c.dial.replace(/^\+/, '');
      return (
        c.name.toLowerCase().includes(q) ||
        (c.native && c.native.toLowerCase().includes(q)) ||
        c.iso.toLowerCase() === q ||
        c.dial.includes(q) ||
        (numericQ && dialDigits.startsWith(numericQ))
      );
    });
  }, [query]);

  const emitValue = (nextCountry, nextDigits) => {
    if (!nextDigits) {
      onChange?.('');
    } else {
      onChange?.(`${nextCountry.dial}${nextDigits}`);
    }
  };

  const handleSelectCountry = (nextCountry) => {
    setCountry(nextCountry);
    setIsOpen(false);
    setQuery('');
    const maxLen = nextCountry.iso === 'uz' ? 9 : 12;
    const trimmed = localDigits.slice(0, maxLen);
    setLocalDigits(trimmed);
    emitValue(nextCountry, trimmed);
    setTimeout(() => {
      numberInputRef.current?.focus();
    }, 30);
  };

  const handleNumberChange = (e) => {
    const raw = e.target.value;

    // Detect pasted full international phone number starting with +
    if (raw.trim().startsWith('+')) {
      const compact = '+' + raw.replace(/\D/g, '');
      const matched = SORTED_BY_DIAL_LENGTH.find((c) => compact.startsWith(c.dial));
      if (matched) {
        const rest = compact.slice(matched.dial.length);
        const maxLen = matched.iso === 'uz' ? 9 : 12;
        const cleanRest = rest.slice(0, maxLen);
        setCountry(matched);
        setLocalDigits(cleanRest);
        emitValue(matched, cleanRest);
        return;
      }
    }

    const maxLen = country.iso === 'uz' ? 9 : 12;
    const digitsOnly = raw.replace(/\D/g, '').slice(0, maxLen);
    setLocalDigits(digitsOnly);
    emitValue(country, digitsOnly);
  };

  const formattedDisplay = formatLocalDigits(localDigits, country.iso);
  const placeholderText = country.mask || '90 123 45 67';

  const renderCountryList = () => (
    <div className="flex flex-col">
      {/* Search Box */}
      <div className="p-2.5 border-b border-border/70">
        <div className="relative">
          <Search
            className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full pl-9 pr-8 py-2 rounded-xl bg-[#F5F7F1] dark:bg-[#161C10] text-xs sm:text-sm text-content placeholder:text-muted/70 outline-none focus:ring-2 focus:ring-primary/25 dark:focus:ring-accent/25 transition-all"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-content cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Country Options */}
      <ul
        role="listbox"
        className="max-h-60 sm:max-h-64 overflow-y-auto py-1.5 divide-y divide-border/30"
      >
        {filteredCountries.length === 0 ? (
          <li className="px-4 py-6 text-center text-xs text-muted">{emptyText}</li>
        ) : (
          filteredCountries.map((c) => {
            const isSelected = c.iso === country.iso && c.dial === country.dial;
            return (
              <li key={`${c.iso}-${c.dial}`} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => handleSelectCountry(c)}
                  className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-primary/10 dark:bg-accent/15 text-primary dark:text-accent'
                      : 'hover:bg-[#F5F7F1] dark:hover:bg-white/[0.06] text-content'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CountryFlag iso={c.iso} name={c.name} />
                    <span className="text-xs sm:text-sm font-medium truncate">
                      {c.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-timer tabular-nums text-muted font-semibold">
                      {c.dial}
                    </span>
                    {isSelected && (
                      <Check className="w-3.5 h-3.5 text-primary dark:text-accent shrink-0" aria-hidden="true" />
                    )}
                  </div>
                </button>
              </li>
            );
          })
        )}
      </ul>
    </div>
  );

  return (
    <div ref={wrapperRef} className="relative">
      <div className="flex items-stretch rounded-2xl bg-white dark:bg-[#161C10] border border-[#DDE2D4] dark:border-[#2E3A20] hover:border-[#C2CBAF] dark:hover:border-[#3E4F2C] focus-within:border-primary dark:focus-within:border-accent focus-within:ring-4 focus-within:ring-primary/10 dark:focus-within:ring-accent/15 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-all">
        {/* Country Code Picker Trigger */}
        <button
          type="button"
          onClick={() => setIsOpen((v) => !v)}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-label={`${country.name} ${country.dial}`}
          className="flex items-center gap-1.5 pl-3.5 pr-2.5 py-3 border-r border-[#E4E8DC] dark:border-[#2E3A20] rounded-l-2xl hover:bg-[#F5F7F1] dark:hover:bg-white/[0.05] transition-colors cursor-pointer shrink-0 outline-none"
        >
          <CountryFlag iso={country.iso} name={country.name} eager />
          <span className="text-sm font-bold font-timer tabular-nums text-content">
            {country.dial}
          </span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-muted transition-transform duration-200 ${
              isOpen ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>

        {/* Local Phone Number Input */}
        <input
          ref={numberInputRef}
          id={id}
          type="tel"
          inputMode="tel"
          required
          autoComplete="tel-national"
          value={formattedDisplay}
          onChange={handleNumberChange}
          placeholder={placeholderText}
          className="w-full px-3.5 py-3 bg-transparent text-sm text-content font-timer tabular-nums placeholder:text-muted/55 outline-none rounded-r-2xl"
        />
      </div>

      {/* Desktop Dropdown */}
      <AnimatePresence>
        {isOpen && !isMobile && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="absolute left-0 right-0 top-full mt-2 z-50 rounded-2xl bg-card border border-border/90 shadow-[0_16px_42px_-10px_rgba(0,0,0,0.2)] dark:shadow-[0_16px_42px_-10px_rgba(0,0,0,0.65)] overflow-hidden"
          >
            {renderCountryList()}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Bottom Sheet */}
      {isMobile && (
        <MobileBottomSheet
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          title={pickerTitle}
        >
          <div className="pb-2">{renderCountryList()}</div>
        </MobileBottomSheet>
      )}
    </div>
  );
};
