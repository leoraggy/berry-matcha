import { Calendar, momentLocalizer } from "react-big-calendar";
import moment from "moment";
import "react-big-calendar/lib/css/react-big-calendar.css";
const localizer = momentLocalizer(moment);
import { useCallback, useEffect, useRef, useState } from "react";
import { formatPickupDateTime } from "../data/time";
import OrderRepository from "../data/orderRepository";
import styles from "./styles//DrinkCalendar.module.css";

const orderRepository = new OrderRepository();

function MonthToolbar({ label, onNavigate }) {
  return (
    <div className="rbc-toolbar">
      <span className="rbc-btn-group">
        <button type="button" onClick={() => onNavigate("PREV")}>
          Back
        </button>
        <button type="button" onClick={() => onNavigate("NEXT")}>
          Next
        </button>
      </span>
      <span className="rbc-toolbar-label">{label}</span>
    </div>
  );
}

function DrinkCalendar() {
  const [events, setEvents] = useState([]);
  const [error, setError] = useState("");
  const [calendarDate, setCalendarDate] = useState(() => new Date());
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");
  const detailRequestId = useRef(0);

  const closeOrderDetails = useCallback(() => {
    detailRequestId.current += 1;
    setSelectedEvent(null);
    setSelectedOrder(null);
    setDetailsLoading(false);
    setDetailsError("");
  }, []);

  useEffect(() => {
    let active = true;

    const loadCalendarOrders = async () => {
      try {
        const orders = await orderRepository.getCalendarOrders();
        if (active) {
          setEvents(
            orders.map((order) => ({
              ...order,
              start: new Date(order.start),
              end: new Date(order.end),
            })),
          );
        }
      } catch (requestError) {
        console.error("Unable to load order calendar:", requestError);
        if (active) {
          setError("Unable to load the order calendar.");
        }
      }
    };

    loadCalendarOrders();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedEvent) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closeOrderDetails();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [closeOrderDetails, selectedEvent]);

  const handleSelectEvent = async (event) => {
    const requestId = ++detailRequestId.current;
    setSelectedEvent(event);
    setSelectedOrder(null);
    setDetailsError("");
    setDetailsLoading(true);

    try {
      const order = await orderRepository.getOrderById(event.orderId);
      if (requestId === detailRequestId.current) {
        setSelectedOrder(order);
      }
    } catch (requestError) {
      console.error("Unable to load order details:", requestError);
      if (requestId === detailRequestId.current) {
        setDetailsError("Unable to load this order's details.");
      }
    } finally {
      if (requestId === detailRequestId.current) {
        setDetailsLoading(false);
      }
    }
  };

  return (
    <div
      style={{
        backgroundColor: "white",
        padding: "5rem",
        marginBottom: "5%",
        borderRadius: "25px",
      }}
    >
      {error ? (
        <p role="alert">{error}</p>
      ) : (
        <Calendar
          localizer={localizer}
          events={events}
          eventPropGetter={() => ({
            style: {
              backgroundColor: "#f7a8c4",
              borderColor: "#e77fa3",
              color: "#4a2633",
            },
          })}
          date={calendarDate}
          onNavigate={setCalendarDate}
          view="month"
          views={["month"]}
          components={{ toolbar: MonthToolbar }}
          onSelectEvent={handleSelectEvent}
          style={{ height: "100vh" }}
        />
      )}
      {selectedEvent && (
        <div
          className={styles.backdrop}
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              closeOrderDetails();
            }
          }}
        >
          <div className={styles.modal} role="dialog">
            <div className={styles.modalHeader}>
              <h2 id="calendar-order-title">Order details</h2>
              <button
                type="button"
                className={styles.closeButton}
                onClick={closeOrderDetails}
              >
                ×
              </button>
            </div>
            {detailsLoading && <p role="status">Loading order details…</p>}
            {detailsError && <p role="alert">{detailsError}</p>}
            {selectedOrder && (
              <div className={styles.orderDetails}>
                <p>
                  <strong>Customer:</strong> {selectedOrder.name}
                </p>
                <p>
                  <strong>Email:</strong> {selectedOrder.email}
                </p>
                <p>
                  <strong>Phone:</strong> {selectedOrder.phone}
                </p>
                <p>
                  <strong>Pickup:</strong>{" "}
                  {formatPickupDateTime(
                    selectedOrder.pickupDate,
                    selectedOrder.pickupTime,
                  )}
                </p>
                <p>
                  <strong>Location:</strong> {selectedOrder.location}
                </p>
                <p>
                  <strong>Additional Comments:</strong> {selectedOrder.comment}
                </p>
                <h3>Drinks</h3>
                <ul>
                  {selectedOrder.drinks.map((drink, index) => (
                    <li key={`${drink.drinkId}-${index}`}>
                      {drink.quantity} × {drink.name} - {drink.sugar} Sugar,{" "}
                      {drink.ice} Ice
                      {drink.toppings?.length
                        ? `, Toppings: ${drink.toppings.join(", ")}`
                        : ""}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default DrinkCalendar;
