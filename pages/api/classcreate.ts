import type { NextApiRequest, NextApiResponse } from 'next'
import {prisma} from '../../lib/prisma'

type Data = {
   message: string,
   class?:{}
}

export default async (req: NextApiRequest, res: NextApiResponse<Data>)=> {
    if(req.method !== 'POST'){
        return res.status(405).json({message:'Method not allowed'})
    }
    console.log(req.body);
    const { name, type, description, grade } = req.body;
    const classCreate=await prisma.class.create({
        data:{
            name,
            type,
            description: description || null,
            grade: grade || null
        }
    })
    console.log(classCreate);
    
    return res.status(201).json({message:'Class created successfully',class:classCreate})
}
