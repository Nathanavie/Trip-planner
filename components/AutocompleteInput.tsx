import React, { useState, useEffect, useRef, useCallback } from 'react';
import { LocationSuggestion } from '../types';

interface AutocompleteInputProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  onSelect: (suggestion: LocationSuggestion) => void;
  placeholder: string;
  icon: React.ReactNode;
  disabled?: boolean;
}

const AutocompleteInput: React.FC<AutocompleteInputProps> = ({ id, value, onChange, onSelect, placeholder, icon, disabled = false }) => {
  const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const debounceTimeout = useRef<number | null>(null);
  const componentRef = useRef<HTMLDivElement>(null);

  const fetchSuggestions = useCallback(async (query: string) => {
    if (query.length < 3) {
      setSuggestions([]);
      return;
    }
    setIsLoading(true);
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5`);
      if (!response.ok) throw new Error('Network response was not ok');
      const data: LocationSuggestion[] = await response.json();
      setSuggestions(data);
    } catch (error) {
      console.error("Failed to fetch location suggestions:", error);
      setSuggestions([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (debounceTimeout.current) {
      clearTimeout(debounceTimeout.current);
    }
    if (value && isFocused && !disabled) {
      debounceTimeout.current = window.setTimeout(() => {
        fetchSuggestions(value);
      }, 300);
    } else {
      setSuggestions([]);
    }
    return () => {
      if (debounceTimeout.current) {
        clearTimeout(debounceTimeout.current);
      }
    };
  }, [value, isFocused, fetchSuggestions, disabled]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (componentRef.current && !componentRef.current.contains(event.target as Node)) {
        setIsFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectSuggestion = (suggestion: LocationSuggestion) => {
    onSelect(suggestion);
    setSuggestions([]);
    setIsFocused(false);
  };

  return (
    <div className="relative" ref={componentRef}>
      <div className="mt-1 relative rounded-md shadow-sm">
        <div className="pointer-events-none absolute inset-y-0 left-0 pl-3 flex items-center">
          {icon}
        </div>
        <input
          type="text"
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          className="block w-full rounded-md border-gray-600 bg-gray-800 pl-10 pr-4 py-2 text-white focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm disabled:bg-gray-700 disabled:opacity-60 disabled:cursor-not-allowed"
          placeholder={placeholder}
          required
          autoComplete="off"
          disabled={disabled}
        />
      </div>
      {isFocused && !disabled && (value.length > 2) && (
        <div className="absolute z-10 mt-1 w-full bg-gray-700 border border-gray-600 rounded-md shadow-lg">
          {isLoading && <div className="px-4 py-2 text-sm text-gray-400">Searching...</div>}
          {!isLoading && suggestions.length === 0 && value.length > 2 && (
            <div className="px-4 py-2 text-sm text-gray-400">No results found.</div>
          )}
          <ul className="max-h-60 overflow-auto">
            {suggestions.map((suggestion) => (
              <li
                key={suggestion.place_id}
                onClick={() => handleSelectSuggestion(suggestion)}
                className="px-4 py-2 text-sm text-white cursor-pointer hover:bg-indigo-600"
              >
                {suggestion.display_name}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default AutocompleteInput;