import styles from "./Admin.module.css";

function AdminDrinkList({ drinks, drinkSales, deletingId, onEdit, onDelete }) {
  const categories = [
    ...new Set(["Matcha", "Tea", ...drinks.map((drink) => drink.category)]),
  ];

  return categories.map((category) => {
    const categoryDrinks = drinks.filter(
      (drink) => drink.category === category,
    );

    return (
      <div className={styles.adminMenuSection} key={category}>
        <div className={styles.lineContainer}>
          <span className={styles.lineText}>{category}</span>
        </div>
        {categoryDrinks.length > 0 ? (
          <div className={styles.adminDrinkList}>
            {categoryDrinks.map((drink) => (
              <article
                className={`${styles.adminDrinkCard}${drink.isAvailable === false ? ` ${styles.isUnavailable}` : ""}`}
                key={drink._id}
              >
                {drink.imageLink ? (
                  <img src={drink.imageLink} alt={drink.name} />
                ) : (
                  <div className={styles.adminImagePlaceholder}>
                    Berry Matcha
                  </div>
                )}
                <div className={styles.adminDrinkCardContent}>
                  <div className={styles.adminDrinkCardTitle}>
                    <h3>{drink.name}</h3>
                    <span>${Number(drink.price).toFixed(2)}</span>
                  </div>
                  <p className={styles.adminDrinkStatus}>
                    {drink.isAvailable === false ? "Unavailable" : "Available"}
                  </p>
                  <p className={styles.adminDrinkSales}>
                    {drinkSales.find((sale) => sale._id === drink._id)
                      ?.quantitySold ?? 0}{" "}
                    sold
                  </p>
                  <div className={styles.adminButtonPanel}>
                    <button
                      type="button"
                      className={styles.adminEditButton}
                      onClick={() => onEdit(drink)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className={styles.adminDeleteButton}
                      onClick={() => onDelete(drink)}
                      disabled={deletingId !== null}
                    >
                      {deletingId === drink._id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className={styles.adminEmpty}>
            No drinks in this category yet.
          </p>
        )}
      </div>
    );
  });
}

export default AdminDrinkList;
