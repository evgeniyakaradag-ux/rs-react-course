import { useState } from 'react';
import { type Units } from '../types/weather';

interface SearchBarProps {
  onSearch: (cityName: string, units: Units) => void;
  isLoading: boolean;
}

export function SearchBar({ onSearch, isLoading }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [units, setUnits] = useState<Units>('metric');

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    const trimmedQuery = query.trim();
    if (!trimmedQuery) return;

    onSearch(trimmedQuery, units);
    setQuery('');
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Введите город (например, Antalya)..."
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        disabled={isLoading}
      />

      <select
        value={units}
        onChange={(event) => setUnits(event.target.value as Units)}
        disabled={isLoading}
      >
        <option value="metric">°C</option>
        <option value="imperial">°F</option>
      </select>

      <button type="submit" disabled={isLoading}>
        {isLoading ? 'Поиск...' : 'Добавить город'}
      </button>
    </form>
  );
}
