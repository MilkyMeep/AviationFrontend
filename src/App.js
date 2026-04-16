import React, { useEffect, useState } from "react";
import "./App.css";

const API = "http://54.166.129.233:8080";

function App() {
  const [flights, setFlights] = useState([]);
  const [airports, setAirports] = useState([]);
  const [airlines, setAirlines] = useState([]);
  const [gates, setGates] = useState([]);

  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  const [form, setForm] = useState({
    flightNumber: "",
    status: "ON_TIME",
    airportId: "",
    airlineId: "",
    gateId: "",
    departureTime: "",
    arrivalTime: ""
  });

  const headers = {
    Authorization: "Basic " + btoa("admin:password"),
    "Content-Type": "application/json"
  };

  // 🔥 SAFE FETCH (WILL NEVER STALL)
  useEffect(() => {
    const fetchData = async () => {
      try {
        const flightsRes = await fetch(API + "/flights", { headers });
        const airportsRes = await fetch(API + "/airports", { headers });
        const airlinesRes = await fetch(API + "/airlines", { headers });
        const gatesRes = await fetch(API + "/gates", { headers });

        console.log("Flights status:", flightsRes.status);

        const flightsData = await flightsRes.json();
        const airportsData = await airportsRes.json();
        const airlinesData = await airlinesRes.json();
        const gatesData = await gatesRes.json();

        setFlights(flightsData);
        setAirports(airportsData);
        setAirlines(airlinesData);
        setGates(gatesData);

      } catch (err) {
        console.error("FETCH FAILED:", err);
      } finally {
        setLoading(false); // ✅ ALWAYS STOPS LOADING
      }
    };

    fetchData();

    // 🔄 auto-refresh flights every 5 seconds
    const interval = setInterval(async () => {
      try {
        const res = await fetch(API + "/flights", { headers });
        const data = await res.json();
        setFlights(data);
      } catch (e) {
        console.error("Refresh failed", e);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const addFlight = async () => {
    try {
      await fetch(API + "/flights", {
        method: "POST",
        headers,
        body: JSON.stringify({
          flightNumber: form.flightNumber,
          status: form.status,
          airport: form.airportId ? { id: parseInt(form.airportId) } : null,
          airline: form.airlineId ? { id: parseInt(form.airlineId) } : null,
          gate: form.gateId ? { id: parseInt(form.gateId) } : null,
          departureTime: form.departureTime || null,
          arrivalTime: form.arrivalTime || null
        })
      });

      const res = await fetch(API + "/flights", { headers });
      const data = await res.json();
      setFlights(data);

    } catch (err) {
      console.error("Add failed", err);
    }
  };

  const deleteFlight = async (id) => {
    try {
      await fetch(API + "/flights/" + id, {
        method: "DELETE",
        headers
      });

      const res = await fetch(API + "/flights", { headers });
      const data = await res.json();
      setFlights(data);

    } catch (err) {
      console.error("Delete failed", err);
    }
  };

  const departures = flights.filter(f => f.departureTime);
  const arrivals = flights.filter(f => f.arrivalTime);

  if (loading) {
    return <h2 style={{ textAlign: "center" }}>Loading flights...</h2>;
  }

  return (
    <div className={darkMode ? "dark app" : "app"}>
      <header>
        <h1>✈️ Flights Dashboard</h1>
        <button onClick={() => setDarkMode(!darkMode)}>
          {darkMode ? "☀ Light" : "🌙 Dark"}
        </button>
      </header>

      {/* FORM */}
      <div className="card">
        <h2>Add Flight</h2>

        <input
          placeholder="Flight Number"
          onChange={e => setForm({ ...form, flightNumber: e.target.value })}
        />

        <select onChange={e => setForm({ ...form, status: e.target.value })}>
          <option>ON_TIME</option>
          <option>DELAYED</option>
          <option>CANCELLED</option>
        </select>

        <select onChange={e => setForm({ ...form, airportId: e.target.value })}>
          <option value="">Select Airport</option>
          {airports.map(a => (
            <option key={a.id} value={a.id}>
              {a.name || "Unknown"}
            </option>
          ))}
        </select>

        <select onChange={e => setForm({ ...form, airlineId: e.target.value })}>
          <option value="">Select Airline</option>
          {airlines.map(a => (
            <option key={a.id} value={a.id}>
              {a.name || "Unknown"}
            </option>
          ))}
        </select>

        <select onChange={e => setForm({ ...form, gateId: e.target.value })}>
          <option value="">Select Gate</option>
          {gates.map(g => (
            <option key={g.id} value={g.id}>
              {g.gateNumber || "Unknown"}
            </option>
          ))}
        </select>

        <input type="datetime-local"
          onChange={e => setForm({ ...form, departureTime: e.target.value })}
        />

        <input type="datetime-local"
          onChange={e => setForm({ ...form, arrivalTime: e.target.value })}
        />

        <button onClick={addFlight}>Add Flight</button>
      </div>

      {/* DEPARTURES */}
      <h2>🛫 Departures</h2>
      {departures.length === 0 ? (
        <p className="empty">No departures</p>
      ) : (
        <div className="grid">
          {departures.map(f => (
            <div key={f.id} className="flight">
              <h3>{f.flightNumber}</h3>

              <span className={`badge ${f.status}`}>
                {f.status === "ON_TIME" && "🟢 On Time"}
                {f.status === "DELAYED" && "🟡 Delayed"}
                {f.status === "CANCELLED" && "🔴 Cancelled"}
              </span>

              <p>Airport: {f.airport?.name || "N/A"}</p>
              <p>Airline: {f.airline?.name || "N/A"}</p>
              <p>Gate: {f.gate?.gateNumber || "N/A"}</p>
              <p>Departure: {f.departureTime || "N/A"}</p>

              <button onClick={() => deleteFlight(f.id)}>Delete</button>
            </div>
          ))}
        </div>
      )}

      {/* ARRIVALS */}
      <h2>🛬 Arrivals</h2>
      {arrivals.length === 0 ? (
        <p className="empty">No arrivals</p>
      ) : (
        <div className="grid">
          {arrivals.map(f => (
            <div key={f.id} className="flight">
              <h3>{f.flightNumber}</h3>

              <span className={`badge ${f.status}`}>
                {f.status === "ON_TIME" && "🟢 On Time"}
                {f.status === "DELAYED" && "🟡 Delayed"}
                {f.status === "CANCELLED" && "🔴 Cancelled"}
              </span>

              <p>Airport: {f.airport?.name || "N/A"}</p>
              <p>Airline: {f.airline?.name || "N/A"}</p>
              <p>Gate: {f.gate?.gateNumber || "N/A"}</p>
              <p>Arrival: {f.arrivalTime || "N/A"}</p>

              <button onClick={() => deleteFlight(f.id)}>Delete</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;