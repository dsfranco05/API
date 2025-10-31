// ============================================
// CONFIGURACIÓN DE APIs
// ============================================

const WEATHER_API_KEY = 'd59afa33c0020d37b6fc038b1f18b1a6';
const WEATHER_CITY_URL = 'https://api.openweathermap.org/data/2.5/weather';
const EXCHANGE_API_URL = 'https://api.exchangerate.host/latest';

// ============================================
// SECCIÓN: API DE CLIMA
// ============================================

async function getWeather() {
    const city = document.getElementById('city').value.trim();
    const resultDiv = document.getElementById('weatherResult');
    
    if (!city) {
        resultDiv.innerHTML = '<p class="error">Por favor, ingresa una ciudad.</p>';
        return;
    }

    resultDiv.innerHTML = '<p class="loading">Buscando ubicación...</p>';

    try {
        // 1️⃣ Obtener coordenadas de la ciudad
        const cityUrl = `${WEATHER_CITY_URL}?q=${encodeURIComponent(city)}&appid=${WEATHER_API_KEY}&units=metric&lang=es`;
        const cityResponse = await fetch(cityUrl);

        if (!cityResponse.ok) throw new Error('Ciudad no encontrada');

        const cityData = await cityResponse.json();
        const { lat, lon } = cityData.coord;

        // 2️⃣ Usar One Call API con las coordenadas
        await getWeatherByCoords(cityData.name, cityData.sys.country, lat, lon);

    } catch (error) {
        resultDiv.innerHTML = `<p class="error">Error: ${error.message}</p>`;
    }
}

async function getWeatherByCoords(cityName, country, lat, lon) {
    const resultDiv = document.getElementById('weatherResult');
    resultDiv.innerHTML = '<p class="loading">Cargando datos del clima...</p>';

    const url = `${WEATHER_ONECALL_URL}?lat=${lat}&lon=${lon}&exclude=minutely,alerts&appid=${WEATHER_API_KEY}&units=metric&lang=es`;

    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('Error al obtener datos del clima');

        const data = await response.json();
        displayWeatherData(cityName, country, data);

    } catch (error) {
        resultDiv.innerHTML = `<p class="error">Error: ${error.message}</p>`;
    }
}

function displayWeatherData(city, country, data) {
    const resultDiv = document.getElementById('weatherResult');
    const current = data.current;
    const html = `
        <h3>Clima en ${city}, ${country}</h3>
        <div class="result-item"><strong>Temperatura:</strong> ${Math.round(current.temp)}°C</div>
        <div class="result-item"><strong>Sensación térmica:</strong> ${Math.round(current.feels_like)}°C</div>
        <div class="result-item"><strong>Humedad:</strong> ${current.humidity}%</div>
        <div class="result-item"><strong>Condición:</strong> ${current.weather[0].description}</div>
        <div class="result-item"><strong>Viento:</strong> ${current.wind_speed} m/s</div>
    `;
    resultDiv.innerHTML = html;
}

// ============================================
// SECCIÓN: API DE TASAS DE CAMBIO
// ============================================

async function getExchangeRate() {
    const fromCurrency = document.getElementById('fromCurrency').value;
    const toCurrency = document.getElementById('toCurrency').value;
    const amount = parseFloat(document.getElementById('amount').value);
    const resultDiv = document.getElementById('exchangeResult');

    if (isNaN(amount) || amount <= 0) {
        resultDiv.innerHTML = '<p class="error">Por favor, ingresa una cantidad válida.</p>';
        return;
    }

    resultDiv.innerHTML = '<p class="loading">Consultando tasas de cambio...</p>';

    const url = `${EXCHANGE_API_URL}?base=${fromCurrency}&symbols=${toCurrency}`;

    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('Error al obtener las tasas de cambio');

        const data = await response.json();
        const rate = data.rates[toCurrency];
        const convertedAmount = (amount * rate).toFixed(2);

        const html = `
            <h3>Conversión de Moneda</h3>
            <div class="result-item"><strong>Tasa de cambio:</strong> 1 ${fromCurrency} = ${rate.toFixed(4)} ${toCurrency}</div>
            <div class="result-item"><strong>Resultado:</strong> ${amount} ${fromCurrency} = ${convertedAmount} ${toCurrency}</div>
            <div class="result-item"><strong>Fecha:</strong> ${data.date}</div>
        `;
        resultDiv.innerHTML = html;

    } catch (error) {
        resultDiv.innerHTML = `<p class="error">Error: ${error.message}</p>`;
    }
}

// ============================================
// EVENT LISTENERS
// ============================================

document.getElementById('city').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') getWeather();
});

document.getElementById('amount').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') getExchangeRate();
});