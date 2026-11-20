/**
 * Agrometeorological Weather Service
 * Direct integration with Open-Meteo High-Resolution Agricultural API
 * Transparent fallback handling without fabricated live measurements
 */

// Agrometeorological Weather Service
// Uses native Node fetch for Open-Meteo High-Resolution Agricultural API
// Transparent fallback handling without fabricated live measurements

class WeatherService {
  constructor() {
    this.baseUrl = process.env.OPEN_METEO_BASE_URL || 'https://api.open-meteo.com/v1/forecast';
  }

  /**
   * Fetches real-time and 7-day agricultural weather forecast for coordinates
   */
  async getAgriculturalWeather(lat, lng) {
    if (lat == null || lng == null || isNaN(lat) || isNaN(lng)) {
      return {
        available: false,
        source: 'Open-Meteo Agrometeorological Service',
        message: 'Accurate farm coordinates (Latitude and Longitude) are required to retrieve weather information.',
        timestamp: new Date().toISOString()
      };
    }

    try {
      const url = new URL(this.baseUrl);
      url.searchParams.set('latitude', lat);
      url.searchParams.set('longitude', lng);
      url.searchParams.set('current', 'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,weather_code,wind_speed_10m,wind_direction_10m');
      url.searchParams.set('hourly', 'temperature_2m,relative_humidity_2m,precipitation_probability,precipitation');
      url.searchParams.set('daily', 'temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,et0_fao_evapotranspiration');
      url.searchParams.set('timezone', 'auto');

      const response = await fetch(url.toString(), {
        signal: AbortSignal.timeout(4000)
      });

      if (!response.ok) {
        throw new Error(`Open-Meteo responded with status ${response.status}`);
      }

      const data = await response.json();
      const current = data.current || {};
      const daily = data.daily || {};

      const weatherCondition = this.decodeWmoWeatherCode(current.weather_code);
      const advisories = this.generateAgroAdvisories(current, daily);

      // Structure daily 7-day forecast
      const forecast7Days = [];
      if (daily.time && daily.time.length > 0) {
        for (let i = 0; i < Math.min(daily.time.length, 7); i++) {
          forecast7Days.push({
            date: daily.time[i],
            maxTemp: daily.temperature_2m_max ? daily.temperature_2m_max[i] : null,
            minTemp: daily.temperature_2m_min ? daily.temperature_2m_min[i] : null,
            precipitationSumMm: daily.precipitation_sum ? daily.precipitation_sum[i] : 0,
            rainProbabilityPercent: daily.precipitation_probability_max ? daily.precipitation_probability_max[i] : 0,
            evapotranspirationMm: daily.et0_fao_evapotranspiration ? daily.et0_fao_evapotranspiration[i] : null,
            maxWindSpeedKmh: daily.wind_speed_10m_max ? daily.wind_speed_10m_max[i] : null
          });
        }
      }

      return {
        available: true,
        source: 'Open-Meteo High-Resolution Agricultural Meteorological API',
        coordinates: { lat: Number(lat), lng: Number(lng) },
        timestamp: current.time || new Date().toISOString(),
        fetchedAt: new Date().toISOString(),
        current: {
          temperatureC: current.temperature_2m,
          feelsLikeC: current.apparent_temperature,
          relativeHumidityPercent: current.relative_humidity_2m,
          precipitationMm: current.precipitation,
          windSpeedKmh: current.wind_speed_10m,
          windDirectionDeg: current.wind_direction_10m,
          weatherCondition: weatherCondition.label,
          weatherIcon: weatherCondition.icon
        },
        forecast: forecast7Days,
        agronomicAdvisories: advisories
      };
    } catch (err) {
      console.warn(`[WeatherService] External meteorological API request failed: ${err.message}`);
      return {
        available: false,
        source: 'Open-Meteo Agrometeorological Service',
        coordinates: { lat, lng },
        message: 'Weather service temporarily unreachable or network offline. No fabricated measurements generated.',
        error: err.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Decodes WMO weather interpretation codes to plain human-readable agricultural conditions
   */
  decodeWmoWeatherCode(code) {
    if (code === 0) return { label: 'Clear Sky / Sunny', icon: 'sun' };
    if (code === 1 || code === 2) return { label: 'Partly Cloudy', icon: 'cloud-sun' };
    if (code === 3) return { label: 'Overcast', icon: 'cloud' };
    if (code >= 45 && code <= 48) return { label: 'Fog / Mist', icon: 'cloud-fog' };
    if (code >= 51 && code <= 55) return { label: 'Light Drizzle', icon: 'cloud-drizzle' };
    if (code >= 61 && code <= 65) return { label: 'Rain Showers', icon: 'cloud-rain' };
    if (code >= 80 && code <= 82) return { label: 'Heavy Rain Showers', icon: 'cloud-rain' };
    if (code >= 95) return { label: 'Thunderstorm', icon: 'cloud-lightning' };
    return { label: 'Fair Conditions', icon: 'sun' };
  }

  /**
   * Generates scientifically supported agricultural advisories from live meteorological conditions
   */
  generateAgroAdvisories(current, daily) {
    const advisories = [];
    const temp = current.temperature_2m;
    const humidity = current.relative_humidity_2m;
    const rain = current.precipitation;
    const wind = current.wind_speed_10m;

    // 1. Fungal disease risk
    if (humidity >= 80 && temp >= 18 && temp <= 29) {
      advisories.push({
        type: 'DISEASE_RISK',
        severity: 'HIGH',
        title: 'Elevated Fungal Pathogen Infection Risk',
        description: `Current high relative humidity (${humidity}%) combined with moderate temperatures (${temp}°C) creates ideal microclimatic conditions for fungal blast, rust, and leaf spot incubation. Monitor lower leaf canopies closely.`
      });
    }

    // 2. Spraying & foliar application advisory
    if (wind > 16) {
      advisories.push({
        type: 'SPRAY_HAZARD',
        severity: 'WARNING',
        title: 'Avoid Chemical / Fertilizer Spraying Today',
        description: `Wind speed is elevated at ${wind} km/h (above 15 km/h threshold). Spray drift will cause severe chemical loss, environmental contamination, and non-uniform coverage.`
      });
    } else if (rain > 2) {
      advisories.push({
        type: 'SPRAY_HAZARD',
        severity: 'WARNING',
        title: 'Postpone Foliar Spraying & Nitrogen Top-Dressing',
        description: `Active precipitation (${rain} mm) recorded. Applied agrochemicals and broadcast Urea are prone to wash-off and leaching losses.`
      });
    } else if (wind <= 12 && humidity < 75) {
      advisories.push({
        type: 'SPRAY_FAVORABLE',
        severity: 'INFO',
        title: 'Optimal Window for Agrochemical Application',
        description: `Mild wind (${wind} km/h) and moderate humidity allow excellent spray retention and uniform canopy penetration.`
      });
    }

    // 3. Heat stress & evapotranspiration advisory
    if (temp >= 35) {
      advisories.push({
        type: 'HEAT_STRESS',
        severity: 'HIGH',
        title: 'Crop Heat Stress & High Evaporative Demand',
        description: `Ambient temperature (${temp}°C) is inducing high transpiration. Schedule irrigation in the early morning or evening hours to avoid scalding and excessive evaporative water loss.`
      });
    }

    return advisories;
  }
}

module.exports = new WeatherService();
