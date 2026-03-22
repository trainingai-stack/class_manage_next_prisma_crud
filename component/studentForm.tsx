import { Student } from '.prisma/client'
import React from 'react'

type checkID = {
  id?: string | number
}

type StudentFormType = checkID & {
  name: string
  roll_no: number
  city: string
  gender?: string | null
  age?: number | null
  special_notes?: string | null
}

type propType = {
  setStudentList: React.Dispatch<React.SetStateAction<any[]>>,
  studentList: any[],
  setStudentDetails: React.Dispatch<React.SetStateAction<StudentFormType>>,
  studentDetails: StudentFormType
}

const StudentForm = (props: propType) => {
  const { setStudentList, studentList, setStudentDetails, studentDetails } = props

  const { id, name, roll_no, city, gender, age, special_notes } = studentDetails

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const value = e.target.type === 'number' ? (e.target.value ? parseInt(e.target.value) : null) : e.target.value
    setStudentDetails({
      ...studentDetails, [e.target.name]: value
    })
  }

  const resetForm = () => {
    setStudentDetails({
      id: '',
      name: '',
      roll_no: 0,
      city: '',
      gender: null,
      age: null,
      special_notes: null
    })
  }

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (id === '') {
      const body = JSON.stringify({ name, roll_no, city, gender, age, special_notes })
      const res = await fetch('/api/studentcreate', {
        method: "POST",
        headers: {
          'content-Type': 'application/json'
        },
        body: body
      })
      const data = await res.json()
      if (data.student) {
        setStudentList(prev => [...prev, data.student])
        resetForm()
      }
    } else {
      const body = JSON.stringify({ id, name, roll_no, city, gender, age, special_notes })
      await fetch('/api/studentupdate', {
        method: "PATCH",
        headers: {
          'content-Type': 'application/json'
        },
        body: body
      })
      const studentListt = [...studentList]
      const index = studentList.findIndex(v => v.id === id)
      studentListt[index].name = name
      studentListt[index].roll_no = roll_no as number
      studentListt[index].city = city
      studentListt[index].gender = gender
      studentListt[index].age = age as number
      studentListt[index].special_notes = special_notes
      setStudentList(studentListt)
      resetForm()
    }

  }
  return (
    <form onSubmit={onSubmit}>
      <input type="text" name="name" onChange={onChange} value={name} placeholder='Student Name' required />
      <input type="number" name="roll_no" onChange={onChange} value={roll_no || ""} placeholder='Roll Number' required />
      <input type="text" name="city" onChange={onChange} value={city} placeholder='City' required />

      <select name="gender" onChange={onChange} value={gender || ''}>
        <option value="">Select Gender</option>
        <option value="Male">Male</option>
        <option value="Female">Female</option>
      </select>

      <input type="number" name="age" onChange={onChange} value={age || ""} placeholder='Age' min="1" max="150" />

      <textarea
        name="special_notes"
        onChange={onChange}
        value={special_notes || ''}
        placeholder='Special Notes (e.g., allergies, special needs, etc.)'
        rows={3}
      />

      <input type="submit" value={id ? 'Update Student' : 'Add Student'} />
    </form>
  )
}
export default StudentForm
