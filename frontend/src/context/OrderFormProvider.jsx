import { useEffect, useMemo, useState } from "react";
import { OrderFormContext } from "./OrderFormContext";

const SESSION_STORAGE_KEY = "berry-matcha.order-form";

const initialFormData = {
  name: "",
  email: "",
  phone: "",
  pickupDate: "",
  pickupTime: "",
  location: "",
  comment: "",
};

const isValidFormData = (value) =>
  value !== null &&
  typeof value === "object" &&
  !Array.isArray(value) &&
  Object.keys(initialFormData).every((key) => typeof value[key] === "string");

function getInitialFormData() {
  try {
    const savedFormData = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!savedFormData) {
      return initialFormData;
    }

    const parsedFormData = JSON.parse(savedFormData);
    if (!isValidFormData(parsedFormData)) {
      console.warn("Saved order form data is invalid; ignoring it.");
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
      return initialFormData;
    }

    return { ...initialFormData, ...parsedFormData };
  } catch (error) {
    console.error(
      "Unable to restore order form data from session storage:",
      error,
    );
    return initialFormData;
  }
}

export function OrderFormProvider({ children }) {
  const [formData, setFormData] = useState(getInitialFormData);
  const value = useMemo(() => ({ formData, setFormData }), [formData]);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify(formData),
      );
    } catch (error) {
      console.error(
        "Unable to save order form data to session storage:",
        error,
      );
    }
  }, [formData]);

  return (
    <OrderFormContext.Provider value={value}>
      {children}
    </OrderFormContext.Provider>
  );
}
