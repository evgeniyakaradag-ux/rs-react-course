import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { App } from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import * as weatherApi from './api/weatherApi';

describe('Weather Dashboard', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it('отображает заголовок, форму поиска и пустой список при старте', () => {
    render(<App />);
    expect(screen.getByText('Weather Dashboard')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Введите город/i)).toBeInTheDocument();
    expect(screen.getByText(/Список пуст/i)).toBeInTheDocument();
  });

  it('находит город и отображает карточку с погодой', async () => {
    vi.spyOn(weatherApi, 'searchCity').mockResolvedValueOnce({
      id: 323777,
      name: 'Antalya',
      country: 'Türkiye',
      latitude: 36.89,
      longitude: 30.71,
    });

    vi.spyOn(weatherApi, 'fetchWeather').mockResolvedValueOnce({
      tempC: 22,
      code: 0,
      fetchedAt: Date.now(),
    });

    render(<App />);

    const input = screen.getByPlaceholderText(/Введите город/i);
    const button = screen.getByRole('button', { name: /Добавить город/i });

    fireEvent.change(input, { target: { value: 'Antalya' } });
    fireEvent.click(button);

    await waitFor(() => {
      expect(screen.getByText('Antalya, Türkiye')).toBeInTheDocument();
      expect(screen.getByText('22 °C')).toBeInTheDocument();
    });
  });

  it('перехватывает ошибку рендера через ErrorBoundary', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <ErrorBoundary>
        <App />
      </ErrorBoundary>,
    );

    const crashButton = screen.getByRole('button', { name: /Проверить ErrorBoundary/i });
    fireEvent.click(crashButton);

    expect(screen.getByText(/Что-то пошло не так/i)).toBeInTheDocument();
    consoleSpy.mockRestore();
  });
});
