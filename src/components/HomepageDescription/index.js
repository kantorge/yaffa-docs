import styles from './styles.module.css';

export default function HomepageDescription() {
  return (
    <section className={styles.description}>
      <div className="container">
        <div className="row">
          <p>
            The <strong>Documentation</strong> explains how to install, configure, and use the <strong>YAFFA</strong> personal budget app. It is split into sections such as Installation Guide, Getting Started, and Usage, so you can go straight to the part you need.
          </p>
          <p>
            Because you host YAFFA yourself, you control how it behaves and which platform it runs on, and you never have to share your financial data with a third party. The trade-off is that you need to be a bit tech-savvy and willing to set up and maintain your own instance. The installation guides give you the instructions, examples, and tutorials to get started.
          </p>
          <p>
            YAFFA supports most of the features you would expect from a personal finance tool, and its building blocks will look familiar: accounts, budgets, currencies, transactions, and so on. The concept articles explain how each of these works in YAFFA, and the Usage section gives step-by-step instructions for individual features.
          </p>
        </div>
      </div>
    </section>
  );
}