import styles from '../styles/Home.module.scss'
import { prisma } from '../lib/prisma';
import { GetStaticProps } from 'next'
import { Class, Student, ClassMembership, LeadershipRole } from '.prisma/client';
import React, { useState, useEffect } from 'react';
import { MdEdit, MdOutlineDeleteOutline, MdPeople, MdPersonAdd, MdEmojiEvents } from "react-icons/md";
import Link from 'next/link';

interface ClassWithDetails extends Class {
  memberships: (ClassMembership & {
    student: Student
  })[]
  leadershipRoles: (LeadershipRole & {
    student: Student
  })[]
}

export const getStaticProps: GetStaticProps = async () => {
  const classes: ClassWithDetails[] = await prisma.class.findMany({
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
    },
    orderBy: {
      createdAt: 'desc'
    }
  })

  return {
    props: {
      classes: classes
    },
    revalidate: 1
  }
}

type PropType = {
  classes: ClassWithDetails[]
}

const Classes = (props: PropType) => {
  const { classes } = props

  const [classList, setClassList] = useState<ClassWithDetails[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingClass, setEditingClass] = useState<any>(null)
  const [formData, setFormData] = useState({
    name: '',
    type: 'ADMINISTRATIVE',
    description: '',
    grade: ''
  })

  useEffect(() => {
    setClassList(classes)
  }, [classes])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (editingClass) {
      const res = await fetch('/api/classupdate', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, id: editingClass.id })
      })
      const data = await res.json()
      if (data.class) {
        setClassList(prev => prev.map(c => c.id === editingClass.id ? { ...c, ...data.class } : c))
      }
    } else {
      const res = await fetch('/api/classcreate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      const data = await res.json()
      if (data.class) {
        setClassList(prev => [{ ...data.class, memberships: [], leadershipRoles: [] }, ...prev])
      }
    }

    resetForm()
  }

  const resetForm = () => {
    setFormData({ name: '', type: 'ADMINISTRATIVE', description: '', grade: '' })
    setEditingClass(null)
    setShowForm(false)
  }

  const handleEdit = (cls: ClassWithDetails) => {
    setEditingClass(cls)
    setFormData({
      name: cls.name,
      type: cls.type,
      description: cls.description || '',
      grade: cls.grade || ''
    })
    setShowForm(true)
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this class?')) return

    const res = await fetch('/api/classdelete', {
      method: 'DELETE',
      body: JSON.stringify({ id })
    })

    if (res.ok) {
      setClassList(prev => prev.filter(c => c.id !== id))
    }
  }

  const getTypeLabel = (type: string) => {
    return type === 'ADMINISTRATIVE' ? 'Administrative' : 'Interest'
  }

  const getTypeBadgeClass = (type: string) => {
    return type === 'ADMINISTRATIVE' ? styles.adminBadge : styles.interestBadge
  }

  return (
    <section className={styles.classesSection}>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1>Class Management</h1>
          <div className={styles.headerActions}>
            <button
              className={styles.primaryButton}
              onClick={() => setShowForm(!showForm)}
            >
              {showForm ? 'Cancel' : 'Add New Class'}
            </button>
            <Link href="/">
              <a className={styles.backButton}>Back to Home</a>
            </Link>
          </div>
        </div>

        {showForm && (
          <div className={styles.formCard}>
            <h2>{editingClass ? 'Edit Class' : 'Create New Class'}</h2>
            <form onSubmit={handleSubmit}>
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>Class Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="e.g., Class 1A"
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Class Type *</label>
                  <select name="type" value={formData.type} onChange={handleInputChange} required>
                    <option value="ADMINISTRATIVE">Administrative Class</option>
                    <option value="INTEREST">Interest Class</option>
                  </select>
                </div>
              </div>
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>Grade</label>
                  <input
                    type="text"
                    name="grade"
                    value={formData.grade}
                    onChange={handleInputChange}
                    placeholder="e.g., Grade 1"
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Description</label>
                  <input
                    type="text"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Class description..."
                  />
                </div>
              </div>
              <div className={styles.formActions}>
                <button type="button" className={styles.secondaryButton} onClick={resetForm}>
                  Cancel
                </button>
                <button type="submit" className={styles.primaryButton}>
                  {editingClass ? 'Update Class' : 'Create Class'}
                </button>
              </div>
            </form>
          </div>
        )}

        <div className={styles.classGrid}>
          {classList.map((cls) => (
            <div key={cls.id} className={styles.classCard}>
              <div className={styles.classHeader}>
                <div className={styles.classTitle}>
                  <h3>{cls.name}</h3>
                  <span className={`${styles.typeBadge} ${getTypeBadgeClass(cls.type)}`}>
                    {getTypeLabel(cls.type)}
                  </span>
                </div>
                <div className={styles.classActions}>
                  <Link href={`/class/${cls.id}`}>
                    <a className={styles.manageButton}>
                      <MdPeople /> Manage
                    </a>
                  </Link>
                  <button onClick={() => handleEdit(cls)} className={styles.iconButton}>
                    <MdEdit />
                  </button>
                  <button onClick={() => handleDelete(cls.id)} className={styles.iconButtonDanger}>
                    <MdOutlineDeleteOutline />
                  </button>
                </div>
              </div>

              {cls.grade && <p className={styles.grade}>Grade: {cls.grade}</p>}
              {cls.description && <p className={styles.description}>{cls.description}</p>}

              <div className={styles.classStats}>
                <div className={styles.stat}>
                  <MdPeople />
                  <span>{cls.memberships.length} Students</span>
                </div>
                <div className={styles.stat}>
                  <MdEmojiEvents />
                  <span>{cls.leadershipRoles.length} Leaders</span>
                </div>
              </div>

              {cls.leadershipRoles.length > 0 && (
                <div className={styles.leadershipSection}>
                  <h4>Leadership</h4>
                  <div className={styles.leadershipList}>
                    {cls.leadershipRoles.map((role) => (
                      <span key={role.id} className={styles.leadershipTag}>
                        {role.role}: {role.student.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {classList.length === 0 && (
          <div className={styles.emptyState}>
            <p>No classes yet. Create your first class to get started!</p>
          </div>
        )}
      </div>
    </section>
  )
}

export default Classes
