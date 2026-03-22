import styles from '../styles/Home.module.scss'
import StudentForm from '../component/studentForm';
import { prisma } from '../lib/prisma';
import { GetServerSideProps } from 'next'
import { Student } from '.prisma/client';
import React, { useState,useEffect } from 'react';
import { MdEdit,MdOutlineDeleteOutline } from "react-icons/md";
import Link from 'next/link';

export const getServerSideProps: GetServerSideProps = async (ctx) => {
    const students = await prisma.student.findMany({
        include: {
            classStudents: {
                include: {
                    class: true
                }
            }
        }
    })
  
    return {
        props: {
            students: JSON.parse(JSON.stringify(students))
        }
    }
}
type PropType ={
    students:any[]
}
type checkID ={
    id?:string|number
}
type studentType = checkID & Partial<Omit<Student, "id">>

const Student = (props:PropType) => {
    const {students} = props
    
    const [studentList, setStudentList] = useState<any[]>([])

    const [studentDetails,setStudentDetails] = useState<studentType>({
        id:'',
        name:'',
        roll_no:0,
        city:'',
        gender:'',
        age:null,
        specialCase:''
        })

    useEffect(()=>{
        setStudentList(students)
    },[students])

    const onDelete=async(id:number)=>{
        const deleteId = JSON.stringify({id})
        await fetch('/api/studentdelete',{
            method:"DELETE",
            body:deleteId
        })
        let studentListDemo = [...studentList]
       let yo= studentListDemo.filter((c=>c.id !== id))
        setStudentList(yo)
    }
    const onUpdate=(student:any)=>{
        setStudentDetails({
            id:student.id,
            name:student.name,
            roll_no:student.roll_no,
            city:student.city,
            gender:student.gender || '',
            age:student.age || null,
            specialCase:student.specialCase || ''
        })
    }
    
    return (
       <section className={styles.student}>
          <div className={styles.formDiv}>
              <div className={styles.formHeader}>
                  <h2>Student Management</h2>
                  <div style={{display:'flex',gap:'10px'}}>
                      <Link href="/class" passHref>
                          <a className={styles.backButton}>Manage Classes</a>
                      </Link>
                      <Link href="/" passHref>
                          <a className={styles.backButton}>Back to Home</a>
                      </Link>
                  </div>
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
                         <th>Roll No</th>
                         <th>City</th>
                         <th>Gender</th>
                         <th>Age</th>
                         <th>Classes</th>
                         <th>Edit</th>
                         <th>Delete</th>
                      </tr>
                  </thead>
                  <tbody>
                      {studentList.map((c,i)=>(
                          <tr key={i}>
                              <td>{c.id}</td>
                              <td>{c.name}</td>
                              <td>{c.roll_no}</td>
                              <td>{c.city}</td>
                              <td>{c.gender || '-'}</td>
                              <td>{c.age || '-'}</td>
                              <td>
                                  {c.classStudents && c.classStudents.length > 0 
                                      ? c.classStudents.map((cs:any) => cs.class.name).join(', ')
                                      : '-'
                                  }
                              </td>
                              <td><MdEdit onClick={()=>onUpdate(c)} /></td>
                              <td><MdOutlineDeleteOutline onClick={()=>onDelete(c.id)} /></td>
                          </tr>
                      ))}
                  </tbody>
              </table>
          </div>
       </section>
    )
}
export default Student;