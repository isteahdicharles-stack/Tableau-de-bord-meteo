'use strict';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const form = document.getElementById('weather-form');
const cityInput = document.getElementById('city-input');
const cityError = document.getElementById('city-error');

const loadingIndicator = document.getElementById('loading-indicator');
const statusMessage = document.getElementById('status-message');
const weatherPanel = document.getElementById('weather-panel');

const cityNameEl = document.getElementById('city-name');
const countryNameEl = document.getElementById('country-name');
const updatedAtEl = document.getElementById('updated-at');
const temperatureValueEl = document.getElementById('temperature-value');
const weatherIconEl = document.getElementById('weather-icon');
const weatherStatusEl = document.getElementById('weather-status');
const windSpeedEl = document.getElementById('wind-speed');
const gaugeArc = document.getElementById('gauge-arc');
const quickAccessButtons = document.querySelectorAll('.chip');
// Fonction pour interpreter le code meteo
const GAUGE_CIRCUMFERENCE = 515;

function decodeWeatherCode(code) {
  const sunny = { label: 'Ensoleillé', icon: '☀️' };
  const cloudy = { label: 'Nuageux', icon: '☁️' };
  const rainy = { label: 'Pluvieux', icon: '🌧️' };

  const map = {
    0: sunny, 1: sunny,
    2: cloudy, 3: cloudy, 45: cloudy, 48: cloudy,
    51: rainy, 53: rainy, 55: rainy, 56: rainy, 57: rainy,
    61: rainy, 63: rainy, 65: rainy, 66: rainy, 67: rainy,
    71: cloudy, 73: cloudy, 75: cloudy, 77: cloudy,
    80: rainy, 81: rainy, 82: rainy,
    85: cloudy, 86: cloudy,
    95: rainy, 96: rainy, 99: rainy,
  };

  return map[code] || cloudy;
}

function setLoading(isLoading) {
  loadingIndicator.hidden = !isLoading;
  if (isLoading) {
    statusMessage.hidden = true;
    weatherPanel.hidden = true;
  }
}

function showStatusMessage(message) {
  statusMessage.textContent = message;
  statusMessage.hidden = false;
  weatherPanel.hidden = true;
}

function clearFieldError() {
  cityInput.removeAttribute('aria-invalid');
  cityError.textContent = '';
}

function setFieldError(message) {
  cityInput.setAttribute('aria-invalid', 'true');
  cityError.textContent = message;
}

function updateGauge(temperatureC) {
  const min = -10;
  const max = 45;
  const clamped = Math.min(Math.max(temperatureC, min), max);
  const ratio = (clamped - min) / (max - min);
  const offset = GAUGE_CIRCUMFERENCE - ratio * GAUGE_CIRCUMFERENCE;
  gaugeArc.style.strokeDashoffset = String(offset);
}

function renderWeather(data) {
  const { cityLabel, countryLabel, temperature, windSpeed, weathercode } = data;
  const decoded = decodeWeatherCode(weathercode);

  cityNameEl.textContent = cityLabel;
  countryNameEl.textContent = countryLabel;
  updatedAtEl.textContent = `Mise à jour : ${new Date().toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  })}`;

  temperatureValueEl.textContent = temperature.toFixed(1);
  weatherIconEl.textContent = decoded.icon;
  weatherStatusEl.textContent = decoded.label;
  windSpeedEl.textContent = `${windSpeed.toFixed(1)} km/h`;

  updateGauge(temperature);

  statusMessage.hidden = true;
  weatherPanel.hidden = false;
}

async function fetchWeatherForCity(cityQuery) {
  // Étape 1 : géocodage
  const geoResponse = await fetch(
    `${GEOCODING_URL}?name=${encodeURIComponent(cityQuery)}&count=1&language=fr`
  );

  if (!geoResponse.ok) {
    throw new HttpError();
  }

  const geoData = await geoResponse.json();

  if (!geoData.results || geoData.results.length === 0) {
    throw new NotFoundError();
  }

  const place = geoData.results[0];
  const { latitude, longitude, name, country } = place;

  // Étape 2 : prévisions
  const forecastResponse = await fetch(
    `${FORECAST_URL}?latitude=${latitude}&longitude=${longitude}&current_weather=true`
  );

  if (!forecastResponse.ok) {
    throw new HttpError();
  }

  const forecastData = await forecastResponse.json();

  if (!forecastData.current_weather) {
    throw new NotFoundError();
  }

  return {
    cityLabel: name,
    countryLabel: country || '—',
    temperature: forecastData.current_weather.temperature,
    windSpeed: forecastData.current_weather.windspeed,
    weathercode: forecastData.current_weather.weathercode,
  };
}

class NotFoundError extends Error {}
class HttpError extends Error {}

async function handleSubmit(event) {
  event.preventDefault();

  const query = cityInput.value.trim();

  if (query === '') {
    setFieldError('Veuillez entrer le nom d\'une ville avant de lancer la recherche.');
    cityInput.focus();
    return;
  }

  clearFieldError();
  setLoading(true);

  try {
    const weatherData = await fetchWeatherForCity(query);
    renderWeather(weatherData);
  } catch (error) {
    if (error instanceof NotFoundError || error instanceof HttpError) {
      showStatusMessage(
        'Aucun résultat trouvé pour cette recherche. Veuillez vérifier l\'orthographe.'
      );
    } else {
      // fetch() rejette avec un TypeError en cas de coupure réseau
      showStatusMessage('Connexion impossible. Veuillez vérifier votre accès à internet.');
    }
  } finally {
    setLoading(false);
  }
}

function handleInput() {
  if (cityInput.value.trim() !== '' && cityInput.getAttribute('aria-invalid') === 'true') {
    clearFieldError();
  }
}

function handleQuickAccessClick(event) {
  const city = event.currentTarget.dataset.city;
  cityInput.value = city;
  clearFieldError();
  form.requestSubmit();
}

form.addEventListener('submit', handleSubmit);
cityInput.addEventListener('input', handleInput);
quickAccessButtons.forEach((button) => {
  button.addEventListener('click', handleQuickAccessClick);
});