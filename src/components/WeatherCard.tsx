import { type SavedLocation } from '../types/weather';

interface WeatherCardProps {
  location: SavedLocation;
  onRefresh: (id: string) => void;
  onRemove: (id: string) => void;
}

// Переводим числовой код погоды Open-Meteo в понятный текст
function getWeatherDescription(code: number): string {
  if (code === 0) return 'Ясно ☀️';
  if (code <= 3) return 'Переменная облачность ⛅';
  if (code <= 48) return 'Туман 🌫️';
  if (code <= 67) return 'Дождь 🌧️';
  if (code <= 77) return 'Снег ❄️';
  if (code <= 82) return 'Ливень 🌦️';
  return 'Гроза ⛈️';
}

export function WeatherCard({ location, onRefresh, onRemove }: WeatherCardProps) {
  // Пересчитываем температуру в Фаренгейты, если пользователь выбрал °F
  const formatTemp = (tempC: number) => {
    if (location.units === 'imperial') {
      const tempF = Math.round((tempC * 9) / 5 + 32);
      return `${tempF} °F`;
    }
    return `${Math.round(tempC)} °C`;
  };

  return (
    <article
      style={{ border: '1px solid #ccc', padding: '16px', margin: '12px 0', borderRadius: '8px' }}
    >
      <h3>{location.name}</h3>

      {location.status === 'loading' && <p>Загружаем погоду...</p>}

      {location.status === 'error' && (
        <p style={{ color: 'red' }}>Ошибка: {location.error || 'Не удалось загрузить'}</p>
      )}

      {location.status === 'success' && location.weather && (
        <div>
          <p style={{ fontSize: '24px', fontWeight: 'bold' }}>
            {formatTemp(location.weather.tempC)}
          </p>
          <p>{getWeatherDescription(location.weather.code)}</p>
        </div>
      )}

      <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
        <button
          type="button"
          onClick={() => onRefresh(location.id)}
          disabled={location.status === 'loading'}
        >
          Обновить
        </button>
        <button type="button" onClick={() => onRemove(location.id)}>
          Удалить
        </button>
      </div>
    </article>
  );
}
