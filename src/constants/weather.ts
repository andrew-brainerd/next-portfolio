import type { HomeWeatherLocation } from '@/types/weather';

export const DEFAULT_WEATHER_LOCATION: HomeWeatherLocation = { lat: 42.2808, lon: -83.743, label: 'Ann Arbor, MI' };

export const HOME_WEATHER_STORAGE_KEY = 'home:weather';

export const HOME_WEATHER_REFRESH_MS = 15 * 60 * 1000;
