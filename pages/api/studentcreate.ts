import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '../../lib/prisma'

type Data = {
    message: string,
    student?: {}
}

export default async (req: NextApiRequest, res: NextApiResponse<Data>) => {
    if (req.method !== 'POST') {
        return res.status(405).json({ message: 'Method not allowed' })
    }
    console.log(req.body);
    const studentCreate = await prisma.student.create({
        data: {
            name: req.body.name,
            roll_no: req.body.roll_no,
            city: req.body.city,
            gender: req.body.gender || '',
            age: req.body.age || null,
            specialNotes: req.body.specialNotes || ''
        }
    })
    console.log(studentCreate);

    return res.status(201).json({ message: 'Student saved successu', student: studentCreate })
}
