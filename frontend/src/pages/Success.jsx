import { useSearchParams } from "react-router-dom";
import styles from "./styles/Success.module.css";
import { useState, useEffect } from "react";
import Loading from "../components/Loading";
import Error from "../components/Error";
import { getOrderDetails } from "../data/checkoutService";
import { formatPickupDateTime } from "../data/time";
function Success() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [order, setOrder] = useState();
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const fetchOrder = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getOrderDetails(sessionId);
        if (!cancelled) {
          setOrder(data.order);
        }
      } catch (error) {
        if (!cancelled) {
          setError(error.message || "Unable to retrieve your order details.");
          console.error(error);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };
    fetchOrder();
    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  if (loading) {
    return <Loading />;
  }

  if (error) {
    return <Error error={error} />;
  }

  return (
    <div className={styles.background}>
      <div className={styles.successContainer}>
        <h1 className={styles.orderTitle}>Your Order is Confirmed</h1>
        <h1 className={styles.berryMatcha}>Thank you Berry Matcha!</h1>
        <p>Order #{order?._id}</p>
        <p>
          Order Placed: {formatPickupDateTime(order.createdAt, order.createdAt)}
        </p>
        <h2>Customer Details</h2>
        <hr />
        <p>{order.name}</p>
        <p>{order.email}</p>
        <p>{order.phone}</p>
        <p>
          Pickup: {formatPickupDateTime(order.pickupDate, order.pickupTime)} at{" "}
          {order.location}
        </p>
        {order.locationAddress && <p>{order.locationAddress}</p>}
        Comments: {order.comment}
        <h2>Order Summary</h2>
        <hr />
        {order.drinks.map((drink, index) => (
          <div key={`${drink.drinkId}-${index}`} className={styles.receiptItem}>
            <div className={styles.drinkHeader}>
              <span>
                {drink.quantity > 1 && <span>{drink.quantity}x </span>}
                {drink.name}
              </span>
              <span>${Number(drink.price).toFixed(2)}</span>
            </div>

            <div className={styles.drinkModifiers}>
              <p className={styles.modifierLine}>- {drink.sugar} Sugar</p>
              <p className={styles.modifierLine}>- {drink.ice} Ice</p>
              {drink.toppings.length > 0 && (
                <p className={styles.modifierLine}>
                  -{" "}
                  {Array.isArray(drink.toppings)
                    ? drink.toppings.join(", ")
                    : drink.toppings}
                </p>
              )}
            </div>
          </div>
        ))}
        <p>Subtotal: ${Number(order.subtotal).toFixed(2)}</p>
        <p>Card processing fee: ${Number(order.processingFee).toFixed(2)}</p>
        <p>Total charged: ${Number(order.totalPrice).toFixed(2)}</p>
      </div>
    </div>
  );
}

export default Success;
