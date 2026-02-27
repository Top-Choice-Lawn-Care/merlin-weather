'use client'

import { DailyWeather, HourlyWeather } from '@/lib/weather'
import { cToF, mmToInches, kmhToMph, getCondition } from '@/lib/utils'

interface Props {
  day: DailyWeather
  hourly: HourlyWeather
  currentHourIndex: number
  unit: 'F' | 'C'
  cityName: string
}

export default function WeatherCard({ day, hourly, currentHourIndex, unit, cityName }: Props) {
  const condition = getCondition(day.weathercode)
  const currentTemp = hourly.temperature[currentHourIndex] ?? day.tempMax
  const feelsLike = hourly.apparentTemp[currentHourIndex] ?? day.tempMax
  const humidity = hourly.humidity[currentHourIndex] ?? 0
  const currentCode = hourly.weathercode[currentHourIndex] ?? day.weathercode
  const currentCondition = getCondition(currentCode)

  const displayTemp = (c: number) => unit === 'F' ? `${cToF(c)}°` : `${Math.round(c)}°`

  const rainColor = day.precipProbMax >= 70
    ? 'text-blue-400'
    : day.precipProbMax >= 40
    ? 'text-teal-glow'
    : 'text-mist'

  const now = new Date()
  const dateLabel = now.toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric'
  })

  return (
    <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-navy-light via-navy to-midnight border border-green-brand/30 shadow-glow-green p-6 md:p-8">
      {/* Mystical glow orb */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-green-brand/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-teal/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="font-display text-xl md:text-2xl text-green-glow font-semibold">{cityName}</h2>
            <p className="text-mist text-sm mt-0.5">{dateLabel}</p>
          </div>
          <div className="text-5xl animate-float">{currentCondition.emoji}</div>
        </div>

        {/* Main temp */}
        <div className="mb-4">
          <div className="font-display text-7xl md:text-8xl text-star-white font-bold leading-none">
            {displayTemp(currentTemp)}
          </div>
          <div className="text-mist mt-1 text-sm">
            {currentCondition.label} · Feels like {displayTemp(feelsLike)}
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5">
          {/* Rain chance */}
          <div className="bg-midnight/40 rounded-xl p-3 border border-white/5">
            <div className="text-xs text-mist uppercase tracking-widest mb-1">Rain Chance</div>
            <div className={`text-2xl font-bold font-display ${rainColor}`}>
              {day.precipProbMax}%
            </div>
          </div>

          {/* Rain amount */}
          <div className="bg-midnight/40 rounded-xl p-3 border border-white/5">
            <div className="text-xs text-mist uppercase tracking-widest mb-1">Rain Amount</div>
            <div className={`text-2xl font-bold font-display ${rainColor}`}>
              {unit === 'F' ? `${mmToInches(day.precipSum)}"` : `${day.precipSum.toFixed(1)}mm`}
            </div>
          </div>

          {/* Humidity */}
          <div className="bg-midnight/40 rounded-xl p-3 border border-white/5">
            <div className="text-xs text-mist uppercase tracking-widest mb-1">Humidity</div>
            <div className="text-2xl font-bold font-display text-teal-glow">{humidity}%</div>
          </div>

          {/* Wind */}
          <div className="bg-midnight/40 rounded-xl p-3 border border-white/5">
            <div className="text-xs text-mist uppercase tracking-widest mb-1">Wind</div>
            <div className="text-2xl font-bold font-display text-star-white">
              {unit === 'F' ? `${kmhToMph(day.windspeedMax)}` : `${Math.round(day.windspeedMax)}`}
              <span className="text-sm font-normal text-mist ml-1">
                {unit === 'F' ? 'mph' : 'km/h'}
              </span>
            </div>
          </div>
        </div>

        {/* High/Low */}
        <div className="flex items-center gap-4 mt-4 text-sm">
          <span className="text-star-white">↑ {displayTemp(day.tempMax)}</span>
          <span className="text-mist">↓ {displayTemp(day.tempMin)}</span>
        </div>
      </div>
    </div>
  )
}
