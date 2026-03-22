import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '../../lib/prisma'

type Data = {
    message: string
    class?: any
    classes?: any[]
}

export default async (req: NextApiRequest, res: NextApiResponse<Data>) => {
    if (req.method === 'GET') {
        const classes = await prisma.class.findMany({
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
                },
                _count: {
                    select: { students: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        })
        return res.status(200).json({ message: 'Success', classes: classes as any })
    }

    if (req.method === 'POST') {
        const { name, type } = req.body
        if (!name || !type) {
            return res.status(400).json({ message: 'Name and type are required' })
        }
        const newClass = await prisma.class.create({
            data: { name, type }
        })
        return res.status(201).json({ message: 'Class created successfully', class: newClass })
    }

    if (req.method === 'PATCH') {
        const { id, name, type } = req.body
        if (!id) {
            return res.status(400).json({ message: 'ID is required' })
        }
        const updatedClass = await prisma.class.update({
            where: { id },
            data: { name, type }
        })
        return res.status(200).json({ message: 'Class updated successfully', class: updatedClass })
    }

    if (req.method === 'DELETE') {
        const { id } = JSON.parse(req.body)
        if (!id) {
            return res.status(400).json({ message: 'ID is required' })
        }
        await prisma.class.delete({
            where: { id }
        })
        return res.status(200).json({ message: 'Class deleted successfully' })
    }

    return res.status(405).json({ message: 'Method not allowed' })
}
