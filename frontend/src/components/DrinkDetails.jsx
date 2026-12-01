import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { addCartItem } from "../data/cartService";
import styles from "./styles/DrinkDetails.module.css";

function DrinkDetails({ drink, toppings }) {
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);
  const [sugar, setSugar] = useState("Full");
  const [ice, setIce] = useState("Normal");
  const [selectedToppings, setSelectedToppings] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [cartError, setCartError] = useState("");
  const [cartMessage, setCartMessage] = useState("");

  const handleAddToCart = async () => {
    setIsAdding(true);
    setCartError("");
    setCartMessage("");

    try {
      await addCartItem({
        drinkId: drink._id,
        quantity,
        sugar,
        ice,
        toppings: selectedToppings,
      });
      setCartMessage("Added to your cart.");
    } catch (error) {
      setCartError(error.message || "Unable to add this drink to your cart.");
    } finally {
      setIsAdding(false);
    }
  };

  const { name, price, category, imageLink, description } = drink;

  return (
    <div className={styles.drinkDetailsPage}>
      <div className={styles.drinkDetailsBreadcrumb}>
        <Link to="/menu">Menu</Link>
        <span aria-hidden="true">/</span>
        <span>{name}</span>
      </div>

      <div className={styles.drinkDetailsHero}>
        <div className={styles.drinkDetailsImageWrap}>
          <img
            className={styles.drinkDetailsImage}
            src={imageLink || "/boba.jpg"}
            alt={name}
          />
        </div>

        <div className={styles.drinkDetailsCopy}>
          <span className={styles.drinkDetailsEyebrow}>
            {category || "Berry Matcha favorite"}
          </span>
          <h1>{name}</h1>
          <p className={styles.drinkDetailsIntro}>{description}</p>
          <div className={styles.drinkDetailsPurchase}>
            <div className={styles.drinkDetailsPrice}>
              <strong>${Number(price).toFixed(2)}</strong>
            </div>
            <div className={styles.drinkDetailsOptions}>
              <label>
                Quantity
                <select
                  value={quantity}
                  onChange={(event) => setQuantity(Number(event.target.value))}
                >
                  {[1, 2, 3, 4, 5].map((amount) => (
                    <option key={amount} value={amount}>
                      {amount}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Sugar
                <select
                  value={sugar}
                  onChange={(event) => setSugar(event.target.value)}
                >
                  <option value="Full">Full</option>
                  <option value="Half">Half</option>
                  <option value="Zero">Zero</option>
                </select>
              </label>
              <label>
                Ice
                <select
                  value={ice}
                  onChange={(event) => setIce(event.target.value)}
                >
                  <option value="Normal">Normal</option>
                  <option value="Less">Less</option>
                  <option value="No">No</option>
                </select>
              </label>
              {toppings.length > 0 && (
                <fieldset className={styles.drinkDetailsToppings}>
                  <legend>Add toppings</legend>
                  {toppings.map((topping) => (
                    <label key={topping._id}>
                      <input
                        type="checkbox"
                        checked={selectedToppings.includes(topping._id)}
                        disabled={
                          !selectedToppings.includes(topping._id) &&
                          selectedToppings.length >= 5
                        }
                        onChange={(event) =>
                          setSelectedToppings((currentToppings) =>
                            event.target.checked
                              ? [...currentToppings, topping._id]
                              : currentToppings.filter(
                                  (toppingId) => toppingId !== topping._id,
                                ),
                          )
                        }
                      />
                      {topping.name}
                    </label>
                  ))}
                </fieldset>
              )}
              <button
                className={styles.drinkDetailsButton}
                type="button"
                onClick={handleAddToCart}
                disabled={isAdding || !drink.isAvailable}
              >
                {isAdding ? "Adding..." : "Add to Cart"}
              </button>
            </div>
          </div>
          {cartError && (
            <p className={styles.drinkDetailsCartError} role="alert">
              {cartError}
            </p>
          )}
          {cartMessage && (
            <p className={styles.drinkDetailsCartMessage} role="status">
              {cartMessage}{" "}
              <button type="button" onClick={() => navigate("/order")}>
                View cart
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default DrinkDetails;
