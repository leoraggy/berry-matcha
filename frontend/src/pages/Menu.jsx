import DrinkRepository from "../data/drinkRepository";
import { useEffect, useState } from "react";
import DrinkList from "../components/DrinkList";
import Loading from "../components/Loading";
import Error from "../components/Error";

const drinkRepo = new DrinkRepository();

function Menu() {
  const [drinks, setDrinks] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const loadDrinks = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await drinkRepo.getAllDrinks();
        if (!cancelled) {
          setDrinks(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            "Sorry, an error occurred. Please try again. Matcha spilled.",
          );
          console.error(err);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadDrinks();

    return () => {
      cancelled = true;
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
      <title>Berry Matcha | Menu</title>
      <DrinkList drinks={drinks} />
    </>
  );
}

export default Menu;
