import { Request, Response } from 'express';
import { prisma } from '../services/prisma';

export const getDashboardMetrics = async (req: Request, res: Response): Promise<void> => {
  try {
    // Aggregated waste logs
    const wasteLogs = await prisma.wasteLog.findMany({
      orderBy: { createdAt: 'asc' }
    });

    const totalWasteManaged = wasteLogs.reduce((acc, log) => acc + log.wasteGenerated, 0);
    const totalMaterialReused = wasteLogs.reduce((acc, log) => acc + log.materialReused, 0);
    const totalCo2Saved = wasteLogs.reduce((acc, log) => acc + log.co2Saved, 0);
    const reuseRate = totalWasteManaged > 0 ? Math.round((totalMaterialReused / totalWasteManaged) * 100) : 0;

    const activePartners = await prisma.company.count();
    const totalOrders = await prisma.order.count();
    const inventoryCount = await prisma.materialInventory.count();

    // 6-Month Trend
    const trendMap = new Map<string, { month: string; waste: number; reused: number }>();
    const monthOrder = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    wasteLogs.forEach(log => {
      const existing = trendMap.get(log.month) || { month: log.month, waste: 0, reused: 0 };
      existing.waste += log.wasteGenerated;
      existing.reused += log.materialReused;
      trendMap.set(log.month, existing);
    });

    const trend = Array.from(trendMap.values()).slice(-6);

    // Industry / Material Category Breakdown
    const inventories = await prisma.materialInventory.findMany();
    const categoryTotals: Record<string, number> = {};
    let totalQty = 0;

    inventories.forEach(item => {
      const cat = item.category || 'Other';
      categoryTotals[cat] = (categoryTotals[cat] || 0) + item.quantity;
      totalQty += item.quantity;
    });

    const colors: Record<string, string> = {
      Textile: '#00c878',
      Plastic: '#69e89a',
      Metal: '#37e47f',
      Chemical: '#1da57a',
      Other: '#c7d4d5'
    };

    const pie = Object.keys(categoryTotals).map(cat => ({
      name: cat,
      value: totalQty > 0 ? Math.round((categoryTotals[cat] / totalQty) * 100) : 0,
      color: colors[cat] || '#8ec5fc'
    }));

    res.json({
      success: true,
      data: {
        kpi: {
          totalWasteManaged: `${totalWasteManaged.toLocaleString()} MT`,
          materialReused: `${totalMaterialReused.toLocaleString()} MT`,
          reuseRate: `${reuseRate}%`,
          co2Impact: `${totalCo2Saved.toLocaleString()} MT`,
          activePartners,
          totalOrders,
          inventoryCount
        },
        trend: trend.length > 0 ? trend : [
          { month: 'Jan', waste: 1600, reused: 1050 },
          { month: 'Feb', waste: 2000, reused: 1450 },
          { month: 'Mar', waste: 2300, reused: 1750 },
          { month: 'Apr', waste: 2100, reused: 1600 },
          { month: 'May', waste: 2450, reused: 2050 },
          { month: 'Jun', waste: 2800, reused: 2350 }
        ],
        industryBreakdown: pie.length > 0 ? pie : [
          { name: 'Textile', value: 45, color: '#00c878' },
          { name: 'Plastic', value: 30, color: '#69e89a' },
          { name: 'Other', value: 25, color: '#c7d4d5' }
        ]
      }
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};
