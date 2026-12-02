import { useState } from "react";

type Page = "home" | "location" | "warning" | "forecast" | "map" | "menu" | "info";
type IconName =
  | "pin"
  | "warning"
  | "chevron"
  | "back"
  | "cloud"
  | "sun"
  | "rain"
  | "check"
  | "locate";

function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    pin: (
      <>
        <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.7" />
      </>
    ),
    warning: (
      <>
        <path d="m12 3 10 18H2L12 3Z" />
        <path d="M12 9v5m0 3h.01" />
      </>
    ),
    chevron: <path d="m9 5 7 7-7 7" />,
    back: <path d="m14 5-7 7 7 7M7 12h14" />,
    cloud: <path d="M6 18a5 5 0 0 1-1-9.9A7 7 0 0 1 18.4 8 5 5 0 0 1 18 18Z" />,
    sun: (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 1v2m0 18v2M1 12h2m18 0h2M4.2 4.2l1.4 1.4m12.8 12.8 1.4 1.4m0-15.6-1.4 1.4M5.6 18.4l-1.4 1.4" />
      </>
    ),
    rain: (
      <>
        <path d="M6 15a4 4 0 0 1-1-7.9A6 6 0 0 1 17 6a4.5 4.5 0 0 1 1 9Z" />
        <path d="m7 19-1 3m7-3-1 3m7-3-1 3" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    locate: (
      <>
        <circle cx="12" cy="12" r="7" />
        <circle cx="12" cy="12" r="2" />
        <path d="M12 1v4m0 14v4M1 12h4m14 0h4" />
      </>
    ),
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

const layers = ["Rain", "Wind", "Heat", "Satellite"];
const hours = ["Now", "3 PM", "4 PM", "5 PM", "6 PM"];
const temperatures = [33, 32, 31, 30, 29];
const outlook = [
  { day: "Today", high: 32, low: 24, rain: "Rain 60%", icon: "rain" as IconName },
  { day: "Fri", high: 32, low: 24, rain: "Rain 30%", icon: "cloud" as IconName },
  { day: "Sat", high: 32, low: 23, rain: "Rain 20%", icon: "cloud" as IconName },
  { day: "Sun", high: 32, low: 23, rain: "No rain", icon: "sun" as IconName },
  { day: "Mon", high: 32, low: 23, rain: "Rain 20%", icon: "cloud" as IconName },
];
const regions: Record<string, string[]> = {
  "Metro Manila": ["Port Area", "Science Garden", "NAIA"],
  Luzon: ["Baguio", "Laoag", "Legazpi"],
  Visayas: ["Cebu", "Iloilo", "Tacloban"],
  Mindanao: ["Davao", "Cagayan de Oro", "Zamboanga"],
};
const menuItems = [
  ["Forecast", "Today, hourly, 5-day"],
  ["Warnings & Cyclones", "Alerts, advisories, bulletins"],
  ["Flood & Dams", "Water levels, flood information"],
  ["Climate & Agriculture", "Monitoring, outlooks, agri-weather"],
  ["Learn & About", "Glossary, news, contact"],
  ["Professional Services", "Aviation, marine, engineering, data requests"],
];

export default function App() {
  const [page, setPage] = useState<Page>("home");
  const [returnPage, setReturnPage] = useState<Page>("home");
  const [location, setLocation] = useState("Port Area, Metro Manila");
  const [region, setRegion] = useState("Metro Manila");
  const [search, setSearch] = useState("");
  const [hour, setHour] = useState("Now");
  const [layer, setLayer] = useState("Rain");
  const [forecastTab, setForecastTab] = useState("Hourly");
  const [saved, setSaved] = useState(false);
  const [technical, setTechnical] = useState(false);
  const [toast, setToast] = useState("");
  const [info, setInfo] = useState("");
  const [zoom, setZoom] = useState(1);
  const go = (next: Page) => {
    setPage(next);
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 3500);
  };
  const chooseLocation = () => {
    setReturnPage(page);
    setSearch("");
    go("location");
  };
  const selectLocation = (place: string) => {
    const placeRegion =
      Object.entries(regions).find(([, stations]) => stations.includes(place))?.[0] ??
      "Metro Manila";
    setLocation(place.includes(",") ? place : `${place}, ${placeRegion}`);
    go(returnPage);
  };
  const openInfo = (title: string) => {
    setInfo(title);
    go("info");
  };
  const share = async () => {
    const text = `PAGASA demo — Orange rainfall warning for ${location}. Heavy rain likely until 8:00 PM. Avoid flood-prone areas.`;
    try {
      if (navigator.share) await navigator.share({ title: "Rainfall warning", text });
      else {
        await navigator.clipboard.writeText(text);
        notify("Warning copied to clipboard");
      }
    } catch {
      notify("Sharing cancelled or unavailable. Please try again.");
    }
  };
  const layerTabs = () => (
    <div className="tabs map-tabs" role="tablist" aria-label="Weather map layer">
      {layers.map((item) => (
        <button
          key={item}
          role="tab"
          aria-selected={layer === item}
          className={layer === item ? "active" : ""}
          onClick={() => setLayer(item)}
        >
          {item}
        </button>
      ))}
    </div>
  );
  const map = (full = false) => (
    <div className={`map-image ${full ? "full-map" : ""} layer-${layer.toLowerCase()}`}>
      <img
        src={full ? "/assets/weather-map.png" : "/assets/weather-map-preview.png"}
        alt={`Illustrative ${layer.toLowerCase()} map of the selected area`}
        style={{ transform: `scale(${full ? zoom : 1})` }}
      />
      {layer !== "Rain" && (
        <span className="map-layer-label">
          {layer === "Wind"
            ? "E · 14 km/h"
            : layer === "Heat"
              ? "Heat index · 36°C"
              : "Cloud cover · 42%"}
        </span>
      )}
      {full && (
        <div className="map-zoom">
          <button
            aria-label="Zoom in"
            disabled={zoom >= 2}
            onClick={() => setZoom((v) => Math.min(2, v + 0.25))}
          >
            +
          </button>
          <button
            aria-label="Zoom out"
            disabled={zoom <= 1}
            onClick={() => setZoom((v) => Math.max(1, v - 0.25))}
          >
            −
          </button>
        </div>
      )}
    </div>
  );
  const warning = (detail = false) => (
    <section className="warning-panel">
      <div className="warning-copy">
        <Icon name="warning" size={25} />
        <div>
          <h2>Warning · Orange rainfall</h2>
          <p>
            {detail
              ? `${location} · Valid until 8:00 PM · Updated 2:00 PM`
              : "Heavy rain likely in your area until 8:00 PM"}
          </p>
        </div>
      </div>
      {!detail && (
        <button className="button orange" onClick={() => go("warning")}>
          Read advice
        </button>
      )}
    </section>
  );
  const titles: Record<Page, string> = {
    home: "PAGASA",
    location: "Choose location",
    warning: "Warning",
    forecast: "Forecast",
    map: "Weather map",
    menu: "Menu",
    info,
  };

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          {page !== "home" && page !== "menu" && (
            <button
              className="button outline back-button"
              onClick={() =>
                go(page === "location" ? returnPage : page === "info" ? "menu" : "home")
              }
            >
              <Icon name="back" size={17} />
              Back
            </button>
          )}
          <h1 className={page === "home" ? "brand" : ""}>{titles[page]}</h1>
          {(page === "home" || page === "menu") && (
            <button
              className="button outline menu-button"
              onClick={() => go(page === "menu" ? "home" : "menu")}
            >
              {page === "menu" ? "Close" : "Menu"}
              {page === "home" && (
                <span className="menu-lines">
                  <i />
                  <i />
                </span>
              )}
            </button>
          )}
        </div>
      </header>

      <main className={`main page-${page}`}>
        {page === "home" && (
          <>
            <div className="home-alert">{warning()}</div>
            <section className="card current-weather">
              <button className="location-selector" onClick={chooseLocation}>
                <Icon name="pin" />
                <span>{location}</span>
                <span className="change-link">Change</span>
              </button>
              <div className="temperature-row">
                <div className="temperature">
                  33°<span>C</span>
                </div>
                <div className="conditions">
                  <h2>Partly cloudy</h2>
                  <p>
                    Observed now at Science
                    <br className="desktop-break" /> Garden station
                  </p>
                </div>
              </div>
              <p className="weather-meta">
                Rain: 0 mm (no rain) <span>·</span> Wind: 14 km/h E <span>·</span> Updated 2:11 PM
              </p>
            </section>
            <section className="card forecast-preview">
              <div className="section-heading">
                <h2>Forecast</h2>
                <span>Updated 2:00 PM</span>
              </div>
              <div className="tabs hour-tabs" role="tablist" aria-label="Hourly forecast">
                {hours.map((item, i) => (
                  <button
                    role="tab"
                    aria-selected={hour === item}
                    className={hour === item ? "active" : ""}
                    key={item}
                    onClick={() => setHour(item)}
                  >
                    {item}
                    {hour !== "Now" && <small>{temperatures[i]}°</small>}
                  </button>
                ))}
              </div>
              <p className="forecast-caption">5-day · Forecast high / low</p>
              <div className="day-preview">
                {["Thu", "Fri", "Sat", "Sun", "Mon"].map((day, i) => (
                  <button
                    key={day}
                    onClick={() => {
                      setForecastTab("5-day");
                      go("forecast");
                    }}
                  >
                    <span>{day}</span>
                    <strong>32/{i < 2 ? 24 : 23}</strong>
                  </button>
                ))}
              </div>
              <button className="button primary" onClick={() => go("forecast")}>
                See full forecast
              </button>
            </section>
            <section className="card map-preview">
              <div className="section-heading">
                <h2>Weather map</h2>
                <button className="text-button expand-map" onClick={() => go("map")}>
                  Explore map <Icon name="chevron" size={15} />
                </button>
              </div>
              <button
                className="map-open"
                aria-label="Open full weather map"
                onClick={() => go("map")}
              >
                {map()}
              </button>
              {layerTabs()}
            </section>
            <footer className="app-footer">
              <span className="live-dot" /> Front-end demo · Sample weather data{" "}
              <span className="footer-credit">
                Philippine Atmospheric, Geophysical and Astronomical Services Administration
              </span>
            </footer>
          </>
        )}

        {page === "location" && (
          <>
            <section className="selection-panel">
              <p>Selected now</p>
              <h2>{location}</h2>
            </section>
            <button
              className="button outline"
              onClick={() => {
                selectLocation("Science Garden, Metro Manila");
                notify("Using the nearest sample weather station");
              }}
            >
              <Icon name="locate" />
              Use my location
            </button>
            <div className="field">
              <label htmlFor="place-search">Search a city or place</label>
              <input
                id="place-search"
                type="search"
                placeholder="e.g. Marikina, Cebu, Davao"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            {!search && (
              <>
                <div className="field">
                  <h3>Saved places</h3>
                  <div className="two-buttons">
                    <button
                      className="button outline"
                      onClick={() => selectLocation("Marikina, Metro Manila")}
                    >
                      Home · Marikina
                    </button>
                    <button
                      className="button outline"
                      onClick={() => selectLocation("Sta. Mesa, Metro Manila")}
                    >
                      School · Sta. Mesa
                    </button>
                  </div>
                </div>
                <div className="field">
                  <h3>Stations by region</h3>
                  <div className="tabs region-tabs" role="tablist" aria-label="Region">
                    {Object.keys(regions).map((item) => (
                      <button
                        key={item}
                        role="tab"
                        aria-selected={region === item}
                        className={region === item ? "active" : ""}
                        onClick={() => setRegion(item)}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
            <section className="card station-list">
              {(search
                ? Object.values(regions)
                    .flat()
                    .concat(["Marikina", "Sta. Mesa"])
                    .filter((item) => item.toLowerCase().includes(search.toLowerCase()))
                : regions[region]
              ).map((station, i) => (
                <button key={station} onClick={() => selectLocation(station)}>
                  <strong>{station}</strong>
                  <span>
                    {location.startsWith(station) ? (
                      <b>Selected</b>
                    ) : !search && region === "Metro Manila" ? (
                      i === 1 ? (
                        "Nearest to you"
                      ) : (
                        "8 km"
                      )
                    ) : (
                      <Icon name="chevron" size={18} />
                    )}
                  </span>
                </button>
              ))}
              {search &&
                !Object.values(regions)
                  .flat()
                  .concat(["Marikina", "Sta. Mesa"])
                  .some((item) => item.toLowerCase().includes(search.toLowerCase())) && (
                  <p className="empty-state">
                    No sample stations found. Try Cebu, Davao, or Marikina.
                  </p>
                )}
            </section>
            <div className="location-map">
              {map()}
              <span className="station-dot dot-one" />
              <span className="station-dot dot-two" />
              <span className="station-dot dot-three" />
            </div>
          </>
        )}

        {page === "warning" && (
          <>
            {warning(true)}
            <section className="card prose">
              <h2>What this means</h2>
              <p>
                Heavy to intense rain is expected within 2 hours. Flooding is possible in{" "}
                <button
                  className="definition"
                  onClick={() =>
                    notify(
                      "Low-lying areas: places at a lower elevation where rainwater can collect.",
                    )
                  }
                >
                  low-lying areas.
                </button>
              </p>
            </section>
            <section className="card prose">
              <h2>What to do</h2>
              <ol>
                <li>Avoid flood-prone roads and low areas.</li>
                <li>Charge your phone and prepare a go-bag.</li>
                <li>Follow local DRRM advisories.</li>
              </ol>
            </section>
            <div className="two-buttons">
              <button
                className={`button outline ${saved ? "saved" : ""}`}
                onClick={() => {
                  setSaved(!saved);
                  notify(
                    saved ? "Alert removed from saved alerts" : "Alert saved for this session",
                  );
                }}
              >
                {saved && <Icon name="check" size={19} />}
                {saved ? "Alert saved" : "Save alert"}
              </button>
              <button className="button outline" onClick={share}>
                Share
              </button>
            </div>
            <button
              className="button outline disclosure"
              aria-expanded={technical}
              onClick={() => setTechnical(!technical)}
            >
              <span>Technical details</span>
              <span>{technical ? "Hide" : "Show"}</span>
            </button>
            {technical && (
              <section className="card prose technical">
                <h2>Orange rainfall advisory</h2>
                <p>
                  Rainfall of 15–30 mm within one hour is possible. Flooding is threatening in
                  low-lying areas and near river channels.
                </p>
                <dl>
                  <div>
                    <dt>Issued</dt>
                    <dd>2:00 PM</dd>
                  </div>
                  <div>
                    <dt>Valid until</dt>
                    <dd>8:00 PM</dd>
                  </div>
                  <div>
                    <dt>Area</dt>
                    <dd>{location}</dd>
                  </div>
                </dl>
                <p className="muted">
                  Illustrative advisory. Refer to official PAGASA channels for current warnings.
                </p>
              </section>
            )}
            <p className="help-text">
              Underlined terms open a short definition. Full list in the{" "}
              <button className="text-button" onClick={() => openInfo("Learn & About")}>
                glossary.
              </button>
            </p>
          </>
        )}

        {page === "forecast" && (
          <>
            <section className="selection-panel location-summary">
              <div>
                <p>Location</p>
                <h2>{location}</h2>
              </div>
              <button className="button outline" onClick={chooseLocation}>
                Change
              </button>
            </section>
            <div className="tabs" role="tablist" aria-label="Forecast period">
              {["Hourly", "5-day"].map((tab) => (
                <button
                  key={tab}
                  role="tab"
                  aria-selected={forecastTab === tab}
                  className={forecastTab === tab ? "active" : ""}
                  onClick={() => setForecastTab(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>
            {forecastTab === "Hourly" && (
              <section className="card chart-card">
                <h2>Hourly forecast</h2>
                <p className="muted">Forecast · Updated 2:00 PM</p>
                <svg
                  className="forecast-chart"
                  viewBox="0 0 400 175"
                  role="img"
                  aria-label="Temperature gradually falls from 33 to 25 degrees overnight, with rain peaking at 6 PM."
                >
                  <path d="M0 135H400" stroke="#d4dfe8" />
                  {[38, 62, 75, 48, 20].map((h, i) => (
                    <rect
                      key={i}
                      x={25 + i * 49}
                      y={135 - h}
                      width="27"
                      height={h}
                      fill="#a9cdeb"
                    />
                  ))}
                  <path
                    d="m12 48 73-5 75 8 75 16 74 17 79 10"
                    stroke="#b45309"
                    strokeWidth="3.5"
                    fill="none"
                  />
                  <path
                    d="m12 117 73-7 75 4 75-10 74 5 79-3"
                    stroke="#113e6c"
                    strokeWidth="2.5"
                    strokeDasharray="6 5"
                    fill="none"
                  />
                  {["Now", "6 PM", "12 AM", "6 AM"].map((t, i) => (
                    <text key={t} x={i * 111} y="169" fill="#53677d" fontSize="13">
                      {t}
                    </text>
                  ))}
                </svg>
                <div className="chart-legend">
                  <span>
                    <i className="temp-key" />
                    Temperature
                  </span>
                  <span>
                    <i className="rain-key" />
                    Rain
                  </span>
                  <span>
                    <i className="wind-key" />
                    Wind
                  </span>
                </div>
              </section>
            )}
            <section className="card outlook-card">
              <h2>5-day outlook</h2>
              <p className="muted">Forecast high / low · chance of rain</p>
              <div className="outlook-list">
                {outlook.slice(0, forecastTab === "Hourly" ? 4 : 5).map((day) => (
                  <div key={day.day}>
                    <strong>{day.day}</strong>
                    <Icon name={day.icon} size={27} />
                    <span>
                      {day.high}° / {day.low}°
                    </span>
                    <span className="rain-chance">{day.rain}</span>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {page === "map" && (
          <>
            {layerTabs()}
            {map(true)}
            <section className="card map-legend">
              <p className="muted">
                {layer === "Rain"
                  ? "Rain intensity (mm/hr)"
                  : layer === "Wind"
                    ? "Wind speed (km/h)"
                    : layer === "Heat"
                      ? "Heat index (°C)"
                      : "Cloud cover (%)"}
              </p>
              <div>
                {(layer === "Rain"
                  ? ["Light", "Moderate", "Heavy", "Intense"]
                  : layer === "Wind"
                    ? ["0–10", "10–20", "20–40", "40+"]
                    : layer === "Heat"
                      ? ["<27", "27–32", "33–41", "42+"]
                      : ["Clear", "Scattered", "Broken", "Overcast"]
                ).map((item, i) => (
                  <span key={item} className={`intensity intensity-${i}`}>
                    {item}
                  </span>
                ))}
              </div>
            </section>
            <section className="warning-panel map-warning">
              <Icon name="warning" size={25} />
              <div>
                <h2>1 active warning in view</h2>
                <p>Radar updated 2:10 PM</p>
              </div>
              <button className="button outline" onClick={() => go("warning")}>
                View
              </button>
            </section>
            <p className="help-text">Illustrative map · Sample data, not live radar</p>
          </>
        )}

        {page === "menu" && (
          <nav className="menu-list" aria-label="Main navigation">
            {menuItems.map(([title, subtitle], i) => (
              <button
                className={`card menu-card ${i === 5 ? "professional" : ""}`}
                key={title}
                onClick={() =>
                  i === 0 ? go("forecast") : i === 1 ? go("warning") : openInfo(title)
                }
              >
                <div>
                  <h2>{title}</h2>
                  <p>{subtitle}</p>
                </div>
                <Icon name="chevron" size={21} />
              </button>
            ))}
          </nav>
        )}

        {page === "info" && (
          <section className="card prose info-card">
            <h2>{info}</h2>
            {info === "Learn & About" ? (
              <>
                <p>Understanding the weather helps you stay prepared.</p>
                <h3>Rainfall warning levels</h3>
                <dl>
                  <div>
                    <dt>Yellow</dt>
                    <dd>Flooding is possible. Monitor weather updates.</dd>
                  </div>
                  <div>
                    <dt>Orange</dt>
                    <dd>Flooding is threatening. Be prepared.</dd>
                  </div>
                  <div>
                    <dt>Red</dt>
                    <dd>Serious flooding is expected. Take action.</dd>
                  </div>
                </dl>
                <h3>Low-lying areas</h3>
                <p>Places at a lower elevation where rainwater can collect.</p>
                <h3>About this app</h3>
                <p>
                  A front-end PAGASA mobile concept. All weather, maps, locations, and advisories
                  use sample data.
                </p>
              </>
            ) : info === "Flood & Dams" ? (
              <>
                <p>
                  Monitor local water levels and follow your local disaster risk reduction and
                  management office for flood advisories.
                </p>
                <div className="sample-notice">
                  No live water-level data is connected in this demo.
                </div>
                <h3>Stay flood-ready</h3>
                <ul>
                  <li>Avoid crossing flooded roads.</li>
                  <li>Move important belongings to higher ground.</li>
                  <li>Know your nearest evacuation center.</li>
                </ul>
              </>
            ) : info === "Climate & Agriculture" ? (
              <>
                <p>Weather-aware planning for communities and agriculture.</p>
                <h3>Seasonal outlook</h3>
                <p>
                  Monitor rainfall patterns, prepare drainage channels, and protect crops before
                  heavy rain.
                </p>
                <div className="sample-notice">
                  Seasonal monitoring and agri-weather feeds are not connected in this front-end
                  demo.
                </div>
              </>
            ) : (
              <>
                <p>
                  PAGASA provides specialized weather information for aviation, marine operations,
                  engineering, and research.
                </p>
                <h3>Available services</h3>
                <ul>
                  <li>Aviation weather information</li>
                  <li>Marine weather forecasts</li>
                  <li>Climatological data requests</li>
                  <li>Engineering and research support</li>
                </ul>
                <div className="sample-notice">
                  This demo does not submit service or data requests.
                </div>
              </>
            )}
            <button className="button primary" onClick={() => go("home")}>
              Back to weather
            </button>
          </section>
        )}
      </main>
      {toast && (
        <div className="toast" role="status">
          <Icon name="check" size={19} />
          {toast}
          <button aria-label="Dismiss notification" onClick={() => setToast("")}>
            ×
          </button>
        </div>
      )}
    </div>
  );
}
