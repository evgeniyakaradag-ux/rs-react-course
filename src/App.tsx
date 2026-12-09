import { useState } from 'react';
import { SearchBar } from './components/SearchBar';
import { WeatherCard } from './components/WeatherCard';
import { searchCity, fetchWeather } from './api/weatherApi';
import { type SavedLocation, type Units } from './types/weather';
import { useLocalStorage } from './hooks/useLocalStorage';

function BuggyTrigger({ shouldCrash }: { shouldCrash: boolean }) {
  if (shouldCrash) {
    throw new Error('Тестовая ошибка для проверки ErrorBoundary!');
  }
  return null;
}

export function App() {
  // Список всех добавленных городов
  const [locations, setLocations] = useLocalStorage<SavedLocation[]>('weather_locations', []);
  // Идет ли сейчас поиск нового города
  const [isSearching, setIsSearching] = useState(false);
  // Сообщение об ошибке поиска (например, если город не найден)
  const [searchError, setSearchError] = useState<string | null>(null);
  const [crash, setCrash] = useState(false);

  // 1. Добавление нового города
  const handleSearch = async (cityName: string, units: Units) => {
    setIsSearching(true);
    setSearchError(null);

    try {
      // Шаг А: узнаем координаты города
      const city = await searchCity(cityName);
      const id = String(city.id);

      // Проверяем, не добавлен ли этот город уже в список
      if (locations.some((item) => item.id === id)) {
        setSearchError(`Город "${city.name}" уже есть в списке`);
        setIsSearching(false);
        return;
      }

      // Создаем карточку города со статусом 'loading'
      const newLocation: SavedLocation = {
        id,
        name: city.country ? `${city.name}, ${city.country}` : city.name,
        latitude: city.latitude,
        longitude: city.longitude,
        units,
        status: 'loading',
      };

      // Добавляем новую карточку в начало списка на экран
      setLocations((prev) => [newLocation, ...prev]);
      setIsSearching(false);

      // Шаг Б: запрашиваем погоду по координатам
      const weather = await fetchWeather(city.latitude, city.longitude);

      // Обновляем карточку: записываем погоду и меняем статус на 'success'
      setLocations((prev) =>
        prev.map((item) => (item.id === id ? { ...item, weather, status: 'success' } : item)),
      );
    } catch (error) {
      setIsSearching(false);
      setSearchError(error instanceof Error ? error.message : 'Ошибка поиска');
    }
  };

  // 2. Обновление погоды в существующей карточке
  const handleRefresh = async (id: string) => {
    const target = locations.find((item) => item.id === id);
    if (!target) return;

    // Ставим карточке статус 'loading'
    setLocations((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: 'loading', error: undefined } : item,
      ),
    );

    try {
      const weather = await fetchWeather(target.latitude, target.longitude);
      setLocations((prev) =>
        prev.map((item) => (item.id === id ? { ...item, weather, status: 'success' } : item)),
      );
    } catch (error) {
      setLocations((prev) =>
        prev.map((item) =>
          item.id === id
            ? { ...item, status: 'error', error: error instanceof Error ? error.message : 'Ошибка' }
            : item,
        ),
      );
    }
  };

  // 3. Удаление карточки из списка
  const handleRemove = (id: string) => {
    setLocations((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <main
      style={{ maxWidth: '600px', margin: '0 auto', padding: '20px', fontFamily: 'sans-serif' }}
    >
      <h1>Weather Dashboard</h1>

      <SearchBar onSearch={handleSearch} isLoading={isSearching} />

      {searchError && <p style={{ color: 'red' }}>{searchError}</p>}

      {locations.length === 0 ? (
        <p style={{ color: '#666', marginTop: '20px' }}>
          Список пуст. Введите название города выше, чтобы узнать погоду.
        </p>
      ) : (
        <div>
          {locations.map((location) => (
            <WeatherCard
              key={location.id}
              location={location}
              onRefresh={handleRefresh}
              onRemove={handleRemove}
            />
          ))}
        </div>
      )}
      <BuggyTrigger shouldCrash={crash} />
      <footer style={{ marginTop: '40px', borderTop: '1px solid #eee', paddingTop: '12px' }}>
        <button type="button" onClick={() => setCrash(true)}>
          Проверить ErrorBoundary (вызвать сбой)
        </button>
      </footer>
    </main>
  );
}
