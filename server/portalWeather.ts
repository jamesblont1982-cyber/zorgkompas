export const PORTAL_WEATHER_LOCATIONS = {
  babberich: {
    label: "Babberich",
    latitude: 51.9077,
    longitude: 6.0694,
  },
  arnhem: {
    label: "Arnhem",
    latitude: 51.9851,
    longitude: 5.8987,
  },
} as const;

export const PORTAL_WEATHER_LOCATION_KEYS = ["babberich", "arnhem"] as const;

export type PortalWeatherLocation = keyof typeof PORTAL_WEATHER_LOCATIONS;

export type PortalWeather = {
  location: PortalWeatherLocation;
  locationLabel: string;
  temperatureC: number;
  apparentTemperatureC: number;
  weatherCode: number;
  condition: string;
  precipitationProbability: number;
  windSpeedKmh: number;
  observedAt: string;
  fetchedAt: string;
};

type OpenMeteoResponse = {
  current?: {
    time?: string;
    temperature_2m?: number;
    apparent_temperature?: number;
    weather_code?: number;
    wind_speed_10m?: number;
  };
  hourly?: {
    time?: string[];
    precipitation_probability?: number[];
  };
};

const weatherCache = new Map<PortalWeatherLocation, { expiresAt: number; value: PortalWeather }>();
const WEATHER_CACHE_TTL_MS = 5 * 60 * 1000;
const WEATHER_TIMEOUT_MS = 8_000;

export function getPortalWeatherCondition(code: number) {
  if (code === 0) return "Onbewolkt";
  if ([1, 2, 3].includes(code)) return "Bewolkt";
  if ([45, 48].includes(code)) return "Mistig";
  if ([51, 53, 55, 56, 57].includes(code)) return "Motregen";
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "Regen";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "Sneeuw";
  if ([95, 96, 99].includes(code)) return "Onweer";
  return "Wisselend weer";
}

function asFiniteNumber(value: unknown, field: string) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error(`Weerprovider leverde geen geldige waarde voor ${field}`);
  }
  return value;
}

function getCurrentPrecipitationProbability(data: OpenMeteoResponse, observedAt: string) {
  const times = data.hourly?.time ?? [];
  const probabilities = data.hourly?.precipitation_probability ?? [];
  const index = times.indexOf(observedAt);
  const value = probabilities[index >= 0 ? index : 0];
  return Math.round(asFiniteNumber(value ?? 0, "precipitation_probability"));
}

export async function getPortalWeather(location: PortalWeatherLocation): Promise<PortalWeather> {
  const cached = weatherCache.get(location);
  if (cached && cached.expiresAt > Date.now()) return cached.value;

  const selected = PORTAL_WEATHER_LOCATIONS[location];
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", String(selected.latitude));
  url.searchParams.set("longitude", String(selected.longitude));
  url.searchParams.set("current", "temperature_2m,apparent_temperature,weather_code,wind_speed_10m");
  url.searchParams.set("hourly", "precipitation_probability");
  url.searchParams.set("forecast_days", "1");
  url.searchParams.set("temperature_unit", "celsius");
  url.searchParams.set("wind_speed_unit", "kmh");
  url.searchParams.set("timezone", "Europe/Amsterdam");

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), WEATHER_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`Weerprovider antwoordde met status ${response.status}`);
    const data = await response.json() as OpenMeteoResponse;
    const current = data.current;
    const observedAt = current?.time;
    if (!observedAt) throw new Error("Weerprovider leverde geen observatietijd");

    const value: PortalWeather = {
      location,
      locationLabel: selected.label,
      temperatureC: Math.round(asFiniteNumber(current?.temperature_2m, "temperature_2m")),
      apparentTemperatureC: Math.round(asFiniteNumber(current?.apparent_temperature, "apparent_temperature")),
      weatherCode: Math.round(asFiniteNumber(current?.weather_code, "weather_code")),
      condition: getPortalWeatherCondition(asFiniteNumber(current?.weather_code, "weather_code")),
      precipitationProbability: getCurrentPrecipitationProbability(data, observedAt),
      windSpeedKmh: Math.round(asFiniteNumber(current?.wind_speed_10m, "wind_speed_10m")),
      observedAt,
      fetchedAt: new Date().toISOString(),
    };
    weatherCache.set(location, { expiresAt: Date.now() + WEATHER_CACHE_TTL_MS, value });
    return value;
  } finally {
    clearTimeout(timeout);
  }
}
