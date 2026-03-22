import type { NextApiRequest, NextApiResponse } from 'next'
import {prisma} from '../../lib/prisma'

type Data = {
   message: string,
   student?:{}
}

export default async (req: NextApiRequest, res: NextApiResponse<Data>)=> {
    if(req.method !== 'POST'){
        return res.status(405).json({message:'Method not allowed'})
    }
    console.log(req.body);
    const { name, roll_no, city, gender, age, special_notes } = req.body;
    const studentCreate=await prisma.student.create({
        data:{
            name,
            roll_no: parseInt(roll_no),
            city,
            gender: gender || null,
            age: age ? parseInt(age) : null,
            special_notes: special_notes || null
        }
    })
    console.log(studentCreate);
    
    return res.status(201).json({message:'Student saved successfully',student:studentCreate})
}
