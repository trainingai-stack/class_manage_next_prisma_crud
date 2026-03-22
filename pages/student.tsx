import styles from '../styles/Home.module.scss'
import StudentForm from '../component/studentForm';
import { prisma } from '../lib/prisma';
import { GetStaticProps } from 'next'
import { Student } from '.prisma/client';
import React, { useState, useEffect } from 'react';
import { MdEdit, MdOutlineDeleteOutline } from "react-icons/md";
import Link from 'next/link';

export const getStaticProps: GetStaticProps = async (ctx) => {
    const students = await prisma.student.findMany({
        include: {
            classMembers: {
                include: {
                    class: true
                }
            }
        }
    })

    return {
        props: {
            students: students
        }
    }
}

type ClassMember = {
    id: number
    classId: number
    studentId: number
    createdAt: string
    class: {
        id: number
        name: string
        type: string
    }
}

type StudentWithClasses = Student & {
    classMembers: ClassMember[]
}

type PropType = {
    students: StudentWithClasses[]
}
type checkID = {
    id?: string | number
}
type studentType = checkID & Omit<Student, "id">

const StudentPage = (props: PropType) => {
    const { students } = props

    const [studentList, setStudentList] = useState<StudentWithClasses[]>([])

    const [studentDetails, setStudentDetails] = useState<studentType>({
        id: '',
        name: '',
        roll_no: 0,
        city: '',
        gender: '',
        age: null,
        specialNotes: ''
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
                gender: yo[0].gender || '',
                age: yo[0].age || null,
                specialNotes: yo[0].specialNotes || ''
            })
        }
    }

    const getClassInfo = (classMembers: ClassMember[]) => {
        if (!classMembers || classMembers.length === 0) return null
        return classMembers.map(cm => (
            <span key={cm.id} className={styles.classTag + ' ' + (cm.class.type === 'ADMIN' ? styles.adminTag : styles.interestTag)}>
                {cm.class.name}
            </span>
        ))
    }

    return (
        <section className={styles.student}>
            <div className={styles.formDiv}>
                <div className={styles.formHeader}>
                    <h2>学生管理</h2>
                    <Link href="/">
                        <a className={styles.backButton}>返回首页</a>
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
                    <h2>学生列表</h2>
                    <span className={styles.studentCount}>{studentList.length} 名学生</span>
                </div>
                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>姓名</th>
                            <th>学号</th>
                            <th>城市</th>
                            <th>性别</th>
                            <th>年龄</th>
                            <th>特殊情况</th>
                            <th>所在班级</th>
                            <th>操作</th>
                        </tr>
                    </thead>
                    <tbody>
                        {studentList.map((c, i) => (
                            <tr key={i}>
                                <td>{c.id}</td>
                                <td>{c.name}</td>
                                <td>{c.roll_no}</td>
                                <td>{c.city}</td>
                                <td>{c.gender || '-'}</td>
                                <td>{c.age || '-'}</td>
                                <td>{c.specialNotes || '-'}</td>
                                <td>{getClassInfo(c.classMembers)}</td>
                                <td className={styles.actionBtns}>
                                    <MdEdit onClick={id => onUpdate(c.id)} className={styles.editBtn} />
                                    <MdOutlineDeleteOutline onClick={id => onDelete(c.id)} className={styles.deleteBtn} />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    )
}
export default StudentPage;
