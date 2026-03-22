import type { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '../../../lib/prisma';

type Data = {
  message: string;
  classLeader?: {};
};

export default async (req: NextApiRequest, res: NextApiResponse<Data>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const { studentId, classId, role } = req.body;

    const classStudent = await prisma.classStudent.findUnique({
      where: {
        studentId_classId: {
          studentId,
          classId,
        },
      },
    });

    if (!classStudent) {
      return res.status(400).json({ message: 'Student is not in this class' });
    }

    const existingLeader = await prisma.classLeader.findUnique({
      where: {
        studentId_classId_role: {
          studentId,
          classId,
          role,
        },
      },
    });

    if (existingLeader) {
      return res.status(400).json({ message: 'Student already has this role in this class' });
    }

    const classLeader = await prisma.classLeader.create({
      data: {
        studentId,
        classId,
        role,
      },
    });

    return res.status(201).json({ message: 'Class leader set successfully', classLeader });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}
