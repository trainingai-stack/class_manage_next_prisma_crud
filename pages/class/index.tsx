import styles from '../../styles/Home.module.scss'
import { prisma } from '../../lib/prisma';
import { GetStaticProps } from 'next'
import React, { useState, useEffect } from 'react';
import { MdEdit, MdOutlineDeleteOutline, MdPeople } from "react-icons/md";
import Link from 'next/link';

type ClassType = {
    id: number
    name: string
    type: string
    createdAt: string
    students: { id: number }[]
    leaders: { id: number }[]
    _count: { students: number }
}

type PropType = {
    classes: ClassType[]
}

const ClassList = (props: PropType) => {
    const { classes } = props
    const [classList, setClassList] = useState<ClassType[]>([])
    const [showForm, setShowForm] = useState(false)
    const [formData, setFormData] = useState({ id: '', name: '', type: 'ADMIN' })

    useEffect(() => {
        setClassList(classes)
    }, [classes])

    const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const { id, name, type } = formData

        if (id) {
            await fetch('/api/class', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: Number(id), name, type })
            })
            const updated = classList.map(c => c.id === Number(id) ? { ...c, name, type } : c)
            setClassList(updated)
        } else {
            const res = await fetch('/api/class', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, type })
            })
            const data = await res.json()
            if (data.class) {
                setClassList(prev => [...prev, { ...data.class, students: [], leaders: [], _count: { students: 0 } }])
            }
        }
        setFormData({ id: '', name: '', type: 'ADMIN' })
        setShowForm(false)
    }

    const onEdit = (c: ClassType) => {
        setFormData({ id: String(c.id), name: c.name, type: c.type })
        setShowForm(true)
    }

    const onDelete = async (id: number) => {
        await fetch('/api/class', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        })
        setClassList(prev => prev.filter(c => c.id !== id))
    }

    const getTypeLabel = (type: string) => {
        return type === 'ADMIN' ? '行政班' : '兴趣班'
    }

    return (
        <section className={styles.classSection}>
            <div className={styles.formDiv}>
                <div className={styles.formHeader}>
                    <h2>班级管理</h2>
                    <Link href="/">
                        <a className={styles.backButton}>返回首页</a>
                    </Link>
                </div>
                {!showForm ? (
                    <button className={styles.addBtn} onClick={() => setShowForm(true)}>
                        新增班级
                    </button>
                ) : (
                    <form onSubmit={onSubmit} className={styles.classForm}>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            placeholder="班级名称"
                            required
                        />
                        <select
                            name="type"
                            value={formData.type}
                            onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                        >
                            <option value="ADMIN">行政班</option>
                            <option value="INTEREST">兴趣班</option>
                        </select>
                        <div className={styles.formBtns}>
                            <input type="submit" value={formData.id ? '更新班级' : '添加班级'} />
                            <button type="button" onClick={() => { setShowForm(false); setFormData({ id: '', name: '', type: 'ADMIN' }) }}>取消</button>
                        </div>
                    </form>
                )}
            </div>

            <div className={styles.classList}>
                <div className={styles.tableHeader}>
                    <h2>班级列表</h2>
                    <span className={styles.classCount}>{classList.length} 个班级</span>
                </div>
                <div className={styles.classGrid}>
                    {classList.map((c) => (
                        <div key={c.id} className={styles.classCard}>
                            <div className={styles.classCardHeader}>
                                <span className={c.type === 'ADMIN' ? styles.adminBadge : styles.interestBadge}>
                                    {getTypeLabel(c.type)}
                                </span>
                                <div className={styles.cardActions}>
                                    <MdEdit onClick={() => onEdit(c)} className={styles.editBtn} />
                                    <MdOutlineDeleteOutline onClick={() => onDelete(c.id)} className={styles.deleteBtn} />
                                </div>
                            </div>
                            <h3>{c.name}</h3>
                            <div className={styles.classCardFooter}>
                                <span><MdPeople /> {c._count?.students || 0} 名学生</span>
                                <Link href={`/class/${c.id}`}>
                                    <a className={styles.viewBtn}>查看详情</a>
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}

export const getStaticProps: GetStaticProps = async () => {
    const classes = await prisma.class.findMany({
        include: {
            students: true,
            leaders: true,
            _count: {
                select: { students: true }
            }
        },
        orderBy: { createdAt: 'desc' }
    })

    return {
        props: {
            classes: JSON.parse(JSON.stringify(classes))
        }
    }
}

export default ClassList
