// Simple renderer + demo data
const state = {
  unit: 'celsius'
};

const demoHourly = {
  monday: [
    {time: '3 PM', temp: 18, icon: '☀️'}, {time: '4 PM', temp: 19, icon: '☀️'}, {time: '5 PM', temp: 20, icon: '☀️'},
    {time: '6 PM', temp: 19, icon: '☀️'}, {time: '7 PM', temp: 18, icon: '☀️'}
  ],
  tuesday: [
    {time: '3 PM', temp: 20, icon: '☀️'}, {time: '4 PM', temp: 20, icon: '☀️'}, {time: '5 PM', temp: 20, icon: '☀️'},
    {time: '6 PM', temp: 19, icon: '☀️'}, {time: '7 PM', temp: 18, icon: '☀️'}
  ],
  wednesday: [
    {time: '3 PM', temp: 21, icon: '☀️'}, {time: '4 PM', temp: 21, icon: '☀️'}, {time: '5 PM', temp: 22, icon: '☀️'},
    {time: '6 PM', temp: 21, icon: '☀️'}, {time: '7 PM', temp: 20, icon: '☀️'}
  ],
  thursday: [
    {time: '3 PM', temp: 24, icon: '☀️'}, {time: '4 PM', temp: 24, icon: '☀️'}, {time: '5 PM', temp: 23, icon: '⛅'},
    {time: '6 PM', temp: 22, icon: '☀️'}, {time: '7 PM', temp: 21, icon: '☀️'}
  ],
  friday: [
    {time: '3 PM', temp: 25, icon: '☀️'}, {time: '4 PM', temp: 24, icon: '☀️'}, {time: '5 PM', temp: 23, icon: '☀️'},
    {time: '6 PM', temp: 22, icon: '☀️'}, {time: '7 PM', temp: 21, icon: '☀️'}
  ],
  saturday: [
    {time: '3 PM', temp: 21, icon: '☀️'}, {time: '4 PM', temp: 21, icon: '☀️'}, {time: '5 PM', temp: 21, icon: '☀️'},
    {time: '6 PM', temp: 20, icon: '☀️'}, {time: '7 PM', temp: 19, icon: '☀️'}
  ],
  sunday: [
    {time: '3 PM', temp: 25, icon: '☀️'}, {time: '4 PM', temp: 24, icon: '☀️'}, {time: '5 PM', temp: 24, icon: '☀️'},
    {time: '6 PM', temp: 23, icon: '☀️'}, {time: '7 PM', temp: 22, icon: '☀️'}
  ]
};

function cToF(v){ return Math.round((v * 9/5) + 32); }
function formatTemp(v){ return state.unit === 'celsius' ? `${v}°` : `${cToF(v)}°F`; }

function renderCurrent(data){
  // data: {location, date, temp, feelsLike, humidity, wind, precipitation, icon}
  const loc = document.querySelector('.current-weather .location');
  const date = document.querySelector('.current-weather .date');
  const tempSpan = document.querySelector('.current-weather .temp span');
  // weather-info was moved out of the hero card to a row below; target the new row
  const weatherInfoValues = document.querySelectorAll('#weatherInfoRow .weather-info-item .value, .weather-info .value');

  loc.textContent = data.location;
  date.textContent = data.date;
  tempSpan.textContent = formatTemp(data.temp);

  // set weather-info values in order: Feels Like, Humidity, Wind, Precipitation
  if(weatherInfoValues && weatherInfoValues.length >=4){
    weatherInfoValues[0].textContent = formatTemp(data.feelsLike);
    weatherInfoValues[1].textContent = `${data.humidity}%`;
    weatherInfoValues[2].textContent = data.wind;
    weatherInfoValues[3].textContent = data.precipitation;
  }
}

function renderHourly(dayKey){
  dayKey = dayKey.toLowerCase();
  const list = document.querySelector('.hour-list');
  list.innerHTML = '';
  const arr = demoHourly[dayKey] || demoHourly['tuesday'];
  arr.forEach(h => {
    const el = document.createElement('div');
    el.className = 'hour';
    el.innerHTML = `<span class="time"><span class="icon">${h.icon}</span>${h.time}</span><span class="temp">${formatTemp(h.temp)}</span>`;
    list.appendChild(el);
  });
}

