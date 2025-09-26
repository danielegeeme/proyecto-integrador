// Elementos del DOM
const elements = {
    cityInput: document.getElementById('city-input'),
    searchButton: document.getElementById('search-button'),
    loadingSpinner: document.getElementById('loading-spinner'),
    message: document.getElementById('message'),
    todayCity: document.getElementById('today-city'),
    todayIcon: document.getElementById('today-icon'),
    todayTemp: document.getElementById('today-temp'),
    todayDescription: document.getElementById('today-description'),
    todayHumidity: document.getElementById('today-humidity'),
    todayWindSpeed: document.getElementById('today-wind-speed'),
    todayMax: document.getElementById('today-max'),
    todayMin: document.getElementById('today-min'),
    geminiButton: document.getElementById('gemini-button'),
    geminiOutput: document.getElementById('gemini-output'),
    tempToggleC: document.getElementById('temp-toggle-c'),
    tempToggleF: document.getElementById('temp-toggle-f')
};

// Configuración de la API de OpenWeatherMap
// Reemplaza 'TU_API_KEY' con tu propia clave.
const OPENWEATHER_API_KEY = 'c501c99975bea32ad8ade287bc096e4f';
const OPENWEATHER_API_URL = 'https://api.openweathermap.org/data/2.5/weather';

// Configuración de la API de Gemini
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=';
const GEMINI_API_KEY = ''; // Dejar vacío, Canvas lo proporcionará.

let currentWeatherData = null;
let isCelsius = true;

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    // Escuchar clic en el botón de búsqueda
    elements.searchButton.addEventListener('click', handleCitySearch);
    
    // Escuchar la tecla "Enter" en el input
    elements.cityInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleCitySearch();
        }
    });

    // Escuchar clics en los botones de cambio de temperatura
    elements.tempToggleC.addEventListener('click', () => {
        if (!isCelsius) {
            isCelsius = true;
            updateTemperature();
            elements.tempToggleC.classList.add('active-toggle');
            elements.tempToggleF.classList.remove('active-toggle');
        }
    });

    elements.tempToggleF.addEventListener('click', () => {
        if (isCelsius) {
            isCelsius = false;
            updateTemperature();
            elements.tempToggleF.classList.add('active-toggle');
            elements.tempToggleC.classList.remove('active-toggle');
        }
    });

    // Escuchar clic en el botón de Gemini
    elements.geminiButton.addEventListener('click', generateWeatherDescription);

    // Cargar clima por defecto al iniciar
    getWeatherByCity('Ciudad de México');
});

/**
 * Maneja la búsqueda de una ciudad.
 */
function handleCitySearch() {
    const city = elements.cityInput.value.trim();
    if (city) {
        getWeatherByCity(city);
    }
}

/**
 * Obtiene los datos del clima de una ciudad.
 * @param {string} city - El nombre de la ciudad.
 */
async function getWeatherByCity(city) {
    if (OPENWEATHER_API_KEY === 'TU_API_KEY') {
        return;
    }

    const url = `${OPENWEATHER_API_URL}?q=${city}&appid=${OPENWEATHER_API_KEY}&units=metric&lang=es`;
    showLoading();
    elements.geminiOutput.textContent = ''; // Limpiar la salida de Gemini

    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error('Ciudad no encontrada o error de API.');
        }
        const data = await response.json();
        currentWeatherData = data;
        displayWeatherData(data);
    } catch (error) {
        showMessage(error.message);
    } finally {
        hideLoading();
    }
}

/**
 * Muestra los datos del clima en la interfaz.
 * @param {object} data - Datos del clima.
 */
function displayWeatherData(data) {
    elements.todayCity.textContent = data.name;
    elements.todayDescription.textContent = data.weather[0].description;
    elements.todayHumidity.textContent = `${data.main.humidity}%`;
    elements.todayWindSpeed.textContent = `${Math.round(data.wind.speed * 3.6)} km/h`;
    
    // Asignar el ícono de Font Awesome según el clima
    const weatherIconClass = getWeatherIconClass(data.weather[0].icon);
    elements.todayIcon.className = `fa-solid ${weatherIconClass}`;

    // Actualizar las temperaturas
    currentWeatherData.main.temp_c = data.main.temp;
    currentWeatherData.main.temp_f = (data.main.temp * 9/5) + 32;
    currentWeatherData.main.temp_max_c = data.main.temp_max;
    currentWeatherData.main.temp_max_f = (data.main.temp_max * 9/5) + 32;
    currentWeatherData.main.temp_min_c = data.main.temp_min;
    currentWeatherData.main.temp_min_f = (data.main.temp_min * 9/5) + 32;

    updateTemperature();
    showMessage('');
}

