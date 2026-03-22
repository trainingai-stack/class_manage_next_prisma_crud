import type { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '../../../lib/prisma';

type Data = {
  message: string;
  class?: any;
};

export default async (req: NextApiRequest, res: NextApiResponse<Data>) => {
  const { id } = req.query;

  if (req.method === 'GET') {
    try {
      const classData = await prisma.class.findUnique({
        where: { id: Number(id) },
        include: {
          classStudents: {
            include: {
              student: true,
            },
          },
          classLeaders: {
            include: {
              student: true,
            },
          },
        },
      });

      if (classData) {
        return res.status(200).json({ message: 'Class fetched successfully', class: classData });
      } else {
        return res.status(404).json({ message: 'Class not found' });
      }
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  } else if (req.method === 'PATCH') {
    const { name, type, description } = req.body;
    try {
      const updatedClass = await prisma.class.update({
        where: { id: Number(id) },
        data: { name, type, description },
      });

      return res.status(200).json({ message: 'Class updated successfully', class: updatedClass });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  } else if (req.method === 'DELETE') {
    try {
      await prisma.class.delete({
        where: { id: Number(id) },
      });

      return res.status(200).json({ message: 'Class deleted successfully' });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  } else {
    return res.status(405).json({ message: 'Method not allowed' });
  }
}
