// Единицы измерения: метрическая (°C) или имперская (°F)
export type Units = 'metric' | 'imperial';

// Статус загрузки погоды для конкретного города
export type Status = 'idle' | 'loading' | 'success' | 'error';

// Данные о самой погоде (температура, код погоды, время обновления)
export interface WeatherData {
  tempC: number;
  code: number;
  fetchedAt: number;
}

// Описание одного сохраненного города в нашем списке
export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: WeatherData; // знак ? означает, что погода может быть еще не загружена
  status: Status;
  error?: string; // текст ошибки, если не удалось загрузить погоду
}
