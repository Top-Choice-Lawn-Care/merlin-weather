'use client'

import { useState, useEffect, useCallback } from 'react'
import { fetchWeather, WeatherData, GeoResult } from '@/lib/weather'
import WeatherCard from '@/components/WeatherCard'
import DayRow from '@/components/DayRow'
import SearchBar from '@/components/SearchBar'

const AUSTIN = { lat: 30.2672, lon: -97.7431, name: 'Austin, TX' }

// Simple star field component
function Stars() {
  const stars = Array.from({ length: 80 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    top: Math.random() * 100,
    duration: 2 + Math.random() * 4,
    delay: Math.random() * 5,
    opacity: 0.3 + Math.random() * 0.7,
    size: Math.random() > 0.9 ? 3 : 2,
  }))

  return (
    <div className="stars" aria-hidden>
      {stars.map(s => (
        <div
          key={s.id}
          className="star"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            '--duration': `${s.duration}s`,
            '--delay': `${s.delay}s`,
            '--opacity': s.opacity,
            width: s.size,
            height: s.size,
          } as React.CSSProperties}
        />
      ))}
    </div>
  )
}

export default function HomePage() {
  const [weather, setWeather] = useState<WeatherData | null>(null)
  const [city, setCity] = useState(AUSTIN)
  const [unit, setUnit] = useState<'F' | 'C'>('F')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadWeather = useCallback(async (lat: number, lon: number) => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchWeather(lat, lon)
      setWeather(data)
    } catch {
      setError('The crystal ball is cloudy. Try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadWeather(city.lat, city.lon)
  }, [city, loadWeather])

  const handleCitySelect = (result: GeoResult) => {
    setCity({
      lat: result.latitude,
      lon: result.longitude,
      name: result.admin1
        ? `${result.name}, ${result.admin1}`
        : `${result.name}, ${result.country}`,
    })
  }

  return (
    <>
      <Stars />

      <div className="relative z-10 min-h-screen">
        {/* Header */}
        <header className="border-b border-purple-myst/20 bg-midnight/80 backdrop-blur-sm sticky top-0 z-50">
          <div className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-4">
            {/* Logo */}
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-2xl">🧙</span>
              <span className="font-cinzel text-purple-glow font-semibold hidden sm:block">
                Merlin
              </span>
            </div>

            {/* Search */}
            <div className="flex-1">
              <SearchBar onSelect={handleCitySelect} />
            </div>

            {/* F/C Toggle */}
            <button
              onClick={() => setUnit(u => u === 'F' ? 'C' : 'F')}
              className="shrink-0 px-3 py-1.5 rounded-lg border border-purple-myst/40 text-sm font-cinzel text-purple-glow hover:bg-purple-myst/20 hover:shadow-glow-sm transition-all"
            >
              °{unit === 'F' ? 'F' : 'C'}
              <span className="text-mist ml-1 text-xs">/ °{unit === 'F' ? 'C' : 'F'}</span>
            </button>
          </div>
        </header>

        {/* Main content */}
        <main className="max-w-3xl mx-auto px-4 py-6 space-y-4">
          {loading && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="text-5xl animate-float mb-4">🧙</div>
              <p className="font-cinzel text-purple-glow text-lg">Consulting the stars…</p>
              <p className="text-mist text-sm mt-1">{city.name}</p>
            </div>
          )}

          {error && (
            <div className="text-center py-20">
              <div className="text-4xl mb-4">⚗️</div>
              <p className="font-cinzel text-red-400 text-lg">{error}</p>
              <button
                onClick={() => loadWeather(city.lat, city.lon)}
                className="mt-4 px-4 py-2 border border-purple-myst/40 rounded-lg text-sm text-purple-glow hover:bg-purple-myst/20 transition-colors"
              >
                Try Again
              </button>
            </div>
          )}

          {!loading && !error && weather && (
            <>
              {/* Today's hero card */}
              <WeatherCard
                day={weather.daily[0]}
                hourly={weather.hourly}
                currentHourIndex={weather.currentHourIndex}
                unit={unit}
                cityName={city.name}
              />

              {/* Column headers for the list */}
              <div className="flex items-center gap-3 px-4 text-xs text-mist uppercase tracking-widest">
                <div className="w-28 md:w-36">Day</div>
                <div className="flex-1">Conditions</div>
                <div className="flex items-center gap-3 md:gap-5">
                  <div className="w-10 text-right">Chance</div>
                  <div className="w-12 text-right hidden sm:block">Rain</div>
                </div>
                <div className="w-16 text-right hidden md:block">Wind</div>
                <div className="w-20 text-right">Hi / Lo</div>
              </div>

              {/* Days 2–10 */}
              <div className="space-y-1.5">
                {weather.daily.slice(1).map((day, i) => (
                  <DayRow key={day.date} day={day} index={i + 1} unit={unit} />
                ))}
              </div>

              {/* Radar */}
              <div className="rounded-2xl border border-purple-myst/30 overflow-hidden mt-6">
                <div className="flex items-center gap-2 px-4 py-2.5 bg-navy-light/80 border-b border-purple-myst/20">
                  <span className="text-lg">🔮</span>
                  <span className="font-cinzel text-purple-glow text-sm font-semibold">Radar</span>
                  <span className="text-mist text-xs ml-auto">Powered by Windy</span>
                </div>
                <iframe
                  src={`https://embed.windy.com/embed2.html?lat=${city.lat}&lon=${city.lon}&zoom=7&level=surface&overlay=rain&menu=&message=&marker=true&calendar=&pressure=&type=map&location=coordinates&detail=&metricWind=mph&metricTemp=%C2%B0F&radarRange=-1`}
                  className="w-full"
                  style={{ height: '420px', border: 'none' }}
                  loading="lazy"
                  title="Radar"
                />
              </div>

              {/* Footer */}
              <p className="text-center text-mist text-xs pb-6">
                Powered by{' '}
                <a href="https://open-meteo.com" className="text-teal-glow hover:underline" target="_blank" rel="noopener noreferrer">
                  Open-Meteo
                </a>
                {' '}· Forged in Avalon
              </p>
            </>
          )}
        </main>
      </div>
    </>
  )
}
