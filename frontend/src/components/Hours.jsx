import { useState, useEffect } from "react";
import LocationRepository from "../data/locationRepository";
import Loading from "../components/Loading";
import Error from "../components/Error";

const locationRepo = new LocationRepository();
const dayLabels = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const formatTime = (time) => {
  const [hour, minute] = time.split(":").map(Number);
  return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${
    hour < 12 ? "AM" : "PM"
  }`;
};

function Hours() {
  const [locations, setLocations] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    const fetchData = async () => {
      setLoading(true);
      setError(null);
      setLocations(null);

      try {
        const data = await locationRepo.getAllLocations();
        if (active) {
          setLocations(data);
        }
      } catch (error) {
        if (active) {
          setError(
            "Sorry, an error occurred. Please try again. Matcha spilled.",
          );
          console.error(error);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchData();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <Loading />;
  }

  if (error) {
    return <Error error={error} />;
  }

  return (
    <>
      <h2>Hours of Operation</h2>
      {locations?.map((location) => (
        <div key={location._id || location.name}>
          <strong>{location.name}</strong>
          <ul>
            {[...(location.hours || [])]
              .sort((a, b) => a.dayOfWeek - b.dayOfWeek)
              .map((day) => (
                <div key={day.dayOfWeek}>
                  <li>
                    {dayLabels[day.dayOfWeek]}:{" "}
                    {day.isClosed
                      ? "Closed"
                      : day.intervals
                          .map(
                            (interval) =>
                              `${formatTime(interval.open)} - ${formatTime(interval.close)}`,
                          )
                          .join(", ") || "Closed"}
                  </li>
                </div>
              ))}
          </ul>
        </div>
      ))}
    </>
  );
}

export default Hours;
