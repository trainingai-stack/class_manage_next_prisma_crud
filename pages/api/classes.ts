import type { NextApiRequest, NextApiResponse } from 'next'
import {prisma} from '../../lib/prisma'

type Data = {
   message: string,
   classes?:any[]
}

export default async (req: NextApiRequest, res: NextApiResponse<Data>)=> {
    if(req.method !== 'GET'){
        return res.status(405).json({message:'Method not allowed'})
    }
    
    const classes = await prisma.class.findMany({
        include: {
            memberships: {
                include: {
                    student: true
                }
            },
            leadershipRoles: {
                include: {
                    student: true
                }
            }
        },
        orderBy: {
            createdAt: 'desc'
        }
    })
    
    return res.status(200).json({message:'Classes fetched successfully',classes})
}
