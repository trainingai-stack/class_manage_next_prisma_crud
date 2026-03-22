import type { NextApiRequest, NextApiResponse } from 'next'
import {prisma} from '../../lib/prisma'

type Data = {
   message: string,
   membership?:any
}

export default async (req: NextApiRequest, res: NextApiResponse<Data>)=> {
    if(req.method === 'POST'){
        // 添加学生到班级
        const { studentId, classId } = req.body;
        
        // 获取班级信息
        const classInfo = await prisma.class.findUnique({
            where: { id: parseInt(classId) }
        });
        
        if(!classInfo){
            return res.status(404).json({message:'Class not found'})
        }
        
        // 如果是行政班，检查学生是否已经在其他行政班
        if(classInfo.type === 'ADMINISTRATIVE'){
            const existingAdminClass = await prisma.classMembership.findFirst({
                where: {
                    studentId: parseInt(studentId),
                    class: {
                        type: 'ADMINISTRATIVE'
                    }
                },
                include: {
                    class: true
                }
            });
            
            if(existingAdminClass){
                return res.status(400).json({
                    message:`Student is already in administrative class: ${existingAdminClass.class.name}`
                })
            }
        }
        
        // 检查是否已经在该班级
        const existingMembership = await prisma.classMembership.findFirst({
            where: {
                studentId: parseInt(studentId),
                classId: parseInt(classId)
            }
        });
        
        if(existingMembership){
            return res.status(400).json({message:'Student is already in this class'})
        }
        
        const membership = await prisma.classMembership.create({
            data:{
                studentId: parseInt(studentId),
                classId: parseInt(classId)
            },
            include: {
                student: true,
                class: true
            }
        })
        
        return res.status(201).json({message:'Student added to class successfully',membership})
    }
    
    if(req.method === 'DELETE'){
        // 从班级移除学生
        const { studentId, classId } = JSON.parse(req.body);
        
        await prisma.classMembership.deleteMany({
            where: {
                studentId: parseInt(studentId),
                classId: parseInt(classId)
            }
        })
        
        return res.status(200).json({message:'Student removed from class successfully'})
    }
    
    return res.status(405).json({message:'Method not allowed'})
}
