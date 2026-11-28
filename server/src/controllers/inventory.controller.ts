import { Request, Response } from 'express';
import { prisma } from '../services/prisma';
import { AuthRequest } from '../middlewares/auth.middleware';

export const getInventory = async (req: Request, res: Response): Promise<void> => {
  try {
    const { category, status, companyId, search } = req.query;

    const where: any = {};
    if (category) where.category = String(category);
    if (status) where.status = String(status);
    if (companyId) where.companyId = String(companyId);
    if (search) {
      where.OR = [
        { title: { contains: String(search) } },
        { description: { contains: String(search) } },
        { category: { contains: String(search) } }
      ];
    }

    const inventory = await prisma.materialInventory.findMany({
      where,
      include: {
        company: {
          select: { id: true, name: true, industry: true, verified: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ success: true, count: inventory.length, data: inventory });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getInventoryItem = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const item = await prisma.materialInventory.findUnique({
      where: { id },
      include: {
        company: true
      }
    });

    if (!item) {
      res.status(404).json({ success: false, message: 'Inventory item not found' });
      return;
    }

    res.json({ success: true, data: item });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const createInventoryItem = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, description, category, quantity, unit = 'kg', pricePerUnit = 0, companyId } = req.body;

    let targetCompanyId = companyId || req.user?.companyId;

    if (!title || !category || quantity === undefined) {
      res.status(400).json({ success: false, message: 'Title, category, and quantity are required' });
      return;
    }

    if (!targetCompanyId) {
      const firstComp = await prisma.company.findFirst();
      if (firstComp) targetCompanyId = firstComp.id;
    }

    if (!targetCompanyId) {
      res.status(400).json({ success: false, message: 'A valid companyId is required' });
      return;
    }

    const item = await prisma.materialInventory.create({
      data: {
        title,
        description,
        category,
        quantity: Number(quantity),
        unit,
        pricePerUnit: Number(pricePerUnit),
        companyId: targetCompanyId
      },
      include: { company: true }
    });

    res.status(201).json({ success: true, data: item });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const updateInventoryItem = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { title, description, category, quantity, unit, pricePerUnit, status } = req.body;

    const existing = await prisma.materialInventory.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ success: false, message: 'Item not found' });
      return;
    }

    // Role check: if not admin, ensure belongs to user company
    if (req.user?.role !== 'ADMIN' && req.user?.companyId && req.user.companyId !== existing.companyId) {
      res.status(403).json({ success: false, message: 'Unauthorized to modify this inventory item' });
      return;
    }

    const updated = await prisma.materialInventory.update({
      where: { id },
      data: {
        title: title ?? existing.title,
        description: description ?? existing.description,
        category: category ?? existing.category,
        quantity: quantity !== undefined ? Number(quantity) : existing.quantity,
        unit: unit ?? existing.unit,
        pricePerUnit: pricePerUnit !== undefined ? Number(pricePerUnit) : existing.pricePerUnit,
        status: status ?? existing.status
      }
    });

    res.json({ success: true, data: updated });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const deleteInventoryItem = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const existing = await prisma.materialInventory.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ success: false, message: 'Item not found' });
      return;
    }

    if (req.user?.role !== 'ADMIN' && req.user?.companyId && req.user.companyId !== existing.companyId) {
      res.status(403).json({ success: false, message: 'Unauthorized to delete this inventory item' });
      return;
    }

    await prisma.materialInventory.delete({ where: { id } });
    res.json({ success: true, message: 'Inventory item deleted successfully' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};
