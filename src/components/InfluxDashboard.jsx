// src/components/InfluxDashboard.jsx
import React, { useState, useEffect } from "react";
import influxService from "../services/influxService";
import "./InfluxDashboard.css";

const InfluxDashboard = () => {
  const [deviceId, setDeviceId] = useState("ESP32");
  const [latestData, setLatestData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [apiStatus, setApiStatus] = useState("checking");
  const [humidity, setHumidity] = useState(null);
  const [temperature, setTemperature] = useState(null);
  const [units, setUnits] = useState(null);

  // Constants
  const UNIT_WEIGHT = 50; // kg per unit

  // Check API health on mount
  useEffect(() => {
    checkApiHealth();
  }, []);

  // Fetch latest data on component mount and device change
  useEffect(() => {
    if (apiStatus === "connected") {
      fetchLatestData();
      fetchLatestHumidity();
      fetchLatestTemperature();
      fetchUnits();
      // Auto-refresh every 5 seconds
      const interval = setInterval(() => {
        fetchLatestData();
        fetchLatestHumidity();
        fetchLatestTemperature();
        fetchUnits();
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [deviceId, apiStatus]);

  // Check API health
  const checkApiHealth = async () => {
    try {
      await influxService.checkHealth();
      setApiStatus("connected");
    } catch (err) {
      setApiStatus("disconnected");
      setError(
        "Cannot connect to backend API. Please make sure the server is running."
      );
    }
  };

  // Fetch latest reading
  const fetchLatestData = async () => {
    try {
      const result = await influxService.getLatestReading(deviceId);
      setLatestData(result.data);
    } catch (err) {
      console.error("Error fetching latest data:", err);
    }
  };

  // Fetch latest humidity
  const fetchLatestHumidity = async () => {
    try {
      const result = await influxService.getLatestHumidity(deviceId);
      setHumidity(result.data);
    } catch (err) {
      console.error("Error fetching humidity:", err);
    }
  };

  // Fetch latest temperature
  const fetchLatestTemperature = async () => {
    try {
      const result = await influxService.getLatestTemperature(deviceId);
      setTemperature(result.data);
    } catch (err) {
      console.error("Error fetching temperature:", err);
    }
  };

  // Fetch units count
  const fetchUnits = async () => {
    try {
      const result = await influxService.getUnits(deviceId);
      setUnits(result.data);
    } catch (err) {
      console.error("Error fetching units:", err);
    }
  };

  return (
    <div className="influx-dashboard">
      <div className="dashboard-header">
        <h1>🏥 Blood Storage - InfluxDB Dashboard</h1>
        <div className={`api-status ${apiStatus}`}>
          <span className="status-indicator"></span>
          {apiStatus === "connected"
            ? "Connected"
            : apiStatus === "checking"
            ? "Checking..."
            : "Disconnected"}
        </div>
      </div>

      {/* Alert Messages */}
      {error && (
        <div className="alert alert-error">
          <span className="alert-icon">⚠️</span>
          {error}
          <button className="alert-close" onClick={() => setError(null)}>
            ×
          </button>
        </div>
      )}

      {/* Low Inventory Alert */}
      {units && units.units <= 1 && (
        <div className="alert alert-warning">
          <span className="alert-icon">🚨</span>
          <strong>LOW BLOOD INVENTORY ALERT!</strong>
          <p>
            Only {units.units} unit(s) remaining. Weight:{" "}
            {units.weight.toFixed(2)} kg
          </p>
        </div>
      )}

      <div className="dashboard-grid">
        {/* Weight Card */}
        <div className="card weight-card">
          <h2>⚖️ Weight</h2>
          {latestData ? (
            <div className="latest-data">
              <div className="data-item">
                <span className="label">Weight:</span>
                <span className="value">{latestData.weight.toFixed(2)} kg</span>
              </div>
              <div className="data-item">
                <span className="label">Sensor:</span>
                <span className="value">{latestData.sensorType}</span>
              </div>
              <div className="data-item">
                <span className="label">Time:</span>
                <span className="value">
                  {new Date(latestData.time).toLocaleString()}
                </span>
              </div>
            </div>
          ) : (
            <div className="no-data">
              <p>No data available</p>
            </div>
          )}
        </div>

        {/* Units Card */}
        <div className="card units-card">
          <h2>🩸 Blood Units</h2>
          {units ? (
            <div className="latest-data">
              <div className="data-item">
                <span className="label">Units:</span>
                <span className="value">{units.units}</span>
              </div>
              <div className="data-item">
                <span className="label">Weight:</span>
                <span className="value">{units.weight.toFixed(2)} kg</span>
              </div>
              <div className="data-item">
                <span className="label">Status:</span>
                <span
                  className={`value ${
                    units.units <= 1 ? "critical" : "normal"
                  }`}
                >
                  {units.units <= 1 ? "⚠️ Critical" : "✓ Normal"}
                </span>
              </div>
            </div>
          ) : (
            <div className="no-data">
              <p>No data available</p>
            </div>
          )}
        </div>

        {/* Humidity Card */}
        <div className="card humidity-card">
          <h2>💧 Humidity</h2>
          {humidity ? (
            <div className="latest-data">
              <div className="data-item">
                <span className="label">Humidity:</span>
                <span className="value">{humidity.humidity.toFixed(1)}%</span>
              </div>
              <div className="data-item">
                <span className="label">Time:</span>
                <span className="value">
                  {new Date(humidity.time).toLocaleString()}
                </span>
              </div>
            </div>
          ) : (
            <div className="no-data">
              <p>No data available</p>
            </div>
          )}
        </div>

        {/* Temperature Card */}
        <div className="card temperature-card">
          <h2>🌡️ Temperature</h2>
          {temperature ? (
            <div className="latest-data">
              <div className="data-item">
                <span className="label">Temperature:</span>
                <span className="value">
                  {temperature.temperature.toFixed(1)}°C
                </span>
              </div>
              <div className="data-item">
                <span className="label">Time:</span>
                <span className="value">
                  {new Date(temperature.time).toLocaleString()}
                </span>
              </div>
            </div>
          ) : (
            <div className="no-data">
              <p>No data available</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InfluxDashboard;