/**
 * Actualiza la temperatura en base a la unidad seleccionada.
 */
function updateTemperature() {
    if (!currentWeatherData) return;
    
    const tempUnit = isCelsius ? '°C' : '°F';
    const tempKey = isCelsius ? 'temp_c' : 'temp_f';
    const tempMaxKey = isCelsius ? 'temp_max_c' : 'temp_max_f';
    const tempMinKey = isCelsius ? 'temp_min_c' : 'temp_min_f';

    elements.todayTemp.textContent = `${Math.round(currentWeatherData.main[tempKey])}${tempUnit}`;
    elements.todayMax.textContent = `${Math.round(currentWeatherData.main[tempMaxKey])}${tempUnit}`;
    elements.todayMin.textContent = `${Math.round(currentWeatherData.main[tempMinKey])}${tempUnit}`;
}

/**
 * Genera una descripción del clima utilizando la API de Gemini.
 */
async function generateWeatherDescription() {
    if (!currentWeatherData) {
        showMessage('Busca una ciudad primero para obtener una descripción.');
        return;
    }
    
    const prompt = `Proporciona una descripción breve y amigable del clima para ${currentWeatherData.name}. La temperatura actual es de ${Math.round(currentWeatherData.main.temp)}°C, con ${currentWeatherData.weather[0].description}, y una velocidad del viento de ${Math.round(currentWeatherData.wind.speed * 3.6)} km/h.`;

    elements.geminiButton.disabled = true;
    elements.geminiOutput.textContent = '';
    showLoading();

    try {
        const payload = {
            contents: [{ parts: [{ text: prompt }] }],
            tools: [{ "google_search": {} }],
            systemInstruction: {
                parts: [{ text: 'Actúa como un meteorólogo amigable que proporciona una breve descripción del clima.' }]
            }
        };

        const response = await fetch(`${GEMINI_API_URL}${GEMINI_API_KEY}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            throw new Error(`API de Gemini error: ${response.status}`);
        }

        const result = await response.json();
        const text = result?.candidates?.[0]?.content?.parts?.[0]?.text || 'No se pudo generar la descripción.';
        elements.geminiOutput.textContent = text;

    } catch (error) {
        console.error('Error al generar la descripción:', error);
        elements.geminiOutput.textContent = 'Error al generar la descripción. Inténtalo de nuevo.';
    } finally {
        hideLoading();
        elements.geminiButton.disabled = false;
    }
}

/**
 * Muestra el spinner de carga.
 */
function showLoading() {
    elements.loadingSpinner.style.display = 'block';
    elements.message.textContent = '';
}

/**
 * Oculta el spinner de carga.
 */
function hideLoading() {
    elements.loadingSpinner.style.display = 'none';
}

/**
 * Muestra un mensaje de error o informativo.
 * @param {string} message - El mensaje a mostrar.
 */
function showMessage(message) {
    elements.message.textContent = message;
}

/**
 * Obtiene la clase de ícono de Font Awesome para el clima.
 * @param {string} iconCode - El código del ícono de OpenWeatherMap.
 * @returns {string} - La clase CSS de Font Awesome.
 */
function getWeatherIconClass(iconCode) {
    const iconMap = {
        '01d': 'fa-sun',
        '01n': 'fa-moon',
        '02d': 'fa-cloud-sun',
        '02n': 'fa-cloud-moon',
        '03d': 'fa-cloud',
        '03n': 'fa-cloud',
        '04d': 'fa-cloud',
        '04n': 'fa-cloud',
        '09d': 'fa-cloud-showers-heavy',
        '09n': 'fa-cloud-showers-heavy',
        '10d': 'fa-cloud-sun-rain',
        '10n': 'fa-cloud-moon-rain',
        '11d': 'fa-cloud-bolt',
        '11n': 'fa-cloud-bolt',
        '13d': 'fa-snowflake',
        '13n': 'fa-snowflake',
        '50d': 'fa-smog',
        '50n': 'fa-smog'
    };
    return iconMap[iconCode] || 'fa-question';
}