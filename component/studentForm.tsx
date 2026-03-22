import { Student } from '.prisma/client'
import React from 'react'

type checkID ={
    id?:string|number
}
type studentType =checkID & Partial<Omit<Student, "id">>
type propType ={
    setStudentList :React.Dispatch<React.SetStateAction<Student[]>>,
    studentList:Student[],
    setStudentDetails:React.Dispatch<React.SetStateAction<studentType>>,
    studentDetails:studentType
}

const StudentForm = (props:propType) => {
    const {setStudentList,studentList,setStudentDetails,studentDetails} =props
    
    const {id,name,roll_no,city,gender,age,specialCase} = studentDetails
    
    const onChange=(e:React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>)=>{
        const value = e.target.type === 'number' ? (e.target.value ? parseInt(e.target.value) : null) : e.target.value
        setStudentDetails({
            ...studentDetails,[e.target.name]:value
        })
    }
    const onSubmit =async (e:React.FormEvent<HTMLFormElement>)=>{
          e.preventDefault()
          const studentData = {
            name: name || '',
            roll_no: roll_no || 0,
            city: city || '',
            gender: gender || null,
            age: age || null,
            specialCase: specialCase || null
          }
          if(id === ''){
          const body = JSON.stringify(studentData)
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
              setStudentDetails({
                  id:'',
                  name:'',
                  roll_no:0,
                  city:'',
                  gender:'',
                  age:null,
                  specialCase:''
              })
          }
        }else{
            const body = JSON.stringify({id,...studentData})
          await fetch('/api/studentupdate',{
              method:"PATCH",
              headers:{
                  'content-Type':'application/json'
              },
              body:body
          })
          const studentListt = [...studentList]
         const index = studentList.findIndex(v=>v.id === id)
        studentListt[index] = {...studentListt[index],...studentData}
        setStudentList(studentListt)
        setStudentDetails({
            id:'',
            name:'',
            roll_no:0,
            city:'',
            gender:'',
            age:null,
            specialCase:''
        })
        }
          
    }
    return (
       <form onSubmit={onSubmit}>
           <input type="text" name="name" onChange={onChange} value={name || ''} placeholder='Student Name' required />
           <input type="number" name="roll_no" onChange={onChange} value={roll_no || ""}  placeholder='Roll Number' required />
           <input type="text" name="city" onChange={onChange} value={city || ''} placeholder='City' required />
           <select name="gender" onChange={onChange} value={gender || ''}>
               <option value="">Select Gender</option>
               <option value="Male">Male</option>
               <option value="Female">Female</option>
               <option value="Other">Other</option>
           </select>
           <input type="number" name="age" onChange={onChange} value={age || ""} placeholder='Age' />
           <textarea name="specialCase" onChange={onChange} value={specialCase || ''} placeholder='Special Case (if any)' rows={3} />
           <input type="submit" value={id ? 'Update Student' : 'Add Student'} />
       </form>
    )
}
export default StudentForm