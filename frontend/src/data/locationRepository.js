import { getCachedRequest, invalidateCachedRequests } from "./requestCache";

const API_BASE_URL = "/api/locations";

class LocationRepository {
  async request(url, options) {
    const response = await fetch(url, options);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || `Request failed with status ${response.status}`,
      );
    }

    return data;
  }

  async getAllLocations() {
    return getCachedRequest("locations:list", () =>
      this.request(API_BASE_URL),
    );
  }

  async createLocation(location) {
    const result = await this.request(API_BASE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(location),
    });
    invalidateCachedRequests("locations:");
    return result;
  }

  async updateLocation(id, location) {
    const result = await this.request(
      `${API_BASE_URL}/${encodeURIComponent(id)}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(location),
      },
    );
    invalidateCachedRequests("locations:");
    return result;
  }
}

export default LocationRepository;
