import styles from "./styles/About.module.css";
import RevealOnScroll from "../components/RevealOnScroll";
import FAQ from "../components/FAQ";
import Hours from "../components/Hours";
function About() {
  return (
    <div className={styles.aboutPage}>
      <title>Berry Matcha | About The Owner</title>
      <RevealOnScroll>
        <div className={styles.ownerContainer}>
          <div className={styles.section}>
            <div className={styles.owner}>
              <div>
                <h1
                  className={`${styles.ownerText} ${styles.meetOwner}`}
                  id="meet-owner"
                >
                  Meet the Owner
                </h1>
                <p className={styles.ownerText}>
                  Hello my name is Crystal. I'm currently a second year in CWU,
                  majoring in Business Finance with a Economics, Entrepuership,
                  Digital Marketing minors! I didn't like store brought matchas
                  as much but some small business ones at pop up events I do
                  like but they ended being way to pricey so when I was
                  experiementing on making matchas with my friends around me
                  they loved it (they don't like matcha). During Spring 2026 I
                  got encouraged to start a matcha business so here I am!
                </p>
              </div>
              <img src="/headshot.jpg" alt="image of owner" width={"100%"} />
            </div>
          </div>
        </div>
        <a className={styles.readMore} href="#description">
          <h4>Read More ▼</h4>
        </a>
      </RevealOnScroll>

      <div className={styles.description} id="description">
        <RevealOnScroll className={styles.section}>
          <h2>Why My Matcha</h2>
          <p>
            I focus on bold/balanced flavors, creamy/refreshing teaxtures, and
            fresh ingredients to create a berry matcha experience you can enjoy
            on campus or in Ellensburg! All my matcha are sourced from Japan and
            all drinks thats currently on menu have went through process of
            experimenting with my opinions and a lot of others. So I'm not
            biased also you can customize sweetness level and Ice level during
            confrimation! I used a traditional bamboo whisk also known as the
            Chasen to whisk my matcha instead of blending it that have the
            grainy taste!
          </p>

          <br />

          <h2>Making this in my kitchen!</h2>

          <img
            className={styles.kitchen}
            src="/kitchen.jpg"
            alt="image of kitchen"
            width={"100%"}
          />
        </RevealOnScroll>

        <RevealOnScroll className={styles.section}>
          <Hours />
        </RevealOnScroll>

        <RevealOnScroll className={styles.section}>
          <FAQ />
        </RevealOnScroll>
      </div>
    </div>
  );
}

export default About;
