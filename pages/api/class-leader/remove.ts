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
    const { studentId, classId, role } = req.body;

    await prisma.classLeader.delete({
      where: {
        studentId_classId_role: {
          studentId,
          classId,
          role,
        },
      },
    });

    return res.status(200).json({ message: 'Class leader removed successfully' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}
