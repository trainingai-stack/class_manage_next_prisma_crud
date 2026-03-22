import styles from '../styles/Home.module.scss'
import StudentForm from '../component/studentForm';
import { prisma } from '../lib/prisma';
import { GetStaticProps } from 'next'
import { Student, Class, ClassMembership } from '.prisma/client';
import React, { useState, useEffect } from 'react';
import { MdEdit, MdOutlineDeleteOutline } from "react-icons/md";
import Link from 'next/link';

interface StudentWithClasses extends Student {
  classMemberships: (ClassMembership & {
    class: Class
  })[]
}

type StudentFormType = {
  id?: string | number
  name: string
  roll_no: number
  city: string
  gender?: string | null
  age?: number | null
  special_notes?: string | null
}

export const getStaticProps: GetStaticProps = async () => {
  const students: StudentWithClasses[] = await prisma.student.findMany({
    include: {
      classMemberships: {
        include: {
          class: true
        }
      }
    }
  })

  return {
    props: {
      students: students
    },
    revalidate: 1
  }
}

type PropType = {
  students: StudentWithClasses[]
}

const StudentPage = (props: PropType) => {
  const { students } = props

  const [studentList, setStudentList] = useState<StudentWithClasses[]>([])

  const [studentDetails, setStudentDetails] = useState<StudentFormType>({
    id: '',
    name: '',
    roll_no: 0,
    city: '',
    gender: null,
    age: null,
    special_notes: null
  })

  useEffect(() => {
    setStudentList(students)
  }, [students])

  const onDelete = async (id: number) => {
    const deleteId = JSON.stringify({ id })
    await fetch('/api/studentdelete', {
      method: "DELETE",
      body: deleteId
    })
    let studentListDemo = [...studentList]
    let yo = studentListDemo.filter((c => c.id !== id))
    setStudentList(yo)
  }

  const onUpdate = (id: number) => {
    let yo = studentList.filter((c => c.id === id))
    if (yo.length > 0) {
      setStudentDetails({
        id: id,
        name: yo[0].name,
        roll_no: yo[0].roll_no,
        city: yo[0].city,
        gender: yo[0].gender,
        age: yo[0].age,
        special_notes: yo[0].special_notes
      })
    }
  }

  const getAdministrativeClass = (student: StudentWithClasses) => {
    const adminClass = student.classMemberships.find(m => m.class.type === 'ADMINISTRATIVE')
    return adminClass ? adminClass.class.name : '-'
  }

  const getInterestClasses = (student: StudentWithClasses) => {
    const interestClasses = student.classMemberships.filter(m => m.class.type === 'INTEREST')
    return interestClasses.length > 0 ? interestClasses.map(m => m.class.name).join(', ') : '-'
  }

  return (
    <section className={styles.student}>
      <div className={styles.formDiv}>
        <div className={styles.formHeader}>
          <h2>Student Management</h2>
          <Link href="/">
            <a className={styles.backButton}>Back to Home</a>
          </Link>
        </div>
        <StudentForm
          setStudentList={setStudentList}
          studentList={studentList}
          setStudentDetails={setStudentDetails}
          studentDetails={studentDetails} />
      </div>
      <div className={styles.studentList}>
        <div className={styles.tableHeader}>
          <h2>Student List</h2>
          <span className={styles.studentCount}>{studentList.length} students</span>
        </div>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Roll no</th>
              <th>City</th>
              <th>Gender</th>
              <th>Age</th>
              <th>Admin Class</th>
              <th>Interest Classes</th>
              <th>Edit</th>
              <th>Delete</th>
            </tr>
          </thead>
          <tbody>
            {studentList.map((c, i) => {
              const adminClass = getAdministrativeClass(c)
              const interestClasses = getInterestClasses(c)
              return (
                <tr key={i}>
                  <td>{c.id}</td>
                  <td>{c.name}</td>
                  <td>{c.roll_no}</td>
                  <td>{c.city}</td>
                  <td>{c.gender || '-'}</td>
                  <td>{c.age || '-'}</td>
                  <td>{adminClass}</td>
                  <td title={interestClasses !== '-' ? interestClasses : undefined}>{interestClasses}</td>
                  <td onClick={() => onUpdate(c.id)}><MdEdit /></td>
                  <td onClick={() => onDelete(c.id)}><MdOutlineDeleteOutline /></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default StudentPage
