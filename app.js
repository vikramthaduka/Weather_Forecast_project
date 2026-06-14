const API_KEY = "508c09cdac1f4681bf1180559261306";
const body = document.getElementById("body");
let currentTemp = 0;
let isCelsius = true;
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");
const toggleBtn = document.getElementById("toggleBtn");
const cityName = document.getElementById("cityName");
const date = document.getElementById("date");
const temperature = document.getElementById("temperature");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const condition = document.getElementById("condition");
const weatherIcon = document.getElementById("weatherIcon");
const forecastContainer = document.getElementById("forecastContainer");
const errorBox = document.getElementById("error");
const alertBox = document.getElementById("alertBox");
const recentCities = document.getElementById("recentCities");


/* Search */

searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();
    if (!city) {
        showError("Please enter a city name");
        return;
    }
    getWeather(city);
});

cityInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
        searchBtn.click();
    }
});

/* Temperature */

toggleBtn.addEventListener("click", () => {
    if (currentTemp === 0) return;
    if (isCelsius) {
        const f = (currentTemp * 9 / 5) + 32;
        temperature.textContent = `${f.toFixed(1)} °F`;
        isCelsius = false;
    } else {
        temperature.textContent = `${currentTemp} °C`;
        isCelsius = true;
    }
});

/* Get Weather */

async function getWeather(city) {
    try {
        hideError();
        const response = await fetch(`https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${city}&days=5`);
        const data = await response.json();
        if (data.error) {
            showError(data.error.message);
            return;
        }
        displayWeather(data);
        displayForecast(data);
        saveCity(city);
    } catch (error) {
        showError("Unable to fetch weather data");
    }
}

/* Display Current Weather */

function displayWeather(data) {

    cityName.textContent = data.location.name;
    date.textContent = new Date(data.location.localtime).toLocaleDateString();
    currentTemp = Math.round(data.current.temp_c);
    temperature.textContent = `${currentTemp} °C`;
    humidity.textContent = `${data.current.humidity}%`;
    wind.textContent = `${data.current.wind_kph} km/h`;
    condition.textContent = data.current.condition.text;
    weatherIcon.src = data.current.condition.icon;
    setWeatherAlert(currentTemp);
    changeBackground(
        data.current.condition.text
    );
}

/* Forecast */

function displayForecast(data) {

    forecastContainer.innerHTML = "";
    data.forecast.forecastday.forEach(day => {

        const card = document.createElement("div");
        card.className = "forecast-card";
        card.innerHTML = `
            <h3 class="font-bold">
                ${new Date(day.date).toLocaleDateString("en-US",{ weekday: "short" })}
            </h3>
            <img src="${day.day.condition.icon}" />
            <p>${Math.round(day.day.avgtemp_c)} °C</p>
            <p>Humidity:${day.day.avghumidity}%</p>
            <p>Wind:${day.day.maxwind_kph} km/h</p>
        `;
        forecastContainer.appendChild(card);
    });
}

/* Current Location */

locationBtn.addEventListener("click", () => {
    navigator.geolocation.getCurrentPosition(
        getLocationSuccess,
        getLocationError
    );
});

async function getLocationSuccess(position) {

    const lat = position.coords.latitude;
    const lon = position.coords.longitude;
    try {
        const response = await fetch(`https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${lat},${lon}&days=5`);
        const data = await response.json();
        displayWeather(data);
        displayForecast(data);
    } catch (error) {
        showError(
            "Unable to fetch location weather"
        );
    }
}

function getLocationError() {
    showError(
        "Location access denied"
    );
}

/* Local Storage */

function saveCity(city) {

    let cities =  JSON.parse(localStorage.getItem("recentCities")) || [];
    if (!cities.includes(city)) {
        cities.unshift(city);
        if (cities.length > 5) {
            cities.pop();
        }
        localStorage.setItem("recentCities",JSON.stringify(cities));
    }
    loadRecentCities();
}

function loadRecentCities() {

    recentCities.innerHTML = `<option value="">Select City</option>`;
    const cities = JSON.parse(localStorage.getItem("recentCities")) || [];
    cities.forEach(city => {
        const option =
            document.createElement("option");
        option.value = city;
        option.textContent = city;
        recentCities.appendChild(option);
    });
}

recentCities.addEventListener("change",() => {
        const city = recentCities.value;
        if (city) {
            getWeather(city);
        }
    }
);

/* Alerts */

function setWeatherAlert(temp) {

    alertBox.classList.remove("hidden","heat-alert","cold-alert");
    if (temp > 40) {
        alertBox.textContent = "Extreme Heat Alert";
        alertBox.classList.add("heat-alert");
    } else if (temp < 5) {
        alertBox.textContent ="Extreme Cold Alert";
        alertBox.classList.add("cold-alert");
    } else {
        alertBox.classList.add("hidden");
    }
}


function changeBackground(weather) {

    body.classList.remove("sunny-bg","cloudy-bg","rainy-bg","snow-bg");
    weather = weather.toLowerCase();
    if (weather.includes("sun") || weather.includes("clear")) {
        body.classList.add("sunny-bg");
    }
    else if (weather.includes("cloud")) {
        body.classList.add("cloudy-bg");
    }
    else if (weather.includes("rain")) {
        body.classList.add("rainy-bg");
    }
    else if (weather.includes("snow")) {
        body.classList.add("snow-bg");
    }
}

/* Error */

function showError(message) {

    errorBox.textContent = message;
    errorBox.classList.remove("hidden");
}

function hideError() {

    errorBox.classList.add("hidden");
}

/* Load Recent Searches */

loadRecentCities();