import { useId, useState } from "react";
import styles from "./styles/FAQ.module.css";

const accordionData = [
  { title: "Do you take delivery?", content: "Currently pickup only." },
  {
    title: "Do you have toppings?",
    content: "Yes, currently have cream topping.",
  },
  {
    title: "Can I adjust sweetness and ice level?",
    content: "Yes, at checkout you can adjust!",
  },
  {
    title: "What is the card processing fee?",
    content:
      "I'm using Stripe for my payment processing. Stripe has a card processing fee (2.9% + $0.30) for every transaction, which is calculated and applied at checkout. Unfortunately there isn't any fee-free option.",
  },
  {
    title: "Who made this website?",
    content:
      "Leo and Erica! Leo Ragual is the developer, Erica made the cute logo and art. To contact the developer:",
    linkedIn: "https://www.linkedin.com/in/leoragual/",
  },
];

function FAQ() {
  const accordionId = useId();
  const [openIndex, setOpenIndex] = useState(null);

  const toggleAccordion = (index) => {
    setOpenIndex((currentIndex) => (currentIndex === index ? null : index));
  };

  return (
    <div className={styles.faq}>
      <h2 id={`${accordionId}-heading`} className={styles.heading}>
        FAQ
      </h2>
      <div className={styles.accordion}>
        {accordionData.map((item, index) => {
          const isOpen = openIndex === index;
          const buttonId = `${accordionId}-question-${index}`;
          const panelId = `${accordionId}-answer-${index}`;

          return (
            <div className={styles.item} key={item.title}>
              <button
                id={buttonId}
                type="button"
                onClick={() => toggleAccordion(index)}
                className={`${styles.question}${isOpen ? ` ${styles.active}` : ""}`}
              >
                {item.title}
              </button>
              <div
                id={panelId}
                role="region"
                className={`${styles.panel}${isOpen ? ` ${styles.panelOpen}` : ""}`}
              >
                <div className={styles.panelContent}>
                  <p>{item.content}</p>
                  {item.linkedIn && (
                    <a
                      href="https://www.linkedin.com/in/leoragual/"
                      target="_blank"
                    >
                      {"linkedin.com/in/leoragual/"}
                    </a>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default FAQ;
