import { type WeatherData } from '../types/weather';

export interface GeocodingResult {
  id: number;
  name: string;
  country?: string;
  latitude: number;
  longitude: number;
}

export async function searchCity(cityName: string): Promise<GeocodingResult> {
  const baseUrl = ['https://', 'geocoding-api.', 'open-meteo.com', '/v1/search'].join('');
  const url = `${baseUrl}?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error('Ошибка сети при поиске города');
  }

  const data = await response.json();

  if (!data.results || data.results.length === 0) {
    throw new Error(`Город "${cityName}" не найден`);
  }

  return data.results[0];
}

export async function fetchWeather(latitude: number, longitude: number): Promise<WeatherData> {
  const baseUrl = ['https://', 'api.', 'open-meteo.com', '/v1/forecast'].join('');
  const url = `${baseUrl}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error('Не удалось загрузить данные о погоде');
  }

  const data = await response.json();

  return {
    tempC: data.current.temperature_2m,
    code: data.current.weather_code,
    fetchedAt: Date.now(),
  };
}
