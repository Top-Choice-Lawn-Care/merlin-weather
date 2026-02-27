'use client'

import { DailyWeather } from '@/lib/weather'
import { cToF, mmToInches, kmhToMph, getCondition, formatDayLabel } from '@/lib/utils'

interface Props {
  day: DailyWeather
  index: number
  unit: 'F' | 'C'
}

export default function DayRow({ day, index, unit }: Props) {
  const condition = getCondition(day.weathercode)
  const displayTemp = (c: number) => unit === 'F' ? `${cToF(c)}°` : `${Math.round(c)}°`

  const rainColor = day.precipProbMax >= 70
    ? 'text-blue-400'
    : day.precipProbMax >= 40
    ? 'text-teal-glow'
    : 'text-mist'

  const label = formatDayLabel(day.date, index)

  return (
    <div className="flex items-center gap-3 bg-navy-light/50 hover:bg-navy-light/80 rounded-xl px-4 py-3 border border-white/5 transition-colors group">
      {/* Day label */}
      <div className="w-28 md:w-36 shrink-0">
        <span className="text-star-white text-sm font-medium group-hover:text-green-glow transition-colors">
          {label}
        </span>
      </div>

      {/* Condition */}
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <span className="text-xl">{condition.emoji}</span>
        <span className="text-mist text-xs truncate hidden md:block">{condition.label}</span>
      </div>

      {/* Rain chance + amount — most important */}
      <div className="flex items-center gap-3 md:gap-5">
        <div className="text-right">
          <div className={`text-sm font-bold font-display ${rainColor}`}>
            {day.precipProbMax}%
          </div>
          <div className="text-xs text-mist">chance</div>
        </div>
        <div className="text-right w-12 shrink-0">
          <div className={`text-sm font-bold font-display ${rainColor}`}>
            {unit === 'F' ? `${mmToInches(day.precipSum)}"` : `${day.precipSum.toFixed(1)}mm`}
          </div>
          <div className="text-xs text-mist">rain</div>
        </div>
      </div>

      {/* Wind */}
      <div className="text-right hidden md:block w-16">
        <div className="text-sm text-star-white font-display">
          {unit === 'F' ? kmhToMph(day.windspeedMax) : Math.round(day.windspeedMax)}
        </div>
        <div className="text-xs text-mist">{unit === 'F' ? 'mph' : 'km/h'}</div>
      </div>

      {/* High / Low */}
      <div className="text-right w-20 shrink-0">
        <div className="flex items-center justify-end gap-2 text-sm">
          <span className="text-star-white font-display">{displayTemp(day.tempMax)}</span>
          <span className="text-mist font-display">{displayTemp(day.tempMin)}</span>
        </div>
      </div>
    </div>
  )
}