function renderDaily(){
  const container = document.getElementById('dailyForecast');
  // simple static demo daily cards
  const days = [
    {day:'Tue', hi:20, lo:14}, {day:'Wed', hi:21, lo:15}, {day:'Thu', hi:24, lo:14},
    {day:'Fri', hi:25, lo:13}, {day:'Sat', hi:21, lo:15}, {day:'Sun', hi:25, lo:16}, {day:'Mon', hi:24, lo:15}
  ];
  container.innerHTML = '';
  days.forEach(d => {
    const el = document.createElement('div');
    el.className = 'day-card';
    el.innerHTML = `<div class="day">${d.day}</div><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23E0E7FF'%3E%3Cpath d='M6.5 15a3.5 3.5 0 010-7h9a3.5 3.5 0 110 7h-9z'/%3E%3C/svg%3E" alt="icon" /><div class="temp-range">${d.hi}° ${d.lo}°</div>`;
    container.appendChild(el);
  });
}

// Wire controls
document.getElementById('daySelect').addEventListener('change', (e)=>{
  renderHourly(e.target.value);
});

document.getElementById('units').addEventListener('change', (e)=>{
  state.unit = e.target.value === 'fahrenheit' ? 'fahrenheit' : 'celsius';
  // re-render current using existing DOM values (simple approach: read temp text and convert)
  // For demo, re-render demo current
  initDemo();
});

document.getElementById('searchBtn').addEventListener('click', async () => {
  const city = document.getElementById('cityInput').value.trim();
  if(!city){
    // if empty, just show demo state
    return initDemo();
  }

  // Try geocoding + weather fetch; if it fails, fallback to demo
  try{
    const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}`);
    const geoData = await geoRes.json();
    if(!geoData.results || geoData.results.length===0) throw new Error('City not found');
    const { latitude, longitude, name, country } = geoData.results[0];
    const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&hourly=temperature_2m,weathercode&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto`);
    const data = await weatherRes.json();
    if(!data) throw new Error('Weather fetch failed');

    // render using returned data (simple mapping)
    const current = data.current_weather;
    renderCurrent({
      location: `${name}, ${country || ''}`,
      date: new Date().toLocaleDateString(undefined, { weekday:'long', month:'short', day:'numeric', year:'numeric'}),
      temp: Math.round(current.temperature),
      feelsLike: Math.round(current.temperature),
      humidity: data.hourly_relativehumidity_2m ? Math.round(data.hourly_relativehumidity_2m[0]) : 50,
      wind: `${current.windspeed} km/h`,
      precipitation: data.daily && data.daily.precipitation_sum ? `${data.daily.precipitation_sum[0]} mm` : '0 mm'
    });

    // hourly: pick next 8 hours
    const hourlyTimes = data.hourly.time || [];
    const hourlyTemps = data.hourly.temperature_2m || [];
    const list = document.querySelector('.hour-list');
    list.innerHTML = '';
    for(let i=0;i< Math.min(8, hourlyTimes.length); i++){
      const dt = new Date(hourlyTimes[i]);
      const hourLabel = dt.toLocaleTimeString([], {hour: 'numeric', hour12:true});
      const v = hourlyTemps[i];
      const el = document.createElement('div'); el.className='hour';
      el.innerHTML = `<span class="time">${hourLabel}</span><span class="temp">${formatTemp(Math.round(v))}</span>`;
      list.appendChild(el);
    }

    renderDaily();
  }catch(err){
    console.warn(err);
    alert('Could not fetch live data — showing demo');
    initDemo();
  }
});

// allow Enter key in input to trigger search
document.getElementById('cityInput').addEventListener('keydown', (e)=>{ if(e.key === 'Enter') document.getElementById('searchBtn').click(); });

