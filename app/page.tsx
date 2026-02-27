'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import Image from 'next/image'
import { fetchWeather, WeatherData, GeoResult } from '@/lib/weather'
import WeatherCard from '@/components/WeatherCard'
import DayRow from '@/components/DayRow'
import SearchBar from '@/components/SearchBar'

const AUSTIN = { lat: 30.2672, lon: -97.7431, name: 'Austin, TX' }
const PULL_THRESHOLD = 72

function Stars() {
  const stars = Array.from({ length: 60 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    top: Math.random() * 100,
    duration: 2 + Math.random() * 4,
    delay: Math.random() * 5,
    opacity: 0.2 + Math.random() * 0.5,
    size: Math.random() > 0.9 ? 3 : 2,
  }))
  return (
    <div className="stars" aria-hidden>
      {stars.map(s => (
        <div key={s.id} className="star" style={{
          left: `${s.left}%`, top: `${s.top}%`,
          '--duration': `${s.duration}s`, '--delay': `${s.delay}s`,
          '--opacity': s.opacity, width: s.size, height: s.size,
        } as React.CSSProperties} />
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
  const [pullY, setPullY] = useState(0)
  const [refreshing, setRefreshing] = useState(false)
  const touchStartY = useRef(0)
  const pulling = useRef(false)

  const loadWeather = useCallback(async (lat: number, lon: number, isRefresh = false) => {
    if (!isRefresh) setLoading(true)
    else setRefreshing(true)
    setError(null)
    try {
      const data = await fetchWeather(lat, lon)
      setWeather(data)
    } catch {
      setError('Weather API is down. Even Austin has bad days.')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    loadWeather(city.lat, city.lon)
  }, [city, loadWeather])

  // Pull-to-refresh — works in PWA/standalone mode
  useEffect(() => {
    const getScrollTop = () =>
      document.documentElement.scrollTop || document.body.scrollTop || window.scrollY || 0

    const onTouchStart = (e: TouchEvent) => {
      if (getScrollTop() === 0) {
        touchStartY.current = e.touches[0].clientY
        pulling.current = true
      }
    }

    const onTouchMove = (e: TouchEvent) => {
      if (!pulling.current) return
      const dy = e.touches[0].clientY - touchStartY.current
      if (dy > 0 && getScrollTop() === 0) {
        e.preventDefault()
        setPullY(Math.min(dy * 0.45, PULL_THRESHOLD + 24))
      }
    }

    const onTouchEnd = () => {
      if (!pulling.current) return
      pulling.current = false
      setPullY(prev => {
        if (prev >= PULL_THRESHOLD) {
          loadWeather(city.lat, city.lon, true)
        }
        return 0
      })
    }

    document.addEventListener('touchstart', onTouchStart, { passive: true })
    document.addEventListener('touchmove', onTouchMove, { passive: false })
    document.addEventListener('touchend', onTouchEnd)
    return () => {
      document.removeEventListener('touchstart', onTouchStart)
      document.removeEventListener('touchmove', onTouchMove)
      document.removeEventListener('touchend', onTouchEnd)
    }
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

  const windyUrl =
    `https://embed.windy.com/embed2.html` +
    `?lat=${city.lat}&lon=${city.lon}` +
    `&detailLat=${city.lat}&detailLon=${city.lon}` +
    `&zoom=7&level=surface&overlay=rainAccu` +
    `&menu=&message=true&marker=true&calendar=&pressure=` +
    `&type=map&location=coordinates&detail=` +
    `&metricWind=mph&metricTemp=F&radarRange=-1`

  const pullTriggered = pullY >= PULL_THRESHOLD

  return (
    <>
      <Stars />
      <div className="relative z-10 min-h-screen">

        {/* Header */}
        <header className="border-b border-green-brand/20 bg-midnight/80 backdrop-blur-sm sticky top-0 z-50">
          <div className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-4">
            <div className="flex items-center shrink-0">
              <Image
                src="/tc-logo.jpg"
                alt="Top Choice Lawn Care"
                width={120}
                height={29}
                className="object-contain"
                priority
              />
            </div>
            <div className="flex-1">
              <SearchBar onSelect={handleCitySelect} />
            </div>
            <button
              onClick={() => setUnit(u => u === 'F' ? 'C' : 'F')}
              className="shrink-0 px-3 py-1.5 rounded-lg border border-green-brand/40 text-sm font-display text-green-glow hover:bg-green-brand/20 hover:shadow-glow-sm transition-all"
            >
              °{unit}<span className="text-mist ml-1 text-xs">/ °{unit === 'F' ? 'C' : 'F'}</span>
            </button>
          </div>
        </header>

        {/* Pull-to-refresh indicator */}
        {(pullY > 0 || refreshing) && (
          <div
            className="flex items-center justify-center transition-all duration-150"
            style={{ height: refreshing ? 44 : pullY }}
          >
            <span className={`font-display text-sm ${pullTriggered ? 'text-teal-glow' : 'text-green-glow'} ${refreshing ? 'animate-pulse' : ''}`}>
              {refreshing ? '🌿 Updating…' : pullTriggered ? '🌿 Release' : '↓ Pull to refresh'}
            </span>
          </div>
        )}

        {/* Main content */}
        <main className="max-w-3xl mx-auto px-4 py-6 space-y-4">
          {loading && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="text-5xl animate-float mb-4">🌿</div>
              <p className="font-display text-green-glow text-lg tracking-wide">Checking if it&apos;s safe to mow…</p>
              <p className="text-mist text-sm mt-1">{city.name}</p>
            </div>
          )}

          {error && (
            <div className="text-center py-20">
              <div className="text-4xl mb-4">⛈️</div>
              <p className="font-display text-red-400 text-lg">{error}</p>
              <button onClick={() => loadWeather(city.lat, city.lon)}
                className="mt-4 px-4 py-2 border border-green-brand/40 rounded-lg text-sm text-green-glow hover:bg-green-brand/20 transition-colors">
                Try Again
              </button>
            </div>
          )}

          {!loading && !error && weather && (
            <>
              <WeatherCard
                day={weather.daily[0]}
                hourly={weather.hourly}
                currentHourIndex={weather.currentHourIndex}
                unit={unit}
                cityName={city.name}
              />

              {/* Column headers */}
              <div className="flex items-center gap-2 px-4 text-xs text-mist uppercase tracking-widest">
                <div className="w-28 md:w-36 shrink-0">Day</div>
                <div className="w-6 shrink-0"></div>
                <div className="flex-1 hidden md:block">Conditions</div>
                <div className="w-14 text-right shrink-0">Chance</div>
                <div className="w-12 text-right shrink-0">Rain</div>
                <div className="w-14 text-right shrink-0 hidden md:block">Wind</div>
                <div className="w-20 text-right shrink-0">Hi / Lo</div>
              </div>

              <div className="space-y-1.5">
                {weather.daily.slice(1).map((day, i) => (
                  <DayRow key={day.date} day={day} index={i + 1} unit={unit} />
                ))}
              </div>

              {/* Radar */}
              <div className="rounded-2xl border border-green-brand/30 overflow-hidden mt-6">
                <div className="flex items-center gap-2 px-4 py-2.5 bg-navy-light/80 border-b border-green-brand/20">
                  <span className="text-lg">🌧️</span>
                  <span className="font-display text-green-glow text-sm font-semibold tracking-wide">Storm Tracker</span>
                  <span className="text-mist text-xs ml-auto">Know before your crew goes · Windy</span>
                </div>
                <iframe
                  key={`${city.lat}-${city.lon}`}
                  src={windyUrl}
                  className="w-full"
                  style={{ height: '420px', border: 'none' }}
                  loading="lazy"
                  title="Storm Tracker"
                  allowFullScreen
                />
              </div>

              <p className="text-center text-mist text-xs pb-6">
                Because guessing if it&apos;ll rain mid-job gets expensive. ·{' '}
                <a href="https://topchoiceaustin.com" className="text-green-glow hover:underline" target="_blank" rel="noopener noreferrer">
                  topchoiceaustin.com
                </a>
              </p>
            </>
          )}
        </main>
      </div>
    </>
  )
}
