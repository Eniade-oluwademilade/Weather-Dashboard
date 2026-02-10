import { defineStore } from 'pinia'

export const useWeatherStore = defineStore('weather', {
  state: () => ({
    currentWeather: null,
    forecast: [],
    error: null,
    loading: false
  }),

  actions: {
    async fetchWeather(city) {
      // --- BASIC VALIDATION
      if (!city || !city.trim()) {
        this.error = 'Please enter a city name'
        return
      }

      const apiKey = import.meta.env.VITE_WEATHER_API_KEY
      this.loading = true
      this.error = null

      try {
        // --- CURRENT WEATHER
        const currentRes = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`
        )

        const currentData = await currentRes.json()

        if (!currentRes.ok) {
          throw new Error(currentData.message || 'City not found')
        }

        this.currentWeather = currentData

        // --- FORECAST
        const forecastRes = await fetch(
          `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${apiKey}`
        )

        const forecastData = await forecastRes.json()

        if (!forecastRes.ok) {
          throw new Error(forecastData.message || 'Forecast error')
        }

        this.forecast = forecastData.list.filter((_, index) => index % 8 === 0)

      } catch (error) {
        this.error = error.message
        this.currentWeather = null
        this.forecast = []
        console.error('Weather fetch error:', error)
      } finally {
        this.loading = false
      }
    }
  }
})
