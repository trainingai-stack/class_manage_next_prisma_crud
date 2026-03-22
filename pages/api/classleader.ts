import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '../../lib/prisma'

type Data = {
    message: string
    data?: any
}

export default async (req: NextApiRequest, res: NextApiResponse<Data>) => {
    if (req.method === 'POST') {
        const { classId, studentId, position } = req.body
        if (!classId || !studentId || !position) {
            return res.status(400).json({ message: 'classId, studentId and position are required' })
        }

        const isMember = await prisma.classStudent.findUnique({
            where: { classId_studentId: { classId, studentId } }
        })
        if (!isMember) {
            return res.status(400).json({ message: '该学生不在班级中，无法设为班干部' })
        }

        const existingLeader = await prisma.classLeader.findUnique({
            where: { classId_position: { classId, position } }
        })
        if (existingLeader) {
            const updated = await prisma.classLeader.update({
                where: { id: existingLeader.id },
                data: { studentId },
                include: { student: true }
            })
            return res.status(200).json({ message: '班干部已更新', data: updated })
        }

        const leader = await prisma.classLeader.create({
            data: { classId, studentId, position },
            include: { student: true }
        })
        return res.status(201).json({ message: '班干部设置成功', data: leader })
    }

    if (req.method === 'DELETE') {
        const { classId, position } = JSON.parse(req.body)
        if (!classId || !position) {
            return res.status(400).json({ message: 'classId and position are required' })
        }

        await prisma.classLeader.delete({
            where: { classId_position: { classId, position } }
        })
        return res.status(200).json({ message: '班干部已移除' })
    }

    if (req.method === 'GET') {
        const { classId } = req.query
        if (!classId) {
            return res.status(400).json({ message: 'classId is required' })
        }

        const leaders = await prisma.classLeader.findMany({
            where: { classId: Number(classId) },
            include: { student: true }
        })
        return res.status(200).json({ message: 'Success', data: leaders })
    }

    return res.status(405).json({ message: 'Method not allowed' })
}
