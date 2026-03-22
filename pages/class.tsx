import styles from '../styles/Home.module.scss'
import { prisma } from '../lib/prisma';
import { GetServerSideProps } from 'next'
import React, { useState, useEffect } from 'react';
import { MdEdit, MdOutlineDeleteOutline, MdPeople, MdArrowBack } from "react-icons/md";
import Link from 'next/link';

type ClassType = {
  id: number;
  name: string;
  type: string;
  description: string | null;
  createdAt: string;
  _count: {
    classStudents: number;
  };
};

type PropType = {
  classes: ClassType[];
};

const ClassPage = (props: PropType) => {
  const { classes } = props;
  const [classList, setClassList] = useState<ClassType[]>([]);
  const [classDetails, setClassDetails] = useState({
    id: '',
    name: '',
    type: 'ADMINISTRATIVE',
    description: ''
  });
  const [activeTab, setActiveTab] = useState<'all' | 'ADMINISTRATIVE' | 'INTEREST'>('all');

  useEffect(() => {
    setClassList(classes);
  }, [classes]);

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setClassDetails({
      ...classDetails, [e.target.name]: e.target.value
    });
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const { id, name, type, description } = classDetails;

    if (id === '') {
      const body = JSON.stringify({ name, type, description });
      const res = await fetch('/api/class/create', {
        method: "POST",
        headers: {
          'content-Type': 'application/json'
        },
        body: body
      });
      const data = await res.json();
      if (data.class) {
        setClassList(prev => [...prev, { ...data.class, _count: { classStudents: 0 } }]);
        setClassDetails({ id: '', name: '', type: 'ADMINISTRATIVE', description: '' });
      }
    } else {
      const body = JSON.stringify({ name, type, description });
      await fetch(`/api/class/${id}`, {
        method: "PATCH",
        headers: {
          'content-Type': 'application/json'
        },
        body: body
      });
      const classListt = [...classList];
      const index = classList.findIndex(v => v.id === Number(id));
      classListt[index] = { ...classListt[index], name, type, description };
      setClassList(classListt);
      setClassDetails({ id: '', name: '', type: 'ADMINISTRATIVE', description: '' });
    }
  };

  const onDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this class?')) {
      await fetch(`/api/class/${id}`, {
        method: "DELETE"
      });
      let classListDemo = [...classList];
      let yo = classListDemo.filter((c => c.id !== id));
      setClassList(yo);
    }
  };

  const onUpdate = (cls: ClassType) => {
    setClassDetails({
      id: cls.id.toString(),
      name: cls.name,
      type: cls.type,
      description: cls.description || ''
    });
  };

  const filteredClasses = activeTab === 'all' 
    ? classList 
    : classList.filter(c => c.type === activeTab);

  return (
    <section className={styles.student}>
      <div className={styles.formDiv}>
        <div className={styles.formHeader}>
          <h2>Class Management</h2>
          <div style={{ display: 'flex', gap: '10px' }}>
            <Link href="/student" passHref>
              <a className={styles.backButton}>Manage Students</a>
            </Link>
            <Link href="/" passHref>
              <a className={styles.backButton}>Back to Home</a>
            </Link>
          </div>
        </div>
        <form onSubmit={onSubmit}>
          <input 
            type="text" 
            name="name" 
            onChange={onChange} 
            value={classDetails.name} 
            placeholder='Class Name' 
            required 
          />
          <select name="type" onChange={onChange} value={classDetails.type}>
            <option value="ADMINISTRATIVE">Administrative Class</option>
            <option value="INTEREST">Interest Class</option>
          </select>
          <textarea 
            name="description" 
            onChange={onChange} 
            value={classDetails.description} 
            placeholder='Description' 
            rows={3} 
          />
          <input type="submit" value={classDetails.id ? 'Update Class' : 'Add Class'} />
        </form>
      </div>
      <div className={styles.studentList}>
        <div className={styles.tableHeader}>
          <h2>Class List</h2>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <span className={styles.studentCount}>{filteredClasses.length} classes</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '10px', marginBottom: '1.5rem' }}>
          <button 
            className={`${styles.tabButton} ${activeTab === 'all' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('all')}
          >
            All
          </button>
          <button 
            className={`${styles.tabButton} ${activeTab === 'ADMINISTRATIVE' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('ADMINISTRATIVE')}
          >
            Administrative
          </button>
          <button 
            className={`${styles.tabButton} ${activeTab === 'INTEREST' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('INTEREST')}
          >
            Interest
          </button>
        </div>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Type</th>
              <th>Students</th>
              <th>Description</th>
              <th>View</th>
              <th>Edit</th>
              <th>Delete</th>
            </tr>
          </thead>
          <tbody>
            {filteredClasses.map((c, i) => (
              <tr key={i}>
                <td>{c.id}</td>
                <td>{c.name}</td>
                <td>
                  <span className={`${styles.badge} ${c.type === 'ADMINISTRATIVE' ? styles.adminBadge : styles.interestBadge}`}>
                    {c.type === 'ADMINISTRATIVE' ? '行政班' : '兴趣班'}
                  </span>
                </td>
                <td>{c._count.classStudents}</td>
                <td>{c.description || '-'}</td>
                <td>
                  <Link href={`/class/${c.id}`}>
                    <a style={{ color: '#667eea', cursor: 'pointer' }}>
                      <MdPeople style={{ fontSize: '1.2rem' }} />
                    </a>
                  </Link>
                </td>
                <td><MdEdit onClick={() => onUpdate(c)} style={{ cursor: 'pointer' }} /></td>
                <td><MdOutlineDeleteOutline onClick={() => onDelete(c.id)} style={{ cursor: 'pointer' }} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export const getServerSideProps: GetServerSideProps = async (ctx) => {
  const classes = await prisma.class.findMany({
    include: {
      _count: {
        select: { classStudents: true },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  return {
    props: {
      classes: JSON.parse(JSON.stringify(classes)),
    }
  };
};

export default ClassPage;
