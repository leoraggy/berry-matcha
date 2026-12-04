import { useEffect, useState } from "react";
import LocationRepository from "../data/locationRepository";
import styles from "./styles/Hours.module.css";
import ToggleSwitch from "./ToggleSwitch";

const locationRepository = new LocationRepository();
const dayLabels = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const emptyHours = () =>
  dayLabels.map((_, dayOfWeek) => ({
    dayOfWeek,
    isClosed: true,
    intervals: [],
  }));

const createDraft = (location) => ({
  name: location.name,
  timezone: location.timezone || "America/Los_Angeles",
  hours: location.hours
    ? location.hours.map((day) => ({
        dayOfWeek: day.dayOfWeek,
        isClosed: day.isClosed,
        intervals: day.intervals.map(({ open, close }) => ({ open, close })),
      }))
    : emptyHours(),
});

function Hours() {
  const [locations, setLocations] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [draft, setDraft] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadLocations = async () => {
      try {
        const data = await locationRepository.getAllLocations();
        if (!Array.isArray(data)) {
          throw new Error("Locations response was not a list.");
        }
        if (active) {
          setLocations(data);
          if (data.length > 0) {
            setSelectedId(data[0]._id);
            setDraft(createDraft(data[0]));
          }
        }
      } catch (requestError) {
        console.error("Unable to load locations:", requestError);
        if (active) {
          setError(requestError.message || "Unable to load locations.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadLocations();

    return () => {
      active = false;
    };
  }, []);

  const updateDay = (dayOfWeek, updater) => {
    setDraft((current) => ({
      ...current,
      hours: current.hours.map((day) =>
        day.dayOfWeek === dayOfWeek ? updater(day) : day,
      ),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!draft || saving) {
      return;
    }

    setSaving(true);
    setError("");
    try {
      const updated = await locationRepository.updateLocation(
        selectedId,
        draft,
      );
      setLocations((current) =>
        current.map((location) =>
          location._id === selectedId ? updated : location,
        ),
      );
      setDraft(createDraft(updated));
      alert("Location hours saved!");
    } catch (requestError) {
      console.error("Unable to save location hours:", requestError);
      setError(requestError.message || "Unable to save location hours.");
    } finally {
      setSaving(false);
    }
  };

  const addInterval = (dayOfWeek) => {
    updateDay(dayOfWeek, (day) => ({
      ...day,
      isClosed: false,
      intervals: [...day.intervals, { open: "19:00", close: "22:00" }],
    }));
  };

  const removeInterval = (dayOfWeek, intervalIndex) => {
    updateDay(dayOfWeek, (day) => ({
      ...day,
      intervals: day.intervals.filter((_, index) => index !== intervalIndex),
    }));
  };

  const updateInterval = (dayOfWeek, intervalIndex, field, value) => {
    updateDay(dayOfWeek, (day) => ({
      ...day,
      intervals: day.intervals.map((interval, index) =>
        index === intervalIndex ? { ...interval, [field]: value } : interval,
      ),
    }));
  };

  if (loading) {
    return <p>Loading locations...</p>;
  }

  if (error && !draft) {
    return <p role="alert">{error}</p>;
  }

  if (!draft) {
    return <p>No locations found.</p>;
  }

  return (
    <div className={styles.hoursContainer}>
      <div className={styles.heading}>
        <h2>Location hours</h2>
        {locations.length > 1 && (
          <label className={styles.locationPicker}>
            <select
              value={selectedId}
              onChange={(event) => {
                const location = locations.find(
                  (item) => item._id === event.target.value,
                );
                if (location) {
                  setSelectedId(location._id);
                  setDraft(createDraft(location));
                  setError("");
                }
              }}
            >
              {locations.map((location) => (
                <option key={location._id} value={location._id}>
                  {location.name}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {draft && (
        <form className={styles.hoursForm} onSubmit={handleSubmit}>
          <h3>{draft.name}</h3>
          {draft.hours.map((day) => (
            <div className={styles.dayRow} key={day.dayOfWeek}>
              <p className={styles.dayName}>{dayLabels[day.dayOfWeek]}</p>
              <div className={styles.dayStatus}>
                <ToggleSwitch
                  checked={!day.isClosed}
                  label={day.isClosed ? "Closed" : "Open"}
                  insideLabel
                  disabled={saving}
                  onChange={(isOpen) =>
                    updateDay(day.dayOfWeek, (current) => ({
                      ...current,
                      isClosed: !isOpen,
                      intervals: isOpen
                        ? current.intervals.length
                          ? current.intervals
                          : [{ open: "08:00", close: "17:00" }]
                        : [],
                    }))
                  }
                />
              </div>
              <div className={styles.intervals}>
                {!day.isClosed &&
                  day.intervals.map((interval, index) => (
                    <div className={styles.intervalRow} key={index}>
                      <input
                        type="time"
                        step="1800"
                        required
                        value={interval.open}
                        disabled={saving}
                        onChange={(event) =>
                          updateInterval(
                            day.dayOfWeek,
                            index,
                            "open",
                            event.target.value,
                          )
                        }
                      />
                      <span className={styles.separator}>-</span>
                      <input
                        type="time"
                        step="1800"
                        required
                        value={interval.close}
                        disabled={saving}
                        onChange={(event) =>
                          updateInterval(
                            day.dayOfWeek,
                            index,
                            "close",
                            event.target.value,
                          )
                        }
                      />
                      {day.intervals.length > 1 && (
                        <button
                          type="button"
                          className={styles.removeInterval}
                          disabled={saving}
                          onClick={() => removeInterval(day.dayOfWeek, index)}
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))}
              </div>
              {!day.isClosed && (
                <button
                  type="button"
                  className={styles.addInterval}
                  disabled={saving}
                  onClick={() => addInterval(day.dayOfWeek)}
                >
                  Add hours
                </button>
              )}
            </div>
          ))}
          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}
          <button type="submit" className={styles.saveButton} disabled={saving}>
            {saving ? "Saving..." : "Save hours"}
          </button>
        </form>
      )}
    </div>
  );
}

export default Hours;
