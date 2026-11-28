import { Request, Response } from 'express';
import { prisma } from '../services/prisma';
import { AuthRequest } from '../middlewares/auth.middleware';

export const getOrders = async (req: Request, res: Response): Promise<void> => {
  try {
    const { status, buyerId, sellerId, search } = req.query;

    const where: any = {};
    if (status) where.status = String(status);
    if (buyerId) where.buyerId = String(buyerId);
    if (sellerId) where.sellerId = String(sellerId);
    if (search) {
      where.OR = [
        { orderNumber: { contains: String(search) } },
        { materialName: { contains: String(search) } }
      ];
    }

    const orders = await prisma.order.findMany({
      where,
      include: {
        buyer: { select: { id: true, name: true, email: true, company: true } },
        seller: { select: { id: true, name: true, email: true, company: true } },
        material: true
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ success: true, count: orders.length, data: orders });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getOrderById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        buyer: { select: { id: true, name: true, email: true, company: true } },
        seller: { select: { id: true, name: true, email: true, company: true } },
        material: true
      }
    });

    if (!order) {
      res.status(404).json({ success: false, message: 'Order not found' });
      return;
    }

    res.json({ success: true, data: order });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const createOrder = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { materialName, quantity, unit = 'kg', totalPrice = 0, deliveryDate, notes, materialId, sellerId } = req.body;

    if (!materialName || !quantity) {
      res.status(400).json({ success: false, message: 'materialName and quantity are required' });
      return;
    }

    let buyerId = req.user?.id;
    if (!buyerId) {
      const firstUser = await prisma.user.findFirst();
      if (firstUser) buyerId = firstUser.id;
    }
    if (!buyerId) {
      res.status(401).json({ success: false, message: 'User required to place an order' });
      return;
    }

    // Generate readable orderNumber e.g. ORD-1027
    const count = await prisma.order.count();
    const orderNumber = `ORD-${1000 + count + 1}`;

    // If materialId is provided, optionally deduct quantity or mark status
    let finalSellerId = sellerId;
    if (materialId) {
      const material = await prisma.materialInventory.findUnique({
        where: { id: materialId },
        include: { company: { include: { users: true } } }
      });
      if (material && material.company?.users?.length) {
        finalSellerId = material.company.users[0].id;
      }
    }

    const order = await prisma.order.create({
      data: {
        orderNumber,
        materialName,
        quantity: Number(quantity),
        unit,
        totalPrice: Number(totalPrice),
        status: 'Pending',
        deliveryDate,
        notes,
        materialId,
        buyerId,
        sellerId: finalSellerId
      },
      include: {
        buyer: { select: { id: true, name: true, email: true, company: true } },
        seller: { select: { id: true, name: true, email: true, company: true } },
        material: true
      }
    });

    res.status(201).json({ success: true, data: order });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const updateOrderStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status, deliveryDate, notes } = req.body;

    const existing = await prisma.order.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ success: false, message: 'Order not found' });
      return;
    }

    const updated = await prisma.order.update({
      where: { id },
      data: {
        status: status ?? existing.status,
        deliveryDate: deliveryDate ?? existing.deliveryDate,
        notes: notes ?? existing.notes
      },
      include: {
        buyer: { select: { id: true, name: true, email: true, company: true } },
        seller: { select: { id: true, name: true, email: true, company: true } }
      }
    });

    res.json({ success: true, data: updated });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const deleteOrder = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    await prisma.order.delete({ where: { id } });
    res.json({ success: true, message: 'Order deleted successfully' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};
