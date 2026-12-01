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
    return this.request(API_BASE_URL);
  }

  async createLocation(location) {
    return this.request(API_BASE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(location),
    });
  }

  async updateLocation(id, location) {
    return this.request(`${API_BASE_URL}/${encodeURIComponent(id)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(location),
    });
  }
}

export default LocationRepository;
