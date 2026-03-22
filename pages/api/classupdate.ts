import type { NextApiRequest, NextApiResponse } from 'next'
import {prisma} from '../../lib/prisma'
type Data = {
    message: string,
    class?:{}
}

export default async (req: NextApiRequest, res: NextApiResponse<Data>)=> {
    console.log(req.body);
    const updatedData = req.body
    if(req.method !== 'PATCH'){
        return res.status(405).json({message:'Method not allowed'})
    }
    const classUpdate = await prisma.class.update({
        where:{
            id:parseInt(updatedData.id)
        },
        data:{
            name:updatedData.name,
            type:updatedData.type,
            description:updatedData.description || null,
            grade:updatedData.grade || null
        }
    })
    
    res.status(200).json({message: 'Class updated successfully.',class:classUpdate })
}
