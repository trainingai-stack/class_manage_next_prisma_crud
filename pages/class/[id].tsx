import styles from '../../styles/Home.module.scss'
import { prisma } from '../../lib/prisma';
import { GetServerSideProps } from 'next'
import { Class, Student, ClassMembership, LeadershipRole } from '.prisma/client';
import React, { useState } from 'react';
import { MdPersonAdd, MdPersonRemove, MdEmojiEvents, MdDownload, MdArrowBack } from "react-icons/md";
import Link from 'next/link';

interface ClassWithDetails extends Class {
  memberships: (ClassMembership & {
    student: Student
  })[]
  leadershipRoles: (LeadershipRole & {
    student: Student
  })[]
}

interface StudentWithClasses extends Student {
  classMemberships: (ClassMembership & {
    class: Class
  })[]
}

export const getServerSideProps: GetServerSideProps = async ({ params }) => {
  const classId = parseInt(params?.id as string)

  const classData: ClassWithDetails | null = await prisma.class.findUnique({
    where: { id: classId },
    include: {
      memberships: {
        include: {
          student: true
        }
      },
      leadershipRoles: {
        include: {
          student: true
        }
      }
    }
  })

  const allStudents: StudentWithClasses[] = await prisma.student.findMany({
    include: {
      classMemberships: {
        include: {
          class: true
        }
      }
    },
    orderBy: { name: 'asc' }
  })

  if (!classData) {
    return { notFound: true }
  }

  return {
    props: {
      classData,
      allStudents
    }
  }
}

type PropType = {
  classData: ClassWithDetails
  allStudents: StudentWithClasses[]
}

const LEADERSHIP_ROLES = [
  'Class Monitor',
  'Vice Monitor',
  'Study Committee',
  'Discipline Committee',
  'Sports Committee',
  'Art Committee',
  'Labor Committee'
]

