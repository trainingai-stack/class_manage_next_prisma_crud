import type { NextApiRequest, NextApiResponse } from 'next'
import {prisma} from '../../lib/prisma'

type Data = {
   message: string,
   students?:any[]
}

export default async (req: NextApiRequest, res: NextApiResponse<Data>)=> {
    if(req.method !== 'GET'){
        return res.status(405).json({message:'Method not allowed'})
    }
    
    const students = await prisma.student.findMany({
        include: {
            classMemberships: {
                include: {
                    class: true
                }
            }
        },
        orderBy: {
            name: 'asc'
        }
    })
    
    return res.status(200).json({message:'Students fetched successfully',students})
}
