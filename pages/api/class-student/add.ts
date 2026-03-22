import type { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '../../../lib/prisma';

type Data = {
  message: string;
  classStudent?: {};
};

export default async (req: NextApiRequest, res: NextApiResponse<Data>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const { studentId, classId } = req.body;

    const classData = await prisma.class.findUnique({
      where: { id: classId },
    });

    if (!classData) {
      return res.status(404).json({ message: 'Class not found' });
    }

    if (classData.type === 'ADMINISTRATIVE') {
      const existingAdminClass = await prisma.classStudent.findFirst({
        where: {
        studentId,
        class: {
          type: 'ADMINISTRATIVE',
        },
      },
    });

    if (existingAdminClass && existingAdminClass.classId !== classId) {
      return res.status(400).json({ message: 'Student can only be in one administrative class' });
    }
  }

    const existingEnrollment = await prisma.classStudent.findUnique({
      where: {
        studentId_classId: {
          studentId,
          classId,
        },
      },
    });

    if (existingEnrollment) {
      return res.status(400).json({ message: 'Student already in this class' });
    }

    const classStudent = await prisma.classStudent.create({
      data: {
        studentId,
        classId,
      },
    });

    return res.status(201).json({ message: 'Student added to class successfully', classStudent });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}
