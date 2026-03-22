import styles from '../../styles/Home.module.scss'
import { prisma } from '../../lib/prisma';
import { GetServerSideProps } from 'next'
import React, { useState } from 'react';
import { MdClose } from "react-icons/md";
import Link from 'next/link';

type StudentType = {
    id: number
    name: string
    roll_no: number
    city: string
    gender: string | null
    age: number | null
    specialNotes: string | null
}

type ClassStudentType = {
    id: number
    studentId: number
    student: StudentType
}

type LeaderType = {
    id: number
    position: string
    studentId: number
    student: StudentType
}

type ClassDetailType = {
    id: number
    name: string
    type: string
    students: ClassStudentType[]
    leaders: LeaderType[]
}

type PropType = {
    classDetail: ClassDetailType
    allStudents: StudentType[]
}

const LEADER_POSITIONS = ['班长', '副班长', '学习委员', '纪律委员', '体育委员', '文艺委员', '劳动委员']

const ClassDetail = (props: PropType) => {
    const { classDetail, allStudents } = props
    const [students, setStudents] = useState<ClassStudentType[]>(classDetail.students || [])
    const [leaders, setLeaders] = useState<LeaderType[]>(classDetail.leaders || [])
    const [showAddModal, setShowAddModal] = useState(false)
    const [showLeaderModal, setShowLeaderModal] = useState(false)
    const [selectedStudent, setSelectedStudent] = useState('')
    const [selectedPosition, setSelectedPosition] = useState(LEADER_POSITIONS[0])
    const [searchTerm, setSearchTerm] = useState('')

    const classType = classDetail.type === 'ADMIN' ? '行政班' : '兴趣班'

    const availableStudents = allStudents.filter(s => 
        !students.some(cs => cs.studentId === s.id) &&
        s.name.toLowerCase().includes(searchTerm.toLowerCase())
    )

    const handleAddStudent = async () => {
        if (!selectedStudent) return

        const res = await fetch('/api/classstudent', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ classId: classDetail.id, studentId: Number(selectedStudent) })
        })
        const data = await res.json()
        if (data.data) {
            setStudents(prev => [...prev, data.data])
            setShowAddModal(false)
            setSelectedStudent('')
        } else {
            alert(data.message)
        }
    }

    const handleRemoveStudent = async (studentId: number) => {
        await fetch('/api/classstudent', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ classId: classDetail.id, studentId })
        })
        setStudents(prev => prev.filter(s => s.studentId !== studentId))
        setLeaders(prev => prev.filter(l => l.studentId !== studentId))
    }

    const handleSetLeader = async () => {
        if (!selectedStudent || !selectedPosition) return

        const res = await fetch('/api/classleader', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                classId: classDetail.id, 
                studentId: Number(selectedStudent), 
                position: selectedPosition 
            })
        })
        const data = await res.json()
        if (data.data) {
            const existingIndex = leaders.findIndex(l => l.position === selectedPosition)
            if (existingIndex >= 0) {
                const newLeaders = [...leaders]
                newLeaders[existingIndex] = data.data
                setLeaders(newLeaders)
            } else {
                setLeaders(prev => [...prev, data.data])
            }
            setShowLeaderModal(false)
            setSelectedStudent('')
            setSelectedPosition(LEADER_POSITIONS[0])
        } else {
            alert(data.message)
        }
    }

    const exportToCSV = () => {
        const headers = ['ID', '姓名', '学号', '城市', '性别', '年龄', '特殊情况', '班干部职位']
        
        const studentLeaderMap = new Map(leaders.map(l => [l.studentId, l.position]))
        
        const rows = students.map(cs => {
            const s = cs.student
            return [
                s.id,
                s.name,
                s.roll_no,
                s.city,
                s.gender || '',
                s.age || '',
                s.specialNotes || '',
                studentLeaderMap.get(cs.studentId) || ''
            ]
        })

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}`).join(','))
        ].join('\n')

        const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' })
        const link = document.createElement('a')
        link.href = URL.createObjectURL(blob)
        link.download = `${classDetail.name}_学生名单.csv`
        link.click()
    }

    const getLeaderPosition = (studentId: number) => {
        const leader = leaders.find(l => l.studentId === studentId)
        return leader?.position || null
    }

    return (
        <section className={styles.classDetail}>
            <div className={styles.detailHeader}>
                <div className={styles.headerLeft}>
                    <span className={classDetail.type === 'ADMIN' ? styles.adminBadge : styles.interestBadge}>
                        {classType}
                    </span>
                    <h1>{classDetail.name}</h1>
                </div>
                <Link href="/class">
                    <a className={styles.backButton}>返回班级列表</a>
                </Link>
            </div>

            <div className={styles.headerActions}>
                <button className={styles.addBtn} onClick={() => setShowAddModal(true)}>
                    添加学生
                </button>
                <button className={styles.leaderBtn} onClick={() => setShowLeaderModal(true)}>
                    设置班干部
                </button>
                <button className={styles.exportBtn} onClick={exportToCSV}>
                    导出学生名单
                </button>
            </div>

            <div className={styles.leadersSection}>
                <h3>班干部</h3>
                <div className={styles.leadersGrid}>
                    {LEADER_POSITIONS.map(pos => {
                        const leader = leaders.find(l => l.position === pos)
                        return (
                            <div key={pos} className={styles.leaderCard}>
                                <div className={styles.leaderCardHeader}>
                                    <span className={styles.positionTitle}>{pos}</span>
                                </div>
                                {leader ? (
                                    <div className={styles.leaderInfo}>
                                        <span className={styles.leaderName}>{leader.student.name}</span>
                                    </div>
                                ) : (
                                    <div className={styles.noLeader}>暂未设置</div>
                                )}
                            </div>
                        )
                    })}
                </div>
            </div>

            <div className={styles.studentsSection}>
                <h3>学生列表 ({students.length}人)</h3>
                <table>
                    <thead>
                        <tr>
                            <th>姓名</th>
                            <th>学号</th>
                            <th>城市</th>
                            <th>性别</th>
                            <th>年龄</th>
                            <th>班干部</th>
                            <th>操作</th>
                        </tr>
                    </thead>
                    <tbody>
                        {students.map(cs => (
                            <tr key={cs.id}>
                                <td>{cs.student.name}</td>
                                <td>{cs.student.roll_no}</td>
                                <td>{cs.student.city}</td>
                                <td>{cs.student.gender || '-'}</td>
                                <td>{cs.student.age || '-'}</td>
                                <td>
                                    {getLeaderPosition(cs.studentId) && (
                                        <span className={styles.leaderTag}>
                                            {getLeaderPosition(cs.studentId)}
                                        </span>
                                    )}
                                </td>
                                <td>
                                    <button 
                                        className={styles.removeBtn}
                                        onClick={() => handleRemoveStudent(cs.studentId)}
                                    >
                                        移除
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {showAddModal && (
                <div className={styles.modal}>
                    <div className={styles.modalContent}>
                        <div className={styles.modalHeader}>
                            <h3>添加学生</h3>
                            <MdClose onClick={() => setShowAddModal(false)} className={styles.closeIcon} />
                        </div>
                        <div className={styles.modalBody}>
                            <input
                                type="text"
                                placeholder="搜索学生..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className={styles.searchInput}
                            />
                            <div className={styles.studentList}>
                                {availableStudents.length === 0 ? (
                                    <div className={styles.noResult}>暂无可添加的学生</div>
                                ) : (
                                    availableStudents.map(s => (
                                        <div 
                                            key={s.id} 
                                            className={`${styles.studentOption} ${selectedStudent === String(s.id) ? styles.selected : ''}`}
                                            onClick={() => setSelectedStudent(String(s.id))}
                                        >
                                            <span>{s.name}</span>
                                            <span className={styles.studentMeta}>学号: {s.roll_no}</span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                        <div className={styles.modalFooter}>
                            <button onClick={handleAddStudent} disabled={!selectedStudent}>
                                确认添加
                            </button>
                            <button className={styles.cancelBtn} onClick={() => { setShowAddModal(false); setSelectedStudent('') }}>
                                取消
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {showLeaderModal && (
                <div className={styles.modal}>
                    <div className={styles.modalContent}>
                        <div className={styles.modalHeader}>
                            <h3>设置班干部</h3>
                            <MdClose onClick={() => setShowLeaderModal(false)} className={styles.closeIcon} />
                        </div>
                        <div className={styles.modalBody}>
                            <select 
                                value={selectedPosition}
                                onChange={(e) => setSelectedPosition(e.target.value)}
                                className={styles.positionSelect}
                            >
                                {LEADER_POSITIONS.map(pos => (
                                    <option key={pos} value={pos}>{pos}</option>
                                ))}
                            </select>
                            <div className={styles.studentList}>
                                {students.map(cs => (
                                    <div 
                                        key={cs.id} 
                                        className={`${styles.studentOption} ${selectedStudent === String(cs.studentId) ? styles.selected : ''}`}
                                        onClick={() => setSelectedStudent(String(cs.studentId))}
                                    >
                                        <span>{cs.student.name}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className={styles.modalFooter}>
                            <button onClick={handleSetLeader} disabled={!selectedStudent}>
                                确认设置
                            </button>
                            <button className={styles.cancelBtn} onClick={() => { setShowLeaderModal(false); setSelectedStudent('') }}>
                                取消
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </section>
    )
}

export const getServerSideProps: GetServerSideProps = async (context) => {
    const { id } = context.params as { id: string }
    
    const classDetail = await prisma.class.findUnique({
        where: { id: Number(id) },
        include: {
            students: {
                include: {
                    student: true
                }
            },
            leaders: {
                include: {
                    student: true
                }
            }
        }
    })

    const allStudents = await prisma.student.findMany()

    return {
        props: {
            classDetail: JSON.parse(JSON.stringify(classDetail)),
            allStudents: JSON.parse(JSON.stringify(allStudents))
        }
    }
}

export default ClassDetail
