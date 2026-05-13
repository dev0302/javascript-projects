// File: app.js

class WeatherApp {
    constructor(apiKey) {
        // API key
        this.API_KEY = apiKey;

        // Tabs and containers
        this.userTab = document.querySelector("[data-yourWeather]");
        this.searchTab = document.querySelector("[data-searchWeather]");
        this.formContainer = document.querySelector(".form_container");
        this.userInfoContainer = document.querySelector(".user_info_container");
        this.grantLocationContainer = document.querySelector(".grant_location_container");
        this.loadingContainer = document.querySelector(".loading_container");
        this.searchForm = document.querySelector("[data-searchForm]");
        this.searchInput = document.querySelector("[data-searchInput]");
        this.grantAccessBtn = document.querySelector("[data-grantAccess]");

        // State
        this.currentTab = this.userTab;
        this.currentTab.classList.add("current_tab");

        // Event listeners
        this.addEventListeners();

        // Load weather from session storage if available
        this.getFromSessionStorage();
    }

    addEventListeners() {
        this.userTab.addEventListener("click", () => this.switchTab(this.userTab));
        this.searchTab.addEventListener("click", () => this.switchTab(this.searchTab));
        this.grantAccessBtn.addEventListener("click", () => this.getLocation());
        this.searchForm.addEventListener("submit", (e) => this.handleSearch(e));
    }

    switchTab(clickedTab) {
        if (this.currentTab !== clickedTab) {
            this.currentTab.classList.remove("current_tab");
            this.currentTab = clickedTab;
            this.currentTab.classList.add("current_tab");

            if (!this.formContainer.classList.contains("active")) {
                this.userInfoContainer.classList.remove("active");
                this.grantLocationContainer.classList.remove("active");
                this.formContainer.classList.add("active");
            } else {
                this.userInfoContainer.classList.remove("active");
                this.formContainer.classList.remove("active");
                this.getFromSessionStorage();
            }
        }
    }

    getFromSessionStorage() {
        const localCoordinates = sessionStorage.getItem("user_coordinates");
        if (!localCoordinates) {
            this.grantLocationContainer.classList.add("active");
            console.log("Coordinates not found in session storage");
        } else {
            console.log("Coordinates found in session storage");
            const coordinates = JSON.parse(localCoordinates);
            this.fetchUserWeatherInfo(coordinates);
        }
    }

    async fetchUserWeatherInfo(coordinates) {
        const { lat, long } = coordinates;
        this.loadingContainer.classList.add("active");

        try {
            const response = await fetch(
                `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${long}&appid=${this.API_KEY}&units=metric`
            );
            const data = await response.json();

            this.grantLocationContainer.classList.remove("active");
            this.loadingContainer.classList.remove("active");
            this.userInfoContainer.classList.add("active");

            this.renderWeatherInfo(data);
        } catch (error) {
            this.loadingContainer.classList.remove("active");
            alert("Error fetching weather data!");
            console.error(error);
        }
    }

    async fetchSearchWeatherInfo(city) {
        this.loadingContainer.classList.add("active");
        this.userInfoContainer.classList.remove("active");
        this.grantLocationContainer.classList.remove("active");

        try {
            const response = await fetch(
                `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${this.API_KEY}&units=metric`
            );
            const data = await response.json();

            this.loadingContainer.classList.remove("active");
            this.userInfoContainer.classList.add("active");

            this.renderWeatherInfo(data);
        } catch (err) {
            this.loadingContainer.classList.remove("active");
            alert("City not found!");
            console.error(err);
        }
    }

    renderWeatherInfo(weatherInfo) {
        const cityName = document.querySelector("[data-cityName]");
        const countryIcon = document.querySelector("[data-countryIcon]");
        const weatherDesc = document.querySelector("[data-weatherDesc]");
        const weatherIcon = document.querySelector("[data-weatherIcon]");
        const temp = document.querySelector("[data-temp]");
        const windspeed = document.querySelector("[data-windspeed]");
        const humidity = document.querySelector("[data-humidity]");
        const cloudiness = document.querySelector("[data-cloudiness]");
        const pressure = document.querySelector("[data-pressure]");
        const visibility = document.querySelector("[data-visibility]");
        const sunrise = document.querySelector("[data-sunrise]");
        const sunset = document.querySelector("[data-sunset]");

        // Render data
        cityName.innerText = weatherInfo?.name;
        countryIcon.src = `https://flagcdn.com/144x108/${weatherInfo?.sys?.country.toLowerCase()}.png`;
        weatherDesc.innerText = weatherInfo?.weather?.[0]?.description;
        weatherIcon.src = `http://openweathermap.org/img/w/${weatherInfo?.weather?.[0]?.icon}.png`;
        temp.innerText = `${weatherInfo?.main?.temp}°C`;
        windspeed.innerText = `${weatherInfo?.wind?.speed} m/s`;
        humidity.innerText = `${weatherInfo?.main?.humidity}%`;
        cloudiness.innerText = `${weatherInfo?.clouds?.all}%`;
        pressure.innerText = `${weatherInfo?.main?.pressure} hPa`;
        visibility.innerText = `${weatherInfo?.visibility / 1000} km`; // convert meters to km

        // Convert sunrise/sunset from UNIX timestamp to human-readable
        sunrise.innerText = this.formatTime(weatherInfo?.sys?.sunrise, weatherInfo?.timezone);
        sunset.innerText = this.formatTime(weatherInfo?.sys?.sunset, weatherInfo?.timezone);
    }

    formatTime(unixTime, timezoneOffset) {
        if (!unixTime) return "N/A";
        const date = new Date((unixTime + timezoneOffset) * 1000);
        return date.toUTCString().slice(-12, -4); // HH:MM:SS format
    }

    getLocation() {
        this.loadingContainer.classList.add("active");
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => this.showPosition(position),
                (error) => this.showError(error)
            );
        } else {
            alert("Geolocation not supported by this browser");
        }
    }

    showPosition(position) {
        const userCoordinates = {
            lat: position.coords.latitude,
            long: position.coords.longitude,
        };
        sessionStorage.setItem("user_coordinates", JSON.stringify(userCoordinates));
        this.fetchUserWeatherInfo(userCoordinates);
    }

    showError(error) {
        console.log("❌ Geolocation error:", error);
        switch (error.code) {
            case error.PERMISSION_DENIED:
                alert("User denied the request for Geolocation.");
                break;
            case error.POSITION_UNAVAILABLE:
                alert("Location information is unavailable.");
                break;
            case error.TIMEOUT:
                alert("The request to get user location timed out.");
                break;
            case error.UNKNOWN_ERROR:
                alert("An unknown error occurred.");
                break;
        }
        this.loadingContainer.classList.remove("active");
    }

    handleSearch(e) {
        e.preventDefault();
        const cityName = this.searchInput.value.trim();
        if (cityName === "") return;
        this.fetchSearchWeatherInfo(cityName);
    }
}

// Initialize the app
const weatherApp = new WeatherApp("168771779c71f3d64106d8a88376808a");
