import type { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '../../../lib/prisma';

type Data = {
  message: string;
};

export default async (req: NextApiRequest, res: NextApiResponse<Data>) => {
  if (req.method !== 'DELETE') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const { studentId, classId } = req.body;

    await prisma.classStudent.delete({
      where: {
        studentId_classId: {
          studentId,
          classId,
        },
      },
    });

    return res.status(200).json({ message: 'Student removed from class successfully' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}