const ClassDetail = (props: PropType) => {
  const { classData: initialClassData, allStudents } = props

  const [classData, setClassData] = useState<ClassWithDetails>(initialClassData)
  const [showAddStudent, setShowAddStudent] = useState(false)
  const [showLeadership, setShowLeadership] = useState(false)
  const [selectedStudent, setSelectedStudent] = useState('')
  const [selectedRole, setSelectedRole] = useState('')
  const [selectedLeaderStudent, setSelectedLeaderStudent] = useState('')

  const isAdministrative = classData.type === 'ADMINISTRATIVE'

  // 获取可添加的学生（行政班只能添加没有行政班的学生）
  const getAvailableStudents = () => {
    const memberIds = classData.memberships.map(m => m.studentId)

    return allStudents.filter(student => {
      // 已经在班级中的不能添加
      if (memberIds.includes(student.id)) return false

      // 如果是行政班，检查学生是否已有行政班
      if (isAdministrative) {
        const hasAdminClass = student.classMemberships.some(
          m => m.class.type === 'ADMINISTRATIVE'
        )
        if (hasAdminClass) return false
      }

      return true
    })
  }

  const handleAddStudent = async () => {
    if (!selectedStudent) return

    const res = await fetch('/api/classmembership', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentId: parseInt(selectedStudent),
        classId: classData.id
      })
    })

    const data = await res.json()
    if (res.ok && data.membership) {
      setClassData(prev => ({
        ...prev,
        memberships: [...prev.memberships, data.membership]
      }))
      setSelectedStudent('')
      setShowAddStudent(false)
    } else {
      alert(data.message || 'Failed to add student')
    }
  }

  const handleRemoveStudent = async (studentId: number) => {
    if (!confirm('Are you sure you want to remove this student from the class?')) return

    const res = await fetch('/api/classmembership', {
      method: 'DELETE',
      body: JSON.stringify({ studentId, classId: classData.id })
    })

    if (res.ok) {
      setClassData(prev => ({
        ...prev,
        memberships: prev.memberships.filter(m => m.studentId !== studentId),
        // 同时移除相关的班干部职位
        leadershipRoles: prev.leadershipRoles.filter(r => r.studentId !== studentId)
      }))
    }
  }

  const handleAssignLeadership = async () => {
    if (!selectedRole || !selectedLeaderStudent) return

    const res = await fetch('/api/leadership', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        classId: classData.id,
        studentId: parseInt(selectedLeaderStudent),
        role: selectedRole
      })
    })

    const data = await res.json()
    if (res.ok) {
      // 更新本地状态
      setClassData(prev => {
        const existingIndex = prev.leadershipRoles.findIndex(r => r.role === selectedRole)
        let newRoles = [...prev.leadershipRoles]

        if (existingIndex >= 0) {
          newRoles[existingIndex] = data.role
        } else {
          newRoles.push(data.role)
        }

        return { ...prev, leadershipRoles: newRoles }
      })

      setSelectedRole('')
      setSelectedLeaderStudent('')
      setShowLeadership(false)
    } else {
      alert(data.message || 'Failed to assign leadership role')
    }
  }

  const handleRemoveLeadership = async (role: string) => {
    if (!confirm(`Remove ${role}?`)) return

    const res = await fetch('/api/leadership', {
      method: 'DELETE',
      body: JSON.stringify({ classId: classData.id, role })
    })

    if (res.ok) {
      setClassData(prev => ({
        ...prev,
        leadershipRoles: prev.leadershipRoles.filter(r => r.role !== role)
      }))
    }
  }

  const handleExport = () => {
    // 准备 CSV 数据
    const headers = ['ID', 'Name', 'Roll No', 'City', 'Gender', 'Age', 'Special Notes', 'Leadership Role']

    const rows = classData.memberships.map(m => {
      const leadership = classData.leadershipRoles.find(r => r.studentId === m.student.id)
      return [
        m.student.id,
        m.student.name,
        m.student.roll_no,
        m.student.city,
        m.student.gender || '-',
        m.student.age || '-',
        m.student.special_notes || '-',
        leadership ? leadership.role : '-'
      ]
    })

    // 创建 CSV 内容
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    ].join('\n')

    // 下载文件
    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `${classData.name}_students.csv`
    link.click()
  }

  const getStudentLeadershipRole = (studentId: number) => {
    const role = classData.leadershipRoles.find(r => r.studentId === studentId)
    return role ? role.role : null
  }

  return (
    <section className={styles.classDetailSection}>
      <div className={styles.container}>
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <Link href="/classes">
              <a className={styles.backLink}>
                <MdArrowBack /> Back to Classes
              </a>
            </Link>
            <h1>{classData.name}</h1>
            <span className={`${styles.typeBadge} ${isAdministrative ? styles.adminBadge : styles.interestBadge}`}>
              {isAdministrative ? 'Administrative Class' : 'Interest Class'}
            </span>
          </div>
          <div className={styles.headerActions}>
            <button className={styles.exportButton} onClick={handleExport}>
              <MdDownload /> Export CSV
            </button>
          </div>
        </div>

        {classData.grade && <p className={styles.gradeInfo}>Grade: {classData.grade}</p>}
        {classData.description && <p className={styles.descriptionInfo}>{classData.description}</p>}

        {/* Leadership Section */}
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2><MdEmojiEvents /> Leadership Roles</h2>
            <button
              className={styles.secondaryButton}
              onClick={() => setShowLeadership(!showLeadership)}
            >
              {showLeadership ? 'Cancel' : 'Assign Role'}
            </button>
          </div>

          {showLeadership && (
            <div className={styles.assignForm}>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
              >
                <option value="">Select Role</option>
                {LEADERSHIP_ROLES.map(role => (
                  <option key={role} value={role}>{role}</option>
                ))}
              </select>
              <select
                value={selectedLeaderStudent}
                onChange={(e) => setSelectedLeaderStudent(e.target.value)}
              >
                <option value="">Select Student</option>
                {classData.memberships.map(m => (
                  <option key={m.student.id} value={m.student.id}>{m.student.name}</option>
                ))}
              </select>
              <button
                className={styles.primaryButton}
                onClick={handleAssignLeadership}
                disabled={!selectedRole || !selectedLeaderStudent}
              >
                Assign
              </button>
            </div>
          )}

          <div className={styles.leadershipGrid}>
            {classData.leadershipRoles.map((role) => (
              <div key={role.id} className={styles.leadershipCard}>
                <div className={styles.leadershipInfo}>
                  <span className={styles.roleName}>{role.role}</span>
                  <span className={styles.studentName}>{role.student.name}</span>
                </div>
                <button
                  className={styles.removeButton}
                  onClick={() => handleRemoveLeadership(role.role)}
                >
                  Remove
                </button>
              </div>
            ))}
            {classData.leadershipRoles.length === 0 && (
              <p className={styles.emptyText}>No leadership roles assigned yet.</p>
            )}
          </div>
        </div>

        {/* Students Section */}
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2><MdPersonAdd /> Students ({classData.memberships.length})</h2>
            <button
              className={styles.primaryButton}
              onClick={() => setShowAddStudent(!showAddStudent)}
            >
              {showAddStudent ? 'Cancel' : 'Add Student'}
            </button>
          </div>

          {showAddStudent && (
            <div className={styles.assignForm}>
              <select
                value={selectedStudent}
                onChange={(e) => setSelectedStudent(e.target.value)}
              >
                <option value="">
                  {getAvailableStudents().length === 0
                    ? 'No available students'
                    : 'Select Student'}
                </option>
                {getAvailableStudents().map(student => (
                  <option key={student.id} value={student.id}>
                    {student.name} (Roll: {student.roll_no})
                  </option>
                ))}
              </select>
              <button
                className={styles.primaryButton}
                onClick={handleAddStudent}
                disabled={!selectedStudent}
              >
                Add to Class
              </button>
            </div>
          )}

          <div className={styles.studentTableWrapper}>
            <table className={styles.studentTable}>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Roll No</th>
                  <th>City</th>
                  <th>Gender</th>
                  <th>Age</th>
                  <th>Leadership Role</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {classData.memberships.map((m) => {
                  const leadershipRole = getStudentLeadershipRole(m.student.id)
                  return (
                    <tr key={m.student.id}>
                      <td>{m.student.id}</td>
                      <td>{m.student.name}</td>
                      <td>{m.student.roll_no}</td>
                      <td>{m.student.city}</td>
                      <td>{m.student.gender || '-'}</td>
                      <td>{m.student.age || '-'}</td>
                      <td>
                        {leadershipRole ? (
                          <span className={styles.leadershipBadge}>{leadershipRole}</span>
                        ) : '-'}
                      </td>
                      <td>
                        <button
                          className={styles.removeIconButton}
                          onClick={() => handleRemoveStudent(m.student.id)}
                          title="Remove from class"
                        >
                          <MdPersonRemove />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            {classData.memberships.length === 0 && (
              <p className={styles.emptyText}>No students in this class yet.</p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default ClassDetail
