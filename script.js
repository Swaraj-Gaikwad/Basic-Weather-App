const API_KEY = "7a0e0ab8edcbcaeac8a944fc24ffd0b1";

document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("searchForm");
    const input = document.getElementById("cityInput");

    const cityName = document.getElementById("cityName");
    const temp = document.getElementById("temp");
    const feels = document.getElementById("feels");

    const desc = document.getElementById("desc");
    const humidity = document.getElementById("humidity");
    const wind = document.getElementById("wind");

    const iconBox = document.getElementById("weatherIcon");
    const dateText = document.getElementById("dateText");
    const forecastContainer = document.getElementById("forecast");

    const d = new Date();
    const opts = { weekday: "short", month: "short", day: "numeric" };
    dateText.textContent = d.toLocaleDateString(undefined, opts);


    async function fetchWeather(query) {
        try {
            const url = `https://api.openweathermap.org/data/2.5/weather?q=${query}&units=metric&appid=${API_KEY}`;
            const res = await fetch(url);

            if (!res.ok) throw new Error("City not found");
            const data = await res.json();

            updateUI(data);

            fetchForecast(data.coord.lat, data.coord.lon);
        } catch (err) {
            alert(err.message);
        }
    }


    async function fetchByCoords(lat, lon) {
        const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`;
        const res = await fetch(url);

        const data = await res.json();

        updateUI(data);

        fetchForecast(lat, lon);
    }


    async function fetchForecast(lat, lon) {
        const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`;
        const res = await fetch(url);
        const data = await res.json();


        const list = data.list.slice(0, 4);

        forecastContainer.innerHTML = "";

        list.forEach((item, idx) => {

            const time = new Date(item.dt * 1000);
            const hours = time.getHours();
            const label = idx === 0 ? "Now" : `${hours % 12 || 12}${hours >= 12 ? "PM" : "AM"}`;

            const temp = Math.round(item.main.temp);
            const icon = item.weather[0].icon;

            const card = document.createElement("div");
            card.className = "fcard";
            card.innerHTML = `
                <div>${label}</div>
                <img src="https://openweathermap.org/img/wn/${icon}.png" width="40" height="40" alt="">
                <div>${temp}°C</div>`;
            forecastContainer.appendChild(card);
        });
    }


    function updateUI(data) {
        cityName.textContent = data.name;
        temp.textContent = `${Math.round(data.main.temp)}°C`;
        feels.textContent = `Feels like ${Math.round(data.main.feels_like)}°C`;

        desc.textContent = data.weather[0].description.replace(/\b\w/g, (c) => c.toUpperCase());
        humidity.textContent = `${data.main.humidity}%`;
        wind.textContent = `${Math.round(data.wind.speed)} km/hr`;

        const icon = data.weather[0].icon;
        iconBox.innerHTML = `<img src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="${data.weather[0].main}" width="80" height="80">`;

        document.querySelector(".weather-main").classList.add("loaded");
        setTimeout(() => document.querySelector(".weather-main").classList.remove("loaded"), 700);
        setWeatherTheme(data.weather[0].main);
    }


    function setWeatherTheme(mainWeather) {
        const body = document.body;
        const lower = mainWeather.toLowerCase();

        const themes = {
            clear: [
                "rgba(160,216,239,0.4)",
                "https://images.unsplash.com/photo-1501973801540-537f08ccae7b?auto=format&fit=crop&w=1600&q=80"
            ],
            cloud: [
                "rgba(200,205,210,0.4)",
                "https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&w=1600&q=80"
            ],
            rain: [
                "rgba(100,120,140,0.45)",
                "https://images.unsplash.com/photo-1527766833261-b09c3163a791?auto=format&fit=crop&w=1600&q=80"
            ],
            snow: [
                "rgba(220,230,245,0.45)",
                "https://images.unsplash.com/photo-1608889175123-8b872c3e8bea?auto=format&fit=crop&w=1600&q=80"
            ],
            storm: [
                "rgba(60,70,80,0.45)",
                "https://images.unsplash.com/photo-1502191709080-6a4e7680a76c?auto=format&fit=crop&w=1600&q=80"
            ],
            default: [
                "rgba(180,195,210,0.45)",
                "https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1600&q=80"
            ]
        };



        const key = Object.keys(themes).find(k => lower.includes(k)) || "default";
        const [tint, imageUrl] = themes[key];

        body.style.background = `linear-gradient(${tint}, ${tint}), url("${imageUrl}")`;
        body.style.backgroundSize = "cover";
        body.style.backgroundPosition = "center";
        body.style.backgroundRepeat = "no-repeat";
        body.style.transition = "background 1.5s ease";
    }





    form.addEventListener("submit", (e) => {
        e.preventDefault();
        const city = input.value.trim();
        if (!city) {
            input.classList.add("shake");
            setTimeout(() => input.classList.remove("shake"), 400);
            return;
        }
        fetchWeather(city);
    });


    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                fetchByCoords(pos.coords.latitude, pos.coords.longitude);
            },
            (err) => {
                console.log("Location blocked:", err.message);
                cityName.textContent = "";
                temp.textContent = "";
                feels.textContent = "";
                desc.textContent = "Search a city ↑";
                humidity.textContent = "";
                wind.textContent = "";
                iconBox.innerHTML = "";
                forecastContainer.innerHTML = "";
            }
        );
    }
});


