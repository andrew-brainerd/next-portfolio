import { describe, expect, it } from 'vitest';

import type { BoardWeather } from '@/types/board';
import {
  conditionKind,
  formatWeatherLines,
  precipitationFor,
  precipitationIntensity,
  sentenceCase,
  wmoToLabel
} from './weather';

describe('weather', () => {
  it('maps known WMO codes and falls back for unknown', () => {
    expect(wmoToLabel(0)).toBe('CLEAR');
    expect(wmoToLabel(2)).toBe('PARTLY CLOUDY');
    expect(wmoToLabel(95)).toBe('THUNDERSTORM');
    expect(wmoToLabel(1234)).toBe('UNKNOWN');
  });

  it('formats weather lines with rounded values', () => {
    const weather: BoardWeather = {
      label: 'DETROIT',
      temp: 57.6,
      unit: 'F',
      condition: 'PARTLY CLOUDY',
      high: 62.1,
      low: 50.9,
      windSpeed: 8.4,
      windUnit: 'MPH'
    };
    expect(formatWeatherLines(weather)).toEqual([
      'DETROIT',
      '',
      '58° PARTLY CLOUDY',
      'HI 62  LO 51',
      'WIND 8 MPH'
    ]);
  });

  it('maps WMO codes to a precipitation effect', () => {
    expect(precipitationFor(0)).toBeNull();
    expect(precipitationFor(3)).toBeNull();
    expect(precipitationFor(45)).toBeNull();
    expect(precipitationFor(51)).toBe('rain');
    expect(precipitationFor(66)).toBe('rain');
    expect(precipitationFor(81)).toBe('rain');
    expect(precipitationFor(95)).toBe('rain');
    expect(precipitationFor(71)).toBe('snow');
    expect(precipitationFor(77)).toBe('snow');
    expect(precipitationFor(86)).toBe('snow');
  });

  it('grades precipitation intensity', () => {
    expect(precipitationIntensity(61)).toBe(1);
    expect(precipitationIntensity(63)).toBe(2);
    expect(precipitationIntensity(75)).toBe(3);
  });

  it('picks a condition icon kind', () => {
    expect(conditionKind(0)).toBe('clear');
    expect(conditionKind(2)).toBe('cloudy');
    expect(conditionKind(48)).toBe('fog');
    expect(conditionKind(63)).toBe('rain');
    expect(conditionKind(73)).toBe('snow');
    expect(conditionKind(99)).toBe('storm');
  });

  it('sentence-cases board labels', () => {
    expect(sentenceCase('PARTLY CLOUDY')).toBe('Partly cloudy');
  });
});
