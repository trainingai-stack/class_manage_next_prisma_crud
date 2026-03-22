import Head from 'next/head'
import styles from '../styles/Home.module.scss'
import Link from 'next/link'

export default function Home() {

  return (
    <div className={styles.container}>
      <Head>
        <title>班级管理系统</title>
        <meta name="description" content="班级管理系统 - 学生和班级管理" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main className={styles.main}>
        <section className={styles.home}>
          <div className={styles.heroContent}>
            <h1 className={styles.title}>欢迎使用班级管理系统</h1>
            <p className={styles.subtitle}>高效管理学生信息与班级事务</p>
            <div className={styles.navCards}>
              <Link href='/student' passHref>
                <a className={styles.navCard}>
                  <div className={styles.navCardIcon}>👨‍🎓</div>
                  <h3>学生管理</h3>
                  <p>添加、编辑、删除学生信息</p>
                </a>
              </Link>
              <Link href='/class' passHref>
                <a className={styles.navCard}>
                  <div className={styles.navCardIcon}>🏫</div>
                  <h3>班级管理</h3>
                  <p>管理行政班和兴趣班</p>
                </a>
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
