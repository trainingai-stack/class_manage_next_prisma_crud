import { Student } from '.prisma/client'
import React from 'react'

type checkID ={
    id?:string|number
}
type studentType =checkID & Omit<Student, "id">
type propType ={
    setStudentList :React.Dispatch<React.SetStateAction<Student[]>>,
    studentList:Student[],
    setStudentDetails:React.Dispatch<React.SetStateAction<studentType>>,
    studentDetails:studentType
}

const StudentForm = (props:propType) => {
    const {setStudentList,studentList,setStudentDetails,studentDetails} =props
    
    const {id,name,roll_no,city} = studentDetails
    
    const onChange=(e:React.ChangeEvent<HTMLInputElement>)=>{
        setStudentDetails({
            ...studentDetails,[e.target.name]:e.target.type === 'number' ? parseInt(e.target.value) : e.target.value
        })
    }
    const onSubmit =async (e:React.FormEvent<HTMLFormElement>)=>{
          e.preventDefault()
          if(id === ''){
          const body = JSON.stringify({name,roll_no,city})
          const res = await fetch('/api/studentcreate',{
              method:"POST",
              headers:{
                  'content-Type':'application/json'
              },
              body:body
          })
          const data = await res.json()
          if(data.student){
              setStudentList(prev=>[...prev,data.student])
          }
        }else{
            const body = JSON.stringify({id,name,roll_no,city})
          await fetch('/api/studentupdate',{
              method:"PATCH",
              headers:{
                  'content-Type':'application/json'
              },
              body:body
          })
          const studentListt = [...studentList]
         const index = studentList.findIndex(v=>v.id === id)
        studentListt[index].name=name
        studentListt[index].roll_no=roll_no
        studentListt[index].city = city
        setStudentList(studentListt)
        }
          
    }
    return (
       <form onSubmit={onSubmit}>
           <input type="text" name="name" onChange={onChange} value={name} placeholder='Student Name' required />
           <input type="number" name="roll_no" onChange={onChange} value={roll_no || ""}  placeholder='Roll Number' required />
           <input type="text" name="city" onChange={onChange} value={city} placeholder='City' required />
           <input type="submit" value={id ? 'Update Student' : 'Add Student'} />
       </form>
    )
}
export default StudentForm