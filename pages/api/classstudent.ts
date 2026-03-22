import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '../../lib/prisma'

type Data = {
    message: string
    data?: any
}

export default async (req: NextApiRequest, res: NextApiResponse<Data>) => {
    if (req.method === 'POST') {
        const { classId, studentId } = req.body
        if (!classId || !studentId) {
            return res.status(400).json({ message: 'classId and studentId are required' })
        }

        const classInfo = await prisma.class.findUnique({ where: { id: classId } })
        if (!classInfo) {
            return res.status(404).json({ message: 'Class not found' })
        }

        if (classInfo.type === 'ADMIN') {
            const existingAdminClass = await prisma.classStudent.findFirst({
                where: {
                    studentId,
                    class: { type: 'ADMIN' }
                }
            })
            if (existingAdminClass) {
                return res.status(400).json({ message: '该学生已加入其他行政班，一个学生只能加入一个行政班' })
            }
        }

        const existingMember = await prisma.classStudent.findUnique({
            where: { classId_studentId: { classId, studentId } }
        })
        if (existingMember) {
            return res.status(400).json({ message: '该学生已在班级中' })
        }

        const classStudent = await prisma.classStudent.create({
            data: { classId, studentId },
            include: { student: true }
        })
        return res.status(201).json({ message: '学生加入班级成功', data: classStudent })
    }

    if (req.method === 'DELETE') {
        const { classId, studentId } = JSON.parse(req.body)
        if (!classId || !studentId) {
            return res.status(400).json({ message: 'classId and studentId are required' })
        }

        await prisma.classLeader.deleteMany({
            where: { classId, studentId }
        })

        await prisma.classStudent.delete({
            where: { classId_studentId: { classId, studentId } }
        })
        return res.status(200).json({ message: '学生已从班级移除' })
    }

    if (req.method === 'GET') {
        const { classId } = req.query
        if (!classId) {
            return res.status(400).json({ message: 'classId is required' })
        }

        const students = await prisma.classStudent.findMany({
            where: { classId: Number(classId) },
            include: {
                student: true
            }
        })
        return res.status(200).json({ message: 'Success', data: students })
    }

    return res.status(405).json({ message: 'Method not allowed' })
}
