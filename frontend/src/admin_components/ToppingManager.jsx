import { useEffect, useState } from "react";
import ToppingRepository from "../data/toppingRepository";
import styles from "./styles/ToppingManager.module.css";
import Loading from "../components/Loading";
import Error from "../components/Error";
const toppingRepository = new ToppingRepository();

function ToppingManager() {
  const [toppings, setToppings] = useState([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadToppings = async () => {
      try {
        const data = await toppingRepository.getAllToppings();
        if (active) {
          setToppings(data);
        }
      } catch (requestError) {
        console.error("Unable to load toppings:", requestError);
        if (active) {
          setError("Unable to load toppings. Please try again.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadToppings();

    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName || saving) {
      return;
    }

    setSaving(true);
    setError("");

    try {
      const topping = await toppingRepository.createTopping({
        name: trimmedName,
        isAvailable: true,
      });
      setToppings((currentToppings) =>
        [...currentToppings, topping].sort((a, b) =>
          a.name.localeCompare(b.name),
        ),
      );
      setName("");
    } catch (requestError) {
      console.error("Unable to add topping:", requestError);
      setError(
        requestError.message || "Unable to add topping. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (topping) => {
    if (
      deletingId ||
      !window.confirm(`Delete "${topping.name}"? This action cannot be undone.`)
    ) {
      return;
    }

    setDeletingId(topping._id);
    setError("");

    try {
      await toppingRepository.deleteTopping(topping._id);
      setToppings((currentToppings) =>
        currentToppings.filter((item) => item._id !== topping._id),
      );
    } catch (requestError) {
      console.error("Unable to delete topping:", requestError);
      setError(
        requestError.message || "Unable to delete topping. Please try again.",
      );
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return <Loading />;
  }

  if (error) {
    return <Error error={error} />;
  }

  return (
    <div className={styles.panel}>
      <h2 id="topping-manager-title">Toppings</h2>

      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.formRow}>
          <input
            id="new-topping-name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={100}
            required
          />
          <button
            type="submit"
            className={styles.addButton}
            disabled={saving || !name.trim()}
          >
            {saving ? "Adding..." : "Add topping"}
          </button>
        </div>
      </form>
      {toppings.length > 0 ? (
        <ul className={styles.list}>
          {toppings.map((topping) => (
            <li className={styles.listItem} key={topping._id}>
              <span>{topping.name}</span>
              <button
                type="button"
                className={styles.deleteButton}
                onClick={() => handleDelete(topping)}
                disabled={Boolean(deletingId)}
              >
                {deletingId === topping._id ? "Deleting..." : "Delete"}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.empty}>No toppings have been added yet.</p>
      )}
    </div>
  );
}

export default ToppingManager;
