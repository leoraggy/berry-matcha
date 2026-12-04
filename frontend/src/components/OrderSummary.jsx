import styles from "../pages/styles/Order.module.css";

function OrderSummary({
  orderItems,
  totalPrice,
  totalQuantity,
  changeDrinkQuantity,
  updatingItemId,
  checkoutError,
  isCheckingOut,
  hasUnavailableItems,
}) {
  return (
    <>
      {orderItems.length > 0 ? (
        <>
          {orderItems.map((item) => (
            <div className={styles.orderItem} key={item.cartItemId}>
              <div
                className={`${styles.drinkListFlex} ${styles.orderItemHeading}`}
              >
                <p>{item.name}</p>
                <div className={styles.drinkListActions}>
                  <div
                    className={styles.cartQuantityControls}
                    role="group"
                    aria-label={`${item.name} quantity`}
                  >
                    <button
                      type="button"
                      aria-label={`Subtract one ${item.name}`}
                      disabled={Boolean(updatingItemId) || isCheckingOut}
                      onClick={() => changeDrinkQuantity(item, -1)}
                    >
                      −
                    </button>
                    <span aria-live="polite">{item.quantity}</span>
                    <button
                      type="button"
                      aria-label={`Add one ${item.name}`}
                      disabled={
                        totalQuantity >= 5 ||
                        Boolean(updatingItemId) ||
                        isCheckingOut
                      }
                      onClick={() => changeDrinkQuantity(item, 1)}
                    >
                      +
                    </button>
                  </div>
                  <p>
                    {item.price === null
                      ? "—"
                      : `$${(item.price * item.quantity).toFixed(2)}`}
                  </p>
                </div>
              </div>
              <ul className={styles.orderItemPreferences}>
                <li>{item.sugar} sugar</li>
                <li>{item.ice} ice</li>
                {item.toppings?.map((topping) => (
                  <li key={topping}>{topping}</li>
                ))}
              </ul>
            </div>
          ))}
          <p className={styles.orderSummaryTotal}>
            Total <strong>${totalPrice.toFixed(2)}</strong>
          </p>
          <div className={styles.orderButtonContainer}>
            {checkoutError && <p role="alert">{checkoutError}</p>}
            <button
              type="submit"
              className={styles.orderButton}
              disabled={
                orderItems.length === 0 ||
                hasUnavailableItems ||
                isCheckingOut ||
                Boolean(updatingItemId)
              }
            >
              {isCheckingOut ? "Redirecting to checkout..." : "Checkout"}
            </button>
          </div>
        </>
      ) : (
        <>
          <p>No drinks selected.</p>
        </>
      )}
    </>
  );
}

export default OrderSummary;
