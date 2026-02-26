// Temperature conversions
export function cToF(c: number): number {
  return Math.round((c * 9) / 5 + 32)
}

export function formatTemp(c: number, unit: 'F' | 'C'): string {
  return unit === 'F' ? `${cToF(c)}°F` : `${Math.round(c)}°C`
}

export function mmToInches(mm: number): string {
  const inches = mm / 25.4
  return inches.toFixed(2)
}

export function kmhToMph(kmh: number): number {
  return Math.round(kmh * 0.621371)
}

// WMO weather code mapping
export interface WeatherCondition {
  label: string
  emoji: string
}

export function getCondition(code: number): WeatherCondition {
  if (code === 0) return { label: 'Clear Sky', emoji: '☀️' }
  if (code === 1) return { label: 'Mainly Clear', emoji: '🌤️' }
  if (code === 2) return { label: 'Partly Cloudy', emoji: '⛅' }
  if (code === 3) return { label: 'Overcast', emoji: '☁️' }
  if (code === 45 || code === 48) return { label: 'Fog', emoji: '🌫️' }
  if (code === 51 || code === 53 || code === 55) return { label: 'Drizzle', emoji: '🌦️' }
  if (code === 56 || code === 57) return { label: 'Freezing Drizzle', emoji: '🌨️' }
  if (code === 61 || code === 63 || code === 65) return { label: 'Rain', emoji: '🌧️' }
  if (code === 66 || code === 67) return { label: 'Freezing Rain', emoji: '🌨️' }
  if (code === 71 || code === 73 || code === 75) return { label: 'Snow', emoji: '❄️' }
  if (code === 77) return { label: 'Snow Grains', emoji: '❄️' }
  if (code === 80 || code === 81 || code === 82) return { label: 'Showers', emoji: '🌦️' }
  if (code === 85 || code === 86) return { label: 'Snow Showers', emoji: '🌨️' }
  if (code === 95) return { label: 'Thunderstorm', emoji: '⛈️' }
  if (code === 96 || code === 99) return { label: 'Thunderstorm w/ Hail', emoji: '⛈️' }
  return { label: 'Unknown', emoji: '🌡️' }
}

export function formatDayLabel(dateStr: string, index: number): string {
  const date = new Date(dateStr + 'T12:00:00')
  if (index === 0) return 'Today'
  if (index === 1) return 'Tomorrow'
  return date.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })
}

export function formatFullDate(dateStr: string): string {
  const date = new Date(dateStr + 'T12:00:00')
  return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
}
