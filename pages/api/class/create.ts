import type { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '../../../lib/prisma';

type Data = {
  message: string;
  class?: {};
};

export default async (req: NextApiRequest, res: NextApiResponse<Data>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const { name, type, description } = req.body;
    const newClass = await prisma.class.create({
      data: {
        name,
        type,
        description,
      },
    });

    return res.status(201).json({ message: 'Class created successfully', class: newClass });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}
