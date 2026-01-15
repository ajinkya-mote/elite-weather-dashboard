const API_KEY = "1b41f3f342237e72e048886ea007ac4c";

const input = document.getElementById("cityInput");
const track = document.getElementById("track");
const selected = document.getElementById("selected");
const heroBg = document.querySelector(".hero-bg");
const heroContent = document.querySelector(".hero-content");

let cities = JSON.parse(localStorage.getItem("cities")) || [];

document.getElementById("searchBtn").onclick = handleSearch;
input.addEventListener("keydown", e => e.key === "Enter" && handleSearch());

async function fetchWeather(city) {
  const res = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`
  );
  if (!res.ok) throw new Error("City not found");
  return res.json();
}

function icon(type) {
  if (type === "Clear") return "☀️";
  if (type === "Rain") return "🌧️";
  if (type === "Clouds") return "☁️";
  return "🌫️";
}

function applyHeroBackground(data) {
  heroBg.className = "hero-bg";

  let bg = "bg-cloud";
  if (data.main.temp > 30) bg = "bg-hot";
  else if (data.main.temp < 15) bg = "bg-cold";
  else if (data.weather[0].main === "Rain") bg = "bg-rain";

  heroBg.classList.add(bg);
}

function showSelected(data) {
  selected.classList.remove("hidden");
  applyHeroBackground(data);

  heroContent.innerHTML = `
    <h2>${data.name}, ${data.sys.country}</h2>

    <div class="weather-icon">${icon(data.weather[0].main)}</div>
    <div class="temp">${Math.round(data.main.temp)}°C</div>
    <div>${data.weather[0].description}</div>

    <div class="stats">
      <div>Feels Like<br><b>${Math.round(data.main.feels_like)}°C</b></div>
      <div>Humidity<br><b>${data.main.humidity}%</b></div>
      <div>Pressure<br><b>${data.main.pressure} hPa</b></div>
      <div>Wind<br><b>${data.wind.speed} m/s</b></div>
      <div>Visibility<br><b>${(data.visibility / 1000).toFixed(1)} km</b></div>
      <div>Sunrise<br><b>${new Date(data.sys.sunrise * 1000).toLocaleTimeString()}</b></div>
      <div>Sunset<br><b>${new Date(data.sys.sunset * 1000).toLocaleTimeString()}</b></div>
    </div>
  `;
}

async function handleSearch() {
  const city = input.value.trim();
  if (!city) return;

  const data = await fetchWeather(city);
  showSelected(data);

  cities = cities.filter(c => c !== data.name);
  cities.unshift(data.name);
  localStorage.setItem("cities", JSON.stringify(cities));

  renderSaved();
  input.value = "";
}

async function renderSaved() {
  track.innerHTML = "";

  for (let name of cities) {
    const data = await fetchWeather(name);

    track.innerHTML += `
      <div class="city-card" onclick='showSelected(${JSON.stringify(data)})'>
        <h4>${data.name}</h4>
        <b>${Math.round(data.main.temp)}°C</b>
        <div>${icon(data.weather[0].main)}</div>
      </div>
    `;
  }
}

if (cities.length) {
  fetchWeather(cities[0]).then(showSelected);
}
renderSaved();
