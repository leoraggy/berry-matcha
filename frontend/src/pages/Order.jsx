import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import styles from "./styles/Order.module.css";
import Loading from "../components/Loading";
import Error from "../components/Error";
import OrderSummary from "../components/OrderSummary";
import { createCheckoutSession } from "../data/checkoutService";
import {
  getCart,
  removeCartItem,
  updateCartItemQuantity,
} from "../data/cartService";
import LocationRepository from "../data/locationRepository";
import { useOrderForm } from "../context/useOrderForm";
import { formatPhoneNumber } from "../data/time";
import { calculateProcessingFee } from "../data/data";

const locationRepository = new LocationRepository();

const getDateTimeParts = (date, timeZone) =>
  Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(date)
      .filter(({ type }) => type !== "literal")
      .map(({ type, value }) => [type, value]),
  );

const getPickupTimeOptions = (dateValue, location, now) => {
  if (!dateValue || !Array.isArray(location?.hours)) {
    return [];
  }

  const [year, month, day] = dateValue.split("-").map(Number);
  const dayOfWeek = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  const daySchedule = location.hours.find(
    (entry) => entry.dayOfWeek === dayOfWeek,
  );
  if (!daySchedule || daySchedule.isClosed) {
    return [];
  }

  const timezone = location.timezone || "America/Los_Angeles";
  const nowParts = getDateTimeParts(now, timezone);
  const todayValue = `${nowParts.year}-${nowParts.month}-${nowParts.day}`;
  const isToday = dateValue === todayValue;
  const currentMinutes = Number(nowParts.hour) * 60 + Number(nowParts.minute);
  const options = [];
  for (const interval of daySchedule.intervals) {
    const [openHour, openMinute] = interval.open.split(":").map(Number);
    const [closeHour, closeMinute] = interval.close.split(":").map(Number);
    const start = openHour * 60 + openMinute;
    const end =
      interval.close === "24:00" ? 24 * 60 : closeHour * 60 + closeMinute;
    for (let time = start; time < end; time += 30) {
      if (isToday && time <= currentMinutes) {
        continue;
      }

      const hour24 = Math.floor(time / 60);
      const hour12 = hour24 % 12 || 12;
      const minute = String(time % 60).padStart(2, "0");
      const meridiem = hour24 < 12 ? "AM" : "PM";
      const value = `${String(hour24).padStart(2, "0")}:${minute}`;
      options.push({ value, label: `${hour12}:${minute} ${meridiem}` });
    }

    if (end < 24 * 60 && (!isToday || end > currentMinutes)) {
      const hour24 = Math.floor(end / 60);
      const minute = String(end % 60).padStart(2, "0");
      const hour12 = hour24 % 12 || 12;
      const meridiem = hour24 < 12 ? "AM" : "PM";
      options.push({
        value: `${String(hour24).padStart(2, "0")}:${minute}`,
        label: `${hour12}:${minute} ${meridiem}`,
      });
    }
  }

  return options;
};