function initDemo(){
  renderCurrent({ location: 'Berlin, Germany', date: 'Tuesday, Aug 5, 2025', temp:20, feelsLike:18, humidity:46, wind:'14 km/h', precipitation:'0 mm' });
  renderHourly('tuesday');
  renderDaily();
}
  document.addEventListener('DOMContentLoaded', () => {
    const cityInput = document.getElementById('cityInput');
    const searchBtn = document.getElementById('searchBtn');
    const currentWeather = document.getElementById('currentWeather');
    const hourlyForecast = document.getElementById('hourlyForecast');
    const dailyForecast = document.getElementById('dailyForecast');

    // Mock weather data
    const weatherData = {
      'Berlin': {
        temp: 20,
        feelsLike: 18,
        humidity: 46,
        wind: 14,
        precipitation: 0,
        hourly: [
          { time: '3 PM', temp: 20 },
          { time: '4 PM', temp: 20 },
          { time: '5 PM', temp: 20 },
          { time: '6 PM', temp: 19 },
          { time: '7 PM', temp: 18 }
        ],
        daily: [
          { day: 'Tue', high: 20, low: 14 },
          { day: 'Wed', high: 21, low: 15 },
          { day: 'Thu', high: 24, low: 14 }
        ]
      },
      'London': {
        temp: 18,
        feelsLike: 16,
        humidity: 72,
        wind: 18,
        precipitation: 30,
        hourly: [
          { time: '3 PM', temp: 18 },
          { time: '4 PM', temp: 17 },
          { time: '5 PM', temp: 17 },
          { time: '6 PM', temp: 16 },
          { time: '7 PM', temp: 16 }
        ],
        daily: [
          { day: 'Tue', high: 18, low: 12 },
          { day: 'Wed', high: 19, low: 13 },
          { day: 'Thu', high: 20, low: 14 }
        ]
      }
    };

    function updateWeatherDisplay(city) {
      if (weatherData[city]) {
        const data = weatherData[city];
      
        // Update current weather
        document.querySelector('.location').textContent = `${city}, Germany`;
        document.querySelector('.temp span').textContent = `${data.temp}°`;
      
        // Update weather info
        document.querySelector('[data-weather="feels-like"]').textContent = `${data.feelsLike}°`;
        document.querySelector('[data-weather="humidity"]').textContent = `${data.humidity}%`;
        document.querySelector('[data-weather="wind"]').textContent = `${data.wind} km/h`;
        document.querySelector('[data-weather="precipitation"]').textContent = `${data.precipitation} mm`;
      
        // Update hourly forecast
        const hourList = hourlyForecast.querySelector('.hour-list');
        hourList.innerHTML = data.hourly.map(hour => `
          <div class="hour">
            <span class="time">${hour.time}</span>
            <div class="hour-right">
              <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23FFA726'%3E%3Cpath d='M12 2.25a.75.75 0 01.75.75v2.25a.75.75 0 01-1.5 0V3a.75.75 0 01.75-.75zM7.5 12a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM18.894 6.166a.75.75 0 00-1.06-1.06l-1.591 1.59a.75.75 0 101.06 1.061l1.591-1.59zM21.75 12a.75.75 0 01-.75.75h-2.25a.75.75 0 010-1.5H21a.75.75 0 01.75.75zM17.834 18.894a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 10-1.061 1.06l1.59 1.591zM12 18a.75.75 0 01.75.75V21a.75.75 0 01-1.5 0v-2.25A.75.75 0 0112 18zM7.758 17.303a.75.75 0 00-1.061-1.06l-1.591 1.59a.75.75 0 001.06 1.061l1.591-1.59zM6 12a.75.75 0 01-.75.75H3a.75.75 0 010-1.5h2.25A.75.75 0 016 12zM6.697 7.757a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 00-1.061 1.06l1.59 1.591z'/%3E%3C/svg%3E" alt="sun" class="weather-icon" />
              <span class="temp">${hour.temp}°</span>
            </div>
          </div>
        `).join('');
      
        // Update daily forecast
        dailyForecast.innerHTML = data.daily.map(day => `
          <div class="day-card">
            <div class="day">${day.day}</div>
            <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23E0E7FF'%3E%3Cpath d='M6.5 15a3.5 3.5 0 010-7h9a3.5 3.5 0 110 7h-9z'/%3E%3C/svg%3E" alt="icon" />
            <div class="temp-range">${day.high}° ${day.low}°</div>
          </div>
        `).join('');
      }
    }

    // Search functionality
    searchBtn.addEventListener('click', () => {
      const city = cityInput.value.trim();
      if (city) {
        updateWeatherDisplay(city);
      }
    });

    cityInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        const city = cityInput.value.trim();
        if (city) {
          updateWeatherDisplay(city);
        }
      }
    });

    // Initial display
    updateWeatherDisplay('Berlin');
  });

// initialize
initDemo();

