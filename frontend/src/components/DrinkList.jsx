import styles from "./styles/DrinkList.module.css";

import { Link } from "react-router-dom";
function DrinkList({ drinks }) {
  const categories = [
    ...new Set(["Matcha", "Tea", ...drinks.map((drink) => drink.category)]),
  ];

  return (
    <div className={styles.drinkContainer}>
      {categories.map((category) => {
        const categoryDrinks = drinks.filter(
          (drink) => drink.category === category && drink.isAvailable === true,
        );
        console.log(categoryDrinks.length);

        return (
          <div key={category}>
            {categoryDrinks.length > 0 && (
              <div className={styles.lineContainer}>
                <span className={styles.lineText}>{category}</span>
              </div>
            )}

            <div className={styles.drinkList}>
              {categoryDrinks.map((drink) => (
                <div className={styles.drinkCard} key={drink._id}>
                  <img src={drink.imageLink} alt="img of drink" />

                  <h4 className={styles.drinkName}>{drink.name}</h4>
                  <div className={styles.priceDetails}>
                    <p>${drink.price.toFixed(2)}</p>
                    <Link
                      className={styles.viewDetails}
                      to={`/menu/${drink._id}`}
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default DrinkList;
