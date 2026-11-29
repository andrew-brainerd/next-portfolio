export interface HomeWeatherLocation {
  lat: number;
  lon: number;
  label: string;
}

export interface HomeWeatherPrefs {
  effects: boolean;
  location?: HomeWeatherLocation;
}