function Order() {
  const [cart, setCart] = useState({
    items: [],
    totalQuantity: 0,
    totalPrice: 0,
  });
  const [pickupLocations, setPickupLocations] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checkoutError, setCheckoutError] = useState(null);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [updatingItemId, setUpdatingItemId] = useState(null);
  const { formData, setFormData } = useOrderForm();

  const handlePhoneChange = (e) => {
    const formatted = formatPhoneNumber(e.target.value);
    setFormData((currentData) => ({
      ...currentData,
      phone: formatted,
    }));
  };

  useEffect(() => {
    let active = true;

    const loadOrderData = async () => {
      try {
        const [locations, cartData] = await Promise.all([
          locationRepository.getAllLocations(),
          getCart(),
        ]);
        if (!Array.isArray(locations)) {
          throw new Error("Locations response was not a list.");
        }

        if (active) {
          setCart(cartData);
          setPickupLocations(locations);
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.message || "Unable to load your order.");
          console.error("Unable to load order data:", requestError);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadOrderData();
    return () => {
      active = false;
    };
  }, []);

  const orderItems = cart.items;

  const now = new Date();
  const selectedLocation = pickupLocations.find(
    (location) => location.name === formData.location,
  );
  const minDaysAhead =
    selectedLocation?.name === "Southcenter Macy's Court" ? 4 : 0;
  const maxDaysAhead = 14;
  const pickupDates = [];
  if (selectedLocation) {
    const timezone = selectedLocation.timezone || "America/Los_Angeles";
    const dateParts = getDateTimeParts(now, timezone);
    const [year, month, day] = [
      Number(dateParts.year),
      Number(dateParts.month),
      Number(dateParts.day),
    ];
    for (
      let daysAhead = minDaysAhead;
      daysAhead <= maxDaysAhead;
      daysAhead += 1
    ) {
      const date = new Date(Date.UTC(year, month - 1, day + daysAhead));
      const value = date.toISOString().slice(0, 10);
      if (getPickupTimeOptions(value, selectedLocation, now).length > 0) {
        pickupDates.push({
          value,
          label: new Intl.DateTimeFormat("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
            timeZone: "UTC",
          }).format(date),
        });
      }
    }
  }
  const pickupTimeOptions = getPickupTimeOptions(
    formData.pickupDate,
    selectedLocation,
    now,
  );

  const changeDrinkQuantity = async (item, change) => {
    setCheckoutError(null);
    setUpdatingItemId(item.cartItemId);
    try {
      const quantity = item.quantity + change;
      const updatedCart =
        quantity === 0
          ? await removeCartItem(item.cartItemId)
          : await updateCartItemQuantity(item.cartItemId, quantity);
      setCart(updatedCart);
    } catch (updateError) {
      setCheckoutError(updateError.message || "Unable to update this drink.");
    } finally {
      setUpdatingItemId(null);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isCheckingOut || orderItems.length === 0) {
      return;
    }
    if (!selectedLocation?.address) {
      setCheckoutError("Select a pickup location with a valid address.");
      return;
    }

    const order = {
      name: formData.name.trim(),
      phone: formData.phone.trim(),
      email: formData.email.trim(),
      pickupDate: formData.pickupDate,
      pickupTime: formData.pickupTime,
      location: formData.location,
      locationAddress: selectedLocation.address,
      comment: formData.comment.trim(),
    };

    setCheckoutError(null);
    setIsCheckingOut(true);
    try {
      const session = await createCheckoutSession(order);
      window.location.assign(session.url);
    } catch (checkoutRequestError) {
      console.error("Checkout failed:", checkoutRequestError);
      setCheckoutError(
        checkoutRequestError.message ||
          "Unable to start checkout. Please try again.",
      );
      setIsCheckingOut(false);
    }
  };

  if (loading) {
    return <Loading />;
  }

  if (error) {
    return <Error error={error} />;
  }

  const hasUnavailableItems = orderItems.some(
    (item) => !item.isAvailable || item.hasUnavailableToppings,
  );
  const processingFee = calculateProcessingFee(cart.totalPrice);
  const checkoutTotal = cart.totalPrice + processingFee;

  return (
    <div className={styles.orderPage}>
      <title>Berry Matcha | Order</title>

      <div className={styles.orderContainer}>
        <div className={`${styles.orderSection} ${styles.bigOrderSection}`}>
          <h1 className={styles.orderHeader}>Place Order</h1>
          <form className={styles.orderForm} onSubmit={handleSubmit}>
            <div className={styles.orderSection}>
              <div className={styles.customerFields}>
                <label>
                  Name
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={(event) =>
                      setFormData((currentData) => ({
                        ...currentData,
                        name: event.target.value,
                      }))
                    }
                    required
                  />
                </label>
                <label>
                  Email
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={(event) =>
                      setFormData((currentData) => ({
                        ...currentData,
                        email: event.target.value,
                      }))
                    }
                    required
                  />
                </label>
                <label>
                  Phone number
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handlePhoneChange}
                    required
                  />
                </label>
              </div>
            </div>

            <div className={styles.orderSection}>
              <div className={styles.orderSectionHeading}>
                <div>
                  <h2>Pickup details</h2>
                  <p>
                    Available pickup times depend on the selected location and
                    date.
                  </p>
                </div>
              </div>
              <div className={styles.pickupFields}>
                <label>
                  Pickup location
                  <select
                    name="location"
                    required
                    value={formData.location}
                    onChange={(event) =>
                      setFormData((currentData) => ({
                        ...currentData,
                        location: event.target.value,
                        pickupDate: "",
                        pickupTime: "",
                      }))
                    }
                  >
                    <option value="">Select a pickup location</option>
                    {pickupLocations.map((location) => (
                      <option key={location.name} value={location.name}>
                        {location.address
                          ? `${location.name} - ${location.address}`
                          : location.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Pickup date
                  <select
                    name="pickupDate"
                    required
                    value={formData.pickupDate}
                    disabled={!selectedLocation}
                    onChange={(event) =>
                      setFormData((currentData) => ({
                        ...currentData,
                        pickupDate: event.target.value,
                        pickupTime: "",
                      }))
                    }
                  >
                    <option value="">
                      {!selectedLocation
                        ? "Select a location first"
                        : pickupDates.length
                          ? "Select an available date"
                          : "No available dates in the next 2 weeks"}
                    </option>
                    {pickupDates.map((date) => (
                      <option key={date.value} value={date.value}>
                        {date.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Pickup time
                  <select
                    name="pickupTime"
                    required
                    value={formData.pickupTime}
                    disabled={
                      !formData.pickupDate || pickupTimeOptions.length === 0
                    }
                    onChange={(event) =>
                      setFormData((currentData) => ({
                        ...currentData,
                        pickupTime: event.target.value,
                      }))
                    }
                  >
                    <option value="">
                      {!formData.pickupDate
                        ? "Select a date first"
                        : pickupTimeOptions.length
                          ? "Select a pickup time"
                          : "No pickup times available"}
                    </option>
                    {pickupTimeOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            <div className={styles.orderSection}>
              <div className={styles.orderSectionHeading}>
                <h2>Additional Comment</h2>
              </div>
              <textarea
                className={styles.comment}
                value={formData.comment}
                onChange={(event) =>
                  setFormData((currentData) => ({
                    ...currentData,
                    comment: event.target.value,
                  }))
                }
                rows={8}
                cols={40}
              />
            </div>

            <div className={styles.orderSection}>
              <div className={styles.orderSectionHeading}>
                <div>
                  <h2>Order Summary</h2>
                  <p>All payments include a 2.9% + $0.30 processing fee.</p>
                </div>
                <span className={styles.drinkLimit}>
                  {cart.totalQuantity} / 5
                </span>
              </div>
              <OrderSummary
                orderItems={orderItems}
                subtotal={cart.totalPrice}
                processingFee={processingFee}
                totalPrice={checkoutTotal}
                totalQuantity={cart.totalQuantity}
                changeDrinkQuantity={changeDrinkQuantity}
                updatingItemId={updatingItemId}
                checkoutError={checkoutError}
                isCheckingOut={isCheckingOut}
                hasUnavailableItems={hasUnavailableItems}
              />
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Order;
