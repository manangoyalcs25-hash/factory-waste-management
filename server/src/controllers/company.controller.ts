import { Request, Response } from 'express';
import { prisma } from '../services/prisma';

export const getCompanies = async (req: Request, res: Response): Promise<void> => {
  try {
    const { type, industry, search } = req.query;

    const where: any = {};
    if (type) where.type = String(type);
    if (industry) where.industry = String(industry);
    if (search) {
      where.OR = [
        { name: { contains: String(search) } },
        { industry: { contains: String(search) } }
      ];
    }

    const companies = await prisma.company.findMany({
      where,
      include: {
        _count: {
          select: { inventories: true, users: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ success: true, count: companies.length, data: companies });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getCompanyById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const company = await prisma.company.findUnique({
      where: { id },
      include: {
        inventories: true,
        users: { select: { id: true, name: true, email: true, role: true } },
        wasteLogs: { orderBy: { createdAt: 'desc' }, take: 12 }
      }
    });

    if (!company) {
      res.status(404).json({ success: false, message: 'Company not found' });
      return;
    }

    res.json({ success: true, data: company });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const createCompany = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, type = 'GENERATOR', industry, address, phone, email, verified = false } = req.body;

    if (!name || !industry) {
      res.status(400).json({ success: false, message: 'Company name and industry are required' });
      return;
    }

    const company = await prisma.company.create({
      data: { name, type, industry, address, phone, email, verified }
    });

    res.status(201).json({ success: true, data: company });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const updateCompany = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { name, type, industry, address, phone, email, verified } = req.body;

    const company = await prisma.company.update({
      where: { id },
      data: { name, type, industry, address, phone, email, verified }
    });

    res.json({ success: true, data: company });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const deleteCompany = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    // Safely remove or decouple related records before deleting
    await prisma.materialInventory.deleteMany({ where: { companyId: id } });
    await prisma.wasteLog.deleteMany({ where: { companyId: id } });
    await prisma.user.updateMany({ where: { companyId: id }, data: { companyId: null } });
    await prisma.company.delete({ where: { id } });
    res.json({ success: true, message: 'Company deleted successfully' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};
