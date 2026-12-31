"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

type City = { id: number; name: string; country: string | null; latitude: number; longitude: number };

type WeatherData = {
  weather: {
    current: { temperature_2m: number; relative_humidity_2m: number; wind_speed_10m: number };
    daily: { time: string[]; temperature_2m_max: number[]; temperature_2m_min: number[] };
  };
  airQuality: { us_aqi: number; pm10: number; pm2_5: number };
};

type GeoResult = { name: string; country?: string; latitude: number; longitude: number };

function aqiLabel(aqi: number) {
  if (aqi <= 50) return { text: "Good", color: "bg-green-400/30 text-green-50" };
  if (aqi <= 100) return { text: "Moderate", color: "bg-yellow-300/30 text-yellow-50" };
  if (aqi <= 150) return { text: "Unhealthy for sensitive groups", color: "bg-orange-400/30 text-orange-50" };
  return { text: "Unhealthy", color: "bg-red-400/30 text-red-50" };
}

function dayName(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
}

export default function Dashboard() {
  const router = useRouter();
  const [cities, setCities] = useState<City[]>([]);
  const [weather, setWeather] = useState<Record<number, WeatherData>>({});
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadWeather(list: City[]) {
    for (const c of list) {
      try {
        const w = await api<WeatherData>(`/api/weather/${c.id}`);
        setWeather((prev) => ({ ...prev, [c.id]: w }));
      } catch {
        /* skip */
      }
    }
  }

  useEffect(() => {
    async function init() {
      try {
        const list = await api<City[]>("/api/cities");
        setCities(list);
        setLoading(false);
        loadWeather(list);
      } catch {
        router.push("/");
      }
    }
    init();
  }, [router]);

  async function handleAdd(e: React.SyntheticEvent) {
    e.preventDefault();
    setError("");
    try {
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1`
      );
      const geo = await geoRes.json();
      const hit: GeoResult | undefined = geo.results?.[0];
      if (!hit) {
        setError("City not found");
        return;
      }
      const city = await api<City>("/api/cities", {
        method: "POST",
        body: JSON.stringify({ name: hit.name, country: hit.country, latitude: hit.latitude, longitude: hit.longitude }),
      });
      setCities((prev) => [city, ...prev]);
      setQuery("");
      loadWeather([city]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  async function handleDelete(id: number) {
    try {
      await api(`/api/cities/${id}`, { method: "DELETE" });
      setCities((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  async function handleLogout() {
    await api("/api/auth/logout", { method: "POST" });
    router.push("/");
  }

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-white/90">Loading...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-4 sm:p-6">
      <div className="max-w-6xl mx-auto">
        <header className="glass rounded-full px-5 py-3 flex items-center gap-3 mb-6">
          <h1 className="text-white font-semibold text-lg whitespace-nowrap">⛅ ClimaCast</h1>
          <form onSubmit={handleAdd} className="flex-1 flex gap-2">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Add a city (e.g. Pune)"
              required
              className="flex-1 min-w-0 rounded-full bg-white/25 text-white placeholder-white/70 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-white/60"
            />
            <button className="rounded-full bg-white/90 text-blue-900 font-semibold px-5 text-sm hover:bg-white transition">
              Add
            </button>
          </form>
          <button onClick={handleLogout} className="text-white/90 text-sm hover:text-white whitespace-nowrap">
            Logout
          </button>
        </header>

        {error && (
          <p className="mb-4 text-sm text-red-50 bg-red-500/40 border border-red-200/50 rounded-xl px-3 py-2">{error}</p>
        )}

        {cities.length === 0 && (
          <div className="glass rounded-3xl p-10 text-center text-white">
            <div className="text-5xl mb-3">🌍</div>
            <p>No saved cities yet. Add one above.</p>
          </div>
        )}

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {cities.map((c) => {
            const w = weather[c.id];
            const aqi = w ? aqiLabel(w.airQuality.us_aqi) : null;
            return (
              <div key={c.id} className="glass rounded-3xl p-5 text-white hover:-translate-y-1 transition">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-white/80">📍 {c.country}</p>
                    <h2 className="text-xl font-semibold">{c.name}</h2>
                  </div>
                  <button
                    onClick={() => handleDelete(c.id)}
                    className="text-xs bg-white/20 hover:bg-red-500/70 transition rounded-full px-3 py-1"
                  >
                    Delete
                  </button>
                </div>

                {!w && <p className="text-sm text-white/80 mt-6">Loading weather...</p>}

                {w && aqi && (
                  <>
                    <p className="text-6xl font-light mt-4">
                      {Math.round(w.weather.current.temperature_2m)}
                      <span className="text-3xl align-top">°C</span>
                    </p>
                    <p className="text-sm text-white/85 mt-1">
                      💧 Humidity {w.weather.current.relative_humidity_2m}% · 💨 Wind {w.weather.current.wind_speed_10m} km/h
                    </p>

                    <div className={`mt-4 rounded-2xl px-3 py-2 text-sm ${aqi.color}`}>
                      AQI {w.airQuality.us_aqi}: {aqi.text}
                      <span className="block text-xs opacity-80">
                        PM2.5 {w.airQuality.pm2_5} · PM10 {w.airQuality.pm10}
                      </span>
                    </div>

                    <ul className="mt-4 space-y-2">
                      {w.weather.daily.time.map((d, i) => (
                        <li key={d} className="flex justify-between rounded-xl bg-white/15 px-3 py-2 text-sm">
                          <span>{dayName(d)}</span>
                          <span className="font-medium">
                            {Math.round(w.weather.daily.temperature_2m_min[i])}° / {Math.round(w.weather.daily.temperature_2m_max[i])}°
                          </span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}