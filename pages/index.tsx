import Head from 'next/head'
import styles from '../styles/Home.module.scss'
import Link from 'next/link'

function Home()  {

  return (
    <div className={styles.container}>
      <Head>
        <title>Class Management System</title>
        <meta name="description" content="Manage your students and classes with ease and efficiency" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main className={styles.main}>
        <section className={styles.home}>
          <div className={styles.heroContent}>
            <h1 className={styles.title}>Class Management System</h1>
            <p className={styles.subtitle}>Manage your students, classes, and track academic progress with ease and efficiency</p>
            <div className={styles.buttonGroup}>
              <Link href='/student' passHref>
                <button className={styles.primaryButton}>
                  Manage Students
                </button>
              </Link>
              <Link href='/class' passHref>
                <button className={styles.secondaryButton}>
                  Manage Classes
                </button>
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}

export default Home;

