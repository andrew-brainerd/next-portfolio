'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';

import { WeatherEffects } from '@/components/home/WeatherEffects';
import { WeatherIcon } from '@/components/icons/WeatherIcon';
import { DEFAULT_WEATHER_LOCATION, HOME_WEATHER_REFRESH_MS, HOME_WEATHER_STORAGE_KEY } from '@/constants/weather';
import { useLocalJson } from '@/hooks/useLocalJson';
import type { HomeWeatherPrefs } from '@/types/weather';
import {
  conditionKind,
  fetchCurrentWeather,
  precipitationFor,
  precipitationIntensity,
  reverseGeocode,
  sentenceCase,
  wmoToLabel,
  type CurrentWeather,
  type Precipitation
} from '@/utils/weather';

const GEO_FALLBACK_LABEL = 'LOCAL WEATHER';

type PreviewKind = Exclude<Precipitation, null>;

const PREVIEW_OPTIONS: { value: PreviewKind | null; label: string }[] = [
  { value: null, label: 'Live' },
  { value: 'rain', label: 'Rain' },
  { value: 'snow', label: 'Snow' }
];

interface HomeWeatherProps {
  isLoggedIn: boolean;
  className?: string;
}

// Current conditions in the home page corner, with optional rain/snow over the page. Ann Arbor until the visitor
// shares a location, which the first click on the icon asks for.
export const HomeWeather = ({ isLoggedIn, className = '' }: HomeWeatherProps) => {
  const [prefs, setPrefs] = useLocalJson<HomeWeatherPrefs>(HOME_WEATHER_STORAGE_KEY);
  const [weather, setWeather] = useState<CurrentWeather | null>(null);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locationNotice, setLocationNotice] = useState<string | null>(null);
  // Signed-in only, not persisted: shows an effect regardless of the live weather or the effects switch
  const [preview, setPreview] = useState<PreviewKind | null>(null);
  const askedRef = useRef(false);
  const ref = useRef<HTMLDivElement>(null);
  const panelId = useId();

  const location = prefs?.location ?? DEFAULT_WEATHER_LOCATION;
  const effects = prefs?.effects ?? true;
  const { lat, lon } = location;

  useEffect(() => {
    let active = true;
    const load = () =>
      fetchCurrentWeather(lat, lon)
        .then(next => {
          if (!active) return;
          setWeather(next);
          setFailed(false);
        })
        .catch(() => active && setFailed(true));
    load();
    const id = setInterval(load, HOME_WEATHER_REFRESH_MS);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, [lat, lon]);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const requestLocation = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setLocationNotice('This browser can’t share a location.');
      return;
    }
    setLocating(true);
    setLocationNotice(null);
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        // Two decimals (~1 km) is plenty for weather
        const nextLat = Math.round(coords.latitude * 100) / 100;
        const nextLon = Math.round(coords.longitude * 100) / 100;
        const city = await reverseGeocode(nextLat, nextLon);
        setPrefs({
          effects,
          location: { lat: nextLat, lon: nextLon, label: city === GEO_FALLBACK_LABEL ? 'Your location' : city }
        });
        setLocating(false);
      },
      error => {
        setLocating(false);
        setLocationNotice(
          error.code === error.PERMISSION_DENIED
            ? `Location is blocked, so this shows ${DEFAULT_WEATHER_LOCATION.label}.`
            : `Couldn’t find your location, so this shows ${DEFAULT_WEATHER_LOCATION.label}.`
        );
      },
      { timeout: 10_000, maximumAge: 30 * 60 * 1000 }
    );
  }, [effects, setPrefs]);

  const toggleOpen = () => {
    const next = !open;
    setOpen(next);
    if (next && !prefs?.location && !askedRef.current) {
      askedRef.current = true;
      requestLocation();
    }
  };

  const kind = weather ? conditionKind(weather.code) : 'cloudy';
  const livePrecipitation = weather && effects ? precipitationFor(weather.code) : null;
  const condition = weather ? sentenceCase(wmoToLabel(weather.code)) : null;
  const temp = weather ? `${Math.round(weather.temp)}°` : null;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={toggleOpen}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={condition ? `Weather: ${condition}, ${temp} in ${location.label}` : 'Weather'}
        title="Weather"
        className={`flex cursor-pointer items-center gap-1.5 transition-colors ${open ? 'text-link' : ''} ${className}`}
      >
        <WeatherIcon kind={kind} isDay={weather?.isDay ?? true} className="h-6 w-6" aria-hidden="true" />
        {temp && <span className="text-sm font-medium tabular-nums">{temp}</span>}
      </button>

      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-label="Weather"
          className="absolute right-0 top-full z-30 mt-3 w-72 rounded-xl border border-line bg-surface p-4 text-left shadow-xl"
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-subtle">{location.label}</p>
          {weather ? (
            <div className="mt-2 flex items-center gap-3">
              <WeatherIcon kind={kind} isDay={weather.isDay} className="h-9 w-9 text-fg" aria-hidden="true" />
              <div>
                <p className="text-2xl font-semibold tabular-nums text-fg">{temp}F</p>
                <p className="text-sm text-muted">{condition}</p>
              </div>
            </div>
          ) : (
            <p className="mt-2 text-sm text-muted">{failed ? 'Weather is unavailable right now.' : 'Loading…'}</p>
          )}

          <div className="mt-4 flex items-center justify-between gap-3">
            <span id={`${panelId}-effects`} className="text-sm text-fg">
              Rain and snow effects
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={effects}
              aria-labelledby={`${panelId}-effects`}
              onClick={() => setPrefs({ ...prefs, effects: !effects })}
              className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
                effects ? 'bg-accent' : 'bg-surface-raised border border-line'
              }`}
            >
              <span
                className={`absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full transition-all ${
                  effects ? 'left-6 bg-on-accent' : 'left-1 bg-muted'
                }`}
              />
            </button>
          </div>

          <div className="mt-4 border-t border-line pt-3">
            {prefs?.location ? (
              <button
                type="button"
                onClick={() => setPrefs({ effects })}
                className="cursor-pointer text-sm text-link hover:underline"
              >
                Use {DEFAULT_WEATHER_LOCATION.label} instead
              </button>
            ) : (
              <button
                type="button"
                onClick={requestLocation}
                disabled={locating}
                className="cursor-pointer text-sm text-link hover:underline disabled:cursor-wait disabled:opacity-60"
              >
                {locating ? 'Finding you…' : 'Use my location'}
              </button>
            )}
            {locationNotice && <p className="mt-2 text-xs text-muted">{locationNotice}</p>}
          </div>

          {isLoggedIn && (
            <div className="mt-4 border-t border-line pt-3">
              <p id={`${panelId}-preview`} className="mb-2 text-xs font-semibold uppercase tracking-wide text-subtle">
                Preview
              </p>
              <div role="radiogroup" aria-labelledby={`${panelId}-preview`} className="flex gap-1 rounded-lg bg-surface-raised p-1">
                {PREVIEW_OPTIONS.map(option => {
                  const selected = preview === option.value;
                  return (
                    <button
                      key={option.label}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setPreview(option.value)}
                      className={`flex-1 cursor-pointer rounded-md px-2 py-1 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
                        selected ? 'bg-surface text-fg shadow-sm' : 'text-muted hover:text-fg'
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {preview ? (
        <WeatherEffects kind={preview} intensity={2} />
      ) : (
        livePrecipitation &&
        weather && <WeatherEffects kind={livePrecipitation} intensity={precipitationIntensity(weather.code)} />
      )}
    </div>
  );
};
