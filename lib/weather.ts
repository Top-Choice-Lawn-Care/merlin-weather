export interface DailyWeather {
  date: string
  tempMax: number   // celsius
  tempMin: number   // celsius
  precipSum: number // mm
  precipProbMax: number // %
  windspeedMax: number  // km/h
  weathercode: number
}

export interface HourlyWeather {
  time: string[]
  temperature: number[]     // celsius
  humidity: number[]
  apparentTemp: number[]    // celsius
  precipProb: number[]
  precip: number[]
  weathercode: number[]
}

export interface WeatherData {
  daily: DailyWeather[]
  hourly: HourlyWeather
  timezone: string
  currentHourIndex: number
}

export interface GeoResult {
  name: string
  country: string
  admin1?: string
  latitude: number
  longitude: number
}

export async function fetchWeather(lat: number, lon: number): Promise<WeatherData> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=weathercode,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,windspeed_10m_max&hourly=temperature_2m,relativehumidity_2m,apparent_temperature,precipitation_probability,precipitation,weathercode&temperature_unit=celsius&windspeed_unit=kmh&precipitation_unit=mm&timezone=auto&forecast_days=10`

  const res = await fetch(url)
  if (!res.ok) throw new Error('Failed to fetch weather')
  const data = await res.json()

  const daily: DailyWeather[] = data.daily.time.map((date: string, i: number) => ({
    date,
    tempMax: data.daily.temperature_2m_max[i],
    tempMin: data.daily.temperature_2m_min[i],
    precipSum: data.daily.precipitation_sum[i] ?? 0,
    precipProbMax: data.daily.precipitation_probability_max[i] ?? 0,
    windspeedMax: data.daily.windspeed_10m_max[i] ?? 0,
    weathercode: data.daily.weathercode[i],
  }))

  // Find the current hour index
  const now = new Date()
  const currentHour = now.getHours()
  const todayStr = now.toISOString().split('T')[0]
  const currentHourIndex = data.hourly.time.findIndex((t: string) => {
    return t.startsWith(todayStr) && t.includes(`T${String(currentHour).padStart(2, '0')}`)
  })

  const hourly: HourlyWeather = {
    time: data.hourly.time,
    temperature: data.hourly.temperature_2m,
    humidity: data.hourly.relativehumidity_2m,
    apparentTemp: data.hourly.apparent_temperature,
    precipProb: data.hourly.precipitation_probability,
    precip: data.hourly.precipitation,
    weathercode: data.hourly.weathercode,
  }

  return {
    daily,
    hourly,
    timezone: data.timezone,
    currentHourIndex: currentHourIndex >= 0 ? currentHourIndex : 0,
  }
}

export async function searchCities(query: string): Promise<GeoResult[]> {
  if (!query || query.length < 2) return []
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=6&language=en&format=json`
  const res = await fetch(url)
  if (!res.ok) return []
  const data = await res.json()
  if (!data.results) return []
  return data.results.map((r: {
    name: string;
    country: string;
    admin1?: string;
    latitude: number;
    longitude: number;
  }) => ({
    name: r.name,
    country: r.country,
    admin1: r.admin1,
    latitude: r.latitude,
    longitude: r.longitude,
  }))
}
