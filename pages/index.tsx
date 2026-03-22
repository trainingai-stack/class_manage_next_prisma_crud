import Head from 'next/head'
import styles from '../styles/Home.module.scss'
import Link from 'next/link'
import { MdPeople, MdClass } from "react-icons/md";

const Home = () => {
  return (
    <div className={styles.container}>
      <Head>
        <title>Class Management System</title>
        <meta name="description" content="Class Management System" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main className={styles.main}>
        <section className={styles.home}>
          <div className={styles.heroContent}>
            <h1 className={styles.title}>Class Management System</h1>
            <p className={styles.subtitle}>Manage your students and classes with ease and efficiency</p>
            
            <div className={styles.buttonGroup}>
              <Link href='/student' passHref>
                <button className={styles.primaryButton}>
                  <MdPeople /> Manage Students
                </button>
              </Link>
              <Link href='/classes' passHref>
                <button className={styles.secondaryButton}>
                  <MdClass /> Manage Classes
                </button>
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}

export default Home
