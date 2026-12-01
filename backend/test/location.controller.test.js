import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  getLocations,
  updateLocations,
} from "../src/controller/location.controller.js";

const mocks = vi.hoisted(() => ({
  find: vi.fn(),
  findByIdAndUpdate: vi.fn(),
}));

vi.mock("../src/model/location.model.js", () => ({
  default: mocks,
}));

const response = () => ({
  status: vi.fn().mockReturnThis(),
  json: vi.fn().mockReturnThis(),
});

beforeEach(() => {
  vi.clearAllMocks();
});

describe("location controller", () => {
  it("returns locations successfully", async () => {
    const locations = [{ name: "Southcenter", hours: [] }];
    mocks.find.mockResolvedValue(locations);
    const res = response();

    await getLocations(null, res);

    expect(res.json).toHaveBeenCalledWith(locations);
  });

  it("updates a location and returns the saved document", async () => {
    const location = { _id: "location-1", name: "Southcenter", hours: [] };
    mocks.findByIdAndUpdate.mockResolvedValue(location);
    const res = response();

    await updateLocations(
      { params: { id: "location-1" }, body: { hours: [] } },
      res,
    );

    expect(mocks.findByIdAndUpdate).toHaveBeenCalledWith(
      "location-1",
      { hours: [] },
      { new: true, runValidators: true },
    );
    expect(res.json).toHaveBeenCalledWith(location);
  });

  it("returns 404 when the location does not exist", async () => {
    mocks.findByIdAndUpdate.mockResolvedValue(null);
    const res = response();

    await updateLocations(
      { params: { id: "missing-location" }, body: { hours: [] } },
      res,
    );

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: "Location not found." });
  });
});
