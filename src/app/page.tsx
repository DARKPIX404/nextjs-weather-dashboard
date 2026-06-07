'use client';

import { useState } from 'react';

interface WeatherData {
  temperature: number;
  windspeed: number;
  weathercode: number;
  city: string;
}

const WMO_CODES: Record<number, string> = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Depositing rime fog',
  51: 'Light drizzle',
  53: 'Moderate drizzle',
  55: 'Dense drizzle',
  61: 'Slight rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  71: 'Slight snow',
  73: 'Moderate snow',
  75: 'Heavy snow',
  95: 'Thunderstorm',
};

function getWeatherLabel(code: number) {
  return WMO_CODES[code] ?? 'Unknown';
}

async function fetchWeather(city: string): Promise<WeatherData | null> {
  try {
    const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`);
    const geo = await geoRes.json();
    if (!geo.results || geo.results.length === 0) return null;
    const { latitude, longitude, name } = geo.results[0];
    const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`);
    const weather = await weatherRes.json();
    const current = weather.current_weather;
    return {
      temperature: current.temperature,
      windspeed: current.windspeed,
      weathercode: current.weathercode,
      city: name,
    };
  } catch {
    return null;
  }
}

export default function Home() {
  const [query, setQuery] = useState('');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const search = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setError('');
    const data = await fetchWeather(query.trim());
    setLoading(false);
    if (!data) {
      setError('City not found');
      setWeather(null);
      return;
    }
    setWeather(data);
  };

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', padding: '40px 20px' }}>
      <h1 style={{ textAlign: 'center', marginBottom: 24 }}>🌤️ Weather Dashboard</h1>

      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && search()}
          placeholder="Enter city name..."
          style={{
            flex: 1,
            padding: '12px 16px',
            borderRadius: 10,
            border: '1px solid #334155',
            background: '#1e293b',
            color: '#fff',
            fontSize: '1rem',
          }}
        />
        <button
          onClick={search}
          disabled={loading}
          style={{
            padding: '12px 20px',
            borderRadius: 10,
            border: 'none',
            background: '#3b82f6',
            color: '#fff',
            fontSize: '1rem',
            cursor: 'pointer',
          }}
        >
          {loading ? '...' : 'Search'}
        </button>
      </div>

      {error && (
        <div style={{ color: '#ef4444', textAlign: 'center', marginBottom: 16 }}>{error}</div>
      )}

      {weather && (
        <div
          style={{
            background: '#1e293b',
            borderRadius: 16,
            padding: 24,
            textAlign: 'center',
          }}
        >
          <h2 style={{ margin: '0 0 12px' }}>{weather.city}</h2>
          <div style={{ fontSize: '3rem', marginBottom: 8 }}>{weather.temperature}°C</div>
          <div style={{ color: '#94a3b8', marginBottom: 12 }}>{getWeatherLabel(weather.weathercode)}</div>
          <div style={{ color: '#64748b', fontSize: '0.9rem' }}>Wind: {weather.windspeed} km/h</div>
        </div>
      )}
    </main>
  );
}
