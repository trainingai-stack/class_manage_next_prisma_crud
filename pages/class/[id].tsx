import styles from '../../styles/Home.module.scss'
import { prisma } from '../../lib/prisma';
import { GetServerSideProps } from 'next'
import React, { useState, useEffect } from 'react';
import { MdOutlineDeleteOutline, MdArrowBack, MdDownload } from "react-icons/md";
import Link from 'next/link';

type ClassData = {
  id: number;
  name: string;
  type: string;
  description: string | null;
  classStudents: {
    id: number;
    studentId: number;
    classId: number;
    student: {
      id: number;
      name: string;
      roll_no: number;
      gender: string | null;
      age: number | null;
    };
  }[];
  classLeaders: {
    id: number;
    studentId: number;
    classId: number;
    role: string;
    student: {
      id: number;
      name: string;
    };
  }[];
};

type Student = {
  id: number;
  name: string;
  roll_no: number;
  gender: string | null;
  age: number | null;
  classStudents: {
    classId: number;
    class: {
      type: string;
    };
  }[];
};

type PropType = {
  classData: ClassData;
  allStudents: Student[];
};

const ClassDetailPage = (props: PropType) => {
  const { classData, allStudents } = props;
  const [classStudents, setClassStudents] = useState(classData.classStudents);
  const [classLeaders, setClassLeaders] = useState(classData.classLeaders);
  const [availableStudents, setAvailableStudents] = useState<Student[]>([]);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [leaderRole, setLeaderRole] = useState('');
  const [leaderStudent, setLeaderStudent] = useState('');

  useEffect(() => {
    const classStudentIds = classStudents.map(cs => cs.studentId);
    const filtered = allStudents.filter(s => !classStudentIds.includes(s.id));
    setAvailableStudents(filtered);
  }, [classStudents, allStudents]);

  const addStudentToClass = async () => {
    if (!selectedStudent) return;

    const res = await fetch('/api/class-student/add', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        studentId: Number(selectedStudent),
        classId: classData.id
      })
    });

    const data = await res.json();
    if (res.ok) {
      const student = allStudents.find(s => s.id === Number(selectedStudent));
      if (student) {
        setClassStudents(prev => [...prev, {
          id: Date.now(),
          studentId: student.id,
          classId: classData.id,
          student: {
            id: student.id,
            name: student.name,
            roll_no: student.roll_no,
            gender: student.gender,
            age: student.age
          }
        }]);
        setSelectedStudent('');
      }
    } else {
      alert(data.message);
    }
  };

  const removeStudentFromClass = async (studentId: number) => {
    if (!confirm('Are you sure you want to remove this student from the class?')) return;

    await fetch('/api/class-student/remove', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        studentId,
        classId: classData.id
      })
    });

    setClassStudents(prev => prev.filter(cs => cs.studentId !== studentId));
  };

  const setClassLeader = async () => {
    if (!leaderStudent || !leaderRole) return;

    const res = await fetch('/api/class-leader/set', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        studentId: Number(leaderStudent),
        classId: classData.id,
        role: leaderRole
      })
    });

    const data = await res.json();
    if (res.ok) {
      const student = classStudents.find(cs => cs.studentId === Number(leaderStudent));
      if (student) {
        setClassLeaders(prev => [...prev, {
          id: Date.now(),
          studentId: student.studentId,
          classId: classData.id,
          role: leaderRole,
          student: {
            id: student.student.id,
            name: student.student.name
          }
        }]);
        setLeaderRole('');
        setLeaderStudent('');
      }
    } else {
      alert(data.message);
    }
  };

  const removeClassLeader = async (studentId: number, role: string) => {
    if (!confirm('Are you sure you want to remove this class leader?')) return;

    await fetch('/api/class-leader/remove', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        studentId,
        classId: classData.id,
        role
      })
    });

    setClassLeaders(prev => prev.filter(cl => !(cl.studentId === studentId && cl.role === role)));
  };

  const exportStudents = () => {
    const headers = ['ID', 'Name', 'Roll No', 'Gender', 'Age'];
    const rows = classStudents.map(cs => [
      cs.student.id,
      cs.student.name,
      cs.student.roll_no,
      cs.student.gender || '-',
      cs.student.age || '-'
    ]);

    const csvContent = [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');

    const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${classData.name}_students.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const isStudentInAdminClass = (student: Student) => {
    return student.classStudents.some(cs => cs.class.type === 'ADMINISTRATIVE');
  };

  return (
    <section className={styles.classDetail}>
      <div className={styles.classHeader}>
        <Link href="/class">
          <a className={styles.backButton}>
            <MdArrowBack /> Back to Classes
          </a>
        </Link>
        <div>
          <h1>{classData.name}</h1>
          <span className={`${styles.badge} ${classData.type === 'ADMINISTRATIVE' ? styles.adminBadge : styles.interestBadge}`}>
            {classData.type === 'ADMINISTRATIVE' ? '行政班' : '兴趣班'}
          </span>
          {classData.description && <p>{classData.description}</p>}
        </div>
      </div>

      <div className={styles.classContent}>
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2>Class Students ({classStudents.length})</h2>
            <button className={styles.exportButton} onClick={exportStudents}>
              <MdDownload /> Export CSV
            </button>
          </div>
          
          <div className={styles.addStudentForm}>
            <select 
              value={selectedStudent} 
              onChange={(e) => setSelectedStudent(e.target.value)}
            >
              <option value="">Select student to add</option>
              {availableStudents.map(student => (
                <option 
                  key={student.id} 
                  value={student.id}
                  disabled={classData.type === 'ADMINISTRATIVE' && isStudentInAdminClass(student)}
                >
                  {student.name} (Roll: {student.roll_no})
                  {classData.type === 'ADMINISTRATIVE' && isStudentInAdminClass(student) && ' - Already in admin class'}
                </option>
              ))}
            </select>
            <button className={styles.actionButton} onClick={addStudentToClass}>
              Add Student
            </button>
          </div>

          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Roll No</th>
                <th>Gender</th>
                <th>Age</th>
                <th>Roles</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {classStudents.map((cs, i) => (
                <tr key={i}>
                  <td>{cs.student.id}</td>
                  <td>{cs.student.name}</td>
                  <td>{cs.student.roll_no}</td>
                  <td>{cs.student.gender || '-'}</td>
                  <td>{cs.student.age || '-'}</td>
                  <td>
                    {classLeaders.filter(cl => cl.studentId === cs.studentId).map(cl => (
                      <span key={cl.id} className={styles.leaderBadge}>
                        {cl.role}
                      </span>
                    ))}
                  </td>
                  <td>
                    <MdOutlineDeleteOutline 
                      onClick={() => removeStudentFromClass(cs.studentId)} 
                      style={{ cursor: 'pointer' }} 
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className={styles.section}>
          <h2>Class Leaders</h2>
          
          <div className={styles.addStudentForm}>
            <select 
              value={leaderStudent} 
              onChange={(e) => setLeaderStudent(e.target.value)}
            >
              <option value="">Select student</option>
              {classStudents.map(cs => (
                <option key={cs.studentId} value={cs.studentId}>
                  {cs.student.name}
                </option>
              ))}
            </select>
            <input 
              type="text" 
              placeholder="Role (e.g., Monitor, Vice-Monitor)"
              value={leaderRole}
              onChange={(e) => setLeaderRole(e.target.value)}
            />
            <button className={styles.actionButton} onClick={setClassLeader}>
              Set Leader
            </button>
          </div>

          <div className={styles.leadersList}>
            {classLeaders.map((cl, i) => (
              <div key={i} className={styles.leaderCard}>
                <span className={styles.leaderName}>{cl.student.name}</span>
                <span className={styles.leaderRole}>{cl.role}</span>
                <MdOutlineDeleteOutline 
                  onClick={() => removeClassLeader(cl.studentId, cl.role)} 
                  style={{ cursor: 'pointer' }} 
                />
              </div>
            ))}
            {classLeaders.length === 0 && (
              <p className={styles.emptyMessage}>No class leaders set yet</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export const getServerSideProps: GetServerSideProps = async (ctx) => {
  const { id } = ctx.params!;
  
  const classData = await prisma.class.findUnique({
    where: { id: Number(id) },
    include: {
      classStudents: {
        include: {
          student: {
            select: {
              id: true,
              name: true,
              roll_no: true,
              gender: true,
              age: true,
            }
          }
        }
      },
      classLeaders: {
        include: {
          student: {
            select: {
              id: true,
              name: true,
            }
          }
        }
      }
    }
  });

  if (!classData) {
    return {
      notFound: true
    };
  }

  const allStudents = await prisma.student.findMany({
    include: {
      classStudents: {
        include: {
          class: {
            select: {
              type: true
            }
          }
        }
      }
    }
  });

  return {
    props: {
      classData: JSON.parse(JSON.stringify(classData)),
      allStudents: JSON.parse(JSON.stringify(allStudents)),
    }
  };
};

export default ClassDetailPage;
