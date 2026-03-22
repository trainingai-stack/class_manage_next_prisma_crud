import { Student } from '.prisma/client'
import React from 'react'

type checkID = {
    id?: string | number
}
type studentType = checkID & Omit<Student, "id">
type propType<T extends Student> = {
    setStudentList: React.Dispatch<React.SetStateAction<T[]>>,
    studentList: T[],
    setStudentDetails: React.Dispatch<React.SetStateAction<studentType>>,
    studentDetails: studentType
}

const StudentForm = <T extends Student>(props: propType<T>) => {
    const { setStudentList, studentList, setStudentDetails, studentDetails } = props

    const { id, name, roll_no, city, gender, age, specialNotes } = studentDetails

    const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const value = e.target.type === 'number' ? parseInt(e.target.value) || null : e.target.value
        setStudentDetails({
            ...studentDetails, [e.target.name]: value
        })
    }
    const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (id === '') {
            const body = JSON.stringify({ name, roll_no, city, gender, age, specialNotes })
            const res = await fetch('/api/studentcreate', {
                method: "POST",
                headers: {
                    'content-Type': 'application/json'
                },
                body: body
            })
            const data = await res.json()
            if (data.student) {
                setStudentList(prev => [...prev, data.student as T])
            }
        } else {
            const body = JSON.stringify({ id, name, roll_no, city, gender, age, specialNotes })
            await fetch('/api/studentupdate', {
                method: "PATCH",
                headers: {
                    'content-Type': 'application/json'
                },
                body: body
            })
            const studentListt = [...studentList]
            const index = studentList.findIndex(v => v.id === id)
            studentListt[index] = {
                ...studentListt[index],
                name,
                roll_no,
                city,
                gender: gender || '',
                age: age || null,
                specialNotes: specialNotes || ''
            } as T
            setStudentList(studentListt)
        }
        setStudentDetails({
            id: '',
            name: '',
            roll_no: 0,
            city: '',
            gender: '',
            age: null,
            specialNotes: ''
        })
    }
    return (
        <form onSubmit={onSubmit} className="student-form">
            <div className="form-row">
                <input type="text" name="name" onChange={onChange} value={name} placeholder='学生姓名' required />
                <input type="number" name="roll_no" onChange={onChange} value={roll_no || ""} placeholder='学号' required />
            </div>
            <div className="form-row">
                <input type="text" name="city" onChange={onChange} value={city} placeholder='城市' required />
                <select name="gender" onChange={onChange} value={gender || ''}>
                    <option value="">选择性别</option>
                    <option value="男">男</option>
                    <option value="女">女</option>
                </select>
            </div>
            <div className="form-row">
                <input type="number" name="age" onChange={onChange} value={age || ""} placeholder='年龄' min="1" max="100" />
            </div>
            <div className="form-row full-width">
                <textarea name="specialNotes" onChange={onChange} value={specialNotes || ''} placeholder='特殊情况（可选）' rows={3} />
            </div>
            <input type="submit" value={id ? '更新学生' : '添加学生'} className="submit-btn" />
        </form>
    )
}
export default StudentForm
