// src/services/influxService.js
import axios from "axios";

const API_BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000/api/influx";

class InfluxService {
  // Write LoadCell data
  async writeLoadCellData(deviceId, sensorType, weight) {
    try {
      const response = await axios.post(`${API_BASE_URL}/write-loadcell`, {
        deviceId,
        sensorType,
        weight,
      });
      return response.data;
    } catch (error) {
      console.error("Error writing data:", error);
      throw error.response?.data || error.message;
    }
  }

  // Query LoadCell data
  async queryLoadCellData(filters = {}) {
    try {
      const params = new URLSearchParams();

      if (filters.deviceId) params.append("deviceId", filters.deviceId);
      if (filters.sensorType) params.append("sensorType", filters.sensorType);
      if (filters.timeRange) params.append("timeRange", filters.timeRange);

      const response = await axios.get(
        `${API_BASE_URL}/query-loadcell?${params.toString()}`
      );
      return response.data;
    } catch (error) {
      console.error("Error querying data:", error);
      throw error.response?.data || error.message;
    }
  }

  // Get latest reading for a device
  async getLatestReading(deviceId) {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/latest-reading/${deviceId}`
      );
      return response.data;
    } catch (error) {
      console.error("Error getting latest reading:", error);
      throw error.response?.data || error.message;
    }
  }

  // Get statistics for a device
  async getDeviceStats(deviceId, timeRange = "24h") {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/stats/${deviceId}?timeRange=${timeRange}`
      );
      return response.data;
    } catch (error) {
      console.error("Error getting stats:", error);
      throw error.response?.data || error.message;
    }
  }

  // Get latest humidity reading
  async getLatestHumidity(deviceId) {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/latest-humidity/${deviceId}`
      );
      return response.data;
    } catch (error) {
      console.error("Error getting latest humidity:", error);
      throw error.response?.data || error.message;
    }
  }

  // Get latest temperature reading
  async getLatestTemperature(deviceId) {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/latest-temperature/${deviceId}`
      );
      return response.data;
    } catch (error) {
      console.error("Error getting latest temperature:", error);
      throw error.response?.data || error.message;
    }
  }

  // Get blood units count
  async getUnits(deviceId) {
    try {
      const response = await axios.get(`${API_BASE_URL}/units/${deviceId}`);
      return response.data;
    } catch (error) {
      console.error("Error getting units:", error);
      throw error.response?.data || error.message;
    }
  }

  // Check API health
  async checkHealth() {
    try {
      const response = await axios.get(`${API_BASE_URL}/health`);
      return response.data;
    } catch (error) {
      console.error("Error checking health:", error);
      throw error.response?.data || error.message;
    }
  }
}

export default new InfluxService();
