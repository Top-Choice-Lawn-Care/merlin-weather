'use client'

import { useState, useEffect, useRef } from 'react'
import { searchCities, GeoResult } from '@/lib/weather'

interface Props {
  onSelect: (result: GeoResult) => void
}

export default function SearchBar({ onSelect }: Props) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<GeoResult[]>([])
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    if (query.length < 2) { setResults([]); setOpen(false); return }

    debounceRef.current = setTimeout(async () => {
      setLoading(true)
      const r = await searchCities(query)
      setResults(r)
      setOpen(r.length > 0)
      setLoading(false)
    }, 300)
  }, [query])

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleSelect = (r: GeoResult) => {
    setQuery('')
    setOpen(false)
    setResults([])
    onSelect(r)
  }

  return (
    <div ref={containerRef} className="relative w-full max-w-sm">
      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search any city..."
          className="w-full bg-navy-light border border-purple-myst/30 rounded-lg px-4 py-2 text-star-white placeholder-mist text-sm focus:outline-none focus:border-purple-glow focus:shadow-glow-sm transition-all"
        />
        {loading && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-purple-glow text-xs animate-pulse">
            ✦
          </div>
        )}
      </div>

      {open && results.length > 0 && (
        <div className="absolute top-full mt-1 w-full bg-navy border border-purple-myst/40 rounded-lg shadow-glow-purple z-50 overflow-hidden">
          {results.map((r, i) => (
            <button
              key={i}
              onClick={() => handleSelect(r)}
              className="w-full text-left px-4 py-2.5 text-sm text-star-white hover:bg-navy-light hover:text-teal-glow transition-colors border-b border-navy-light/50 last:border-0"
            >
              <span className="font-medium">{r.name}</span>
              <span className="text-mist ml-1">
                {r.admin1 ? `${r.admin1}, ` : ''}{r.country}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
