import type { NextApiRequest, NextApiResponse } from 'next'
import {prisma} from '../../lib/prisma'

type Data = {
   message: string,
   role?:any
}

export default async (req: NextApiRequest, res: NextApiResponse<Data>)=> {
    if(req.method === 'POST'){
        // 设置班干部
        const { classId, studentId, role } = req.body;
        
        // 检查学生是否在该班级
        const membership = await prisma.classMembership.findFirst({
            where: {
                studentId: parseInt(studentId),
                classId: parseInt(classId)
            }
        });
        
        if(!membership){
            return res.status(400).json({message:'Student is not a member of this class'})
        }
        
        // 检查该职位是否已被占用
        const existingRole = await prisma.leadershipRole.findFirst({
            where: {
                classId: parseInt(classId),
                role: role
            }
        });
        
        if(existingRole){
            // 更新现有职位
            const updatedRole = await prisma.leadershipRole.update({
                where: { id: existingRole.id },
                data: { studentId: parseInt(studentId) },
                include: {
                    student: true,
                    class: true
                }
            });
            return res.status(200).json({message:'Leadership role updated successfully',role:updatedRole})
        }
        
        // 创建新职位
        const newRole = await prisma.leadershipRole.create({
            data:{
                classId: parseInt(classId),
                studentId: parseInt(studentId),
                role: role
            },
            include: {
                student: true,
                class: true
            }
        })
        
        return res.status(201).json({message:'Leadership role assigned successfully',role:newRole})
    }
    
    if(req.method === 'DELETE'){
        // 移除班干部
        const { classId, role } = JSON.parse(req.body);
        
        await prisma.leadershipRole.deleteMany({
            where: {
                classId: parseInt(classId),
                role: role
            }
        })
        
        return res.status(200).json({message:'Leadership role removed successfully'})
    }
    
    return res.status(405).json({message:'Method not allowed'})
}
