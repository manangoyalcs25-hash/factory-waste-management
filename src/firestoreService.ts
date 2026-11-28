import {
  collection, doc, getDocs, setDoc, deleteDoc, updateDoc
} from 'firebase/firestore';
import { db } from './firebase';
import type { CompanyItem, InventoryItem, OrderItem } from './api';
import type { Quotation, LogisticsShipment } from './App';

export const firestoreService = {
  // COMPANIES
  async getCompanies(): Promise<CompanyItem[]> {
    try {
      const snap = await getDocs(collection(db, 'companies'));
      return snap.docs.map(d => ({ id: d.id, ...d.data() } as CompanyItem));
    } catch (e) {
      console.warn('Firestore getCompanies failed:', e);
      return [];
    }
  },

  async setCompany(item: CompanyItem): Promise<void> {
    try {
      await setDoc(doc(db, 'companies', item.id), item);
    } catch (e) {
      console.warn('Firestore setCompany failed:', e);
    }
  },

  async deleteCompany(id: string): Promise<void> {
    try {
      await deleteDoc(doc(db, 'companies', id));
    } catch (e) {
      console.warn('Firestore deleteCompany failed:', e);
    }
  },

  // INVENTORY
  async getInventory(): Promise<InventoryItem[]> {
    try {
      const snap = await getDocs(collection(db, 'inventory'));
      return snap.docs.map(d => ({ id: d.id, ...d.data() } as InventoryItem));
    } catch (e) {
      console.warn('Firestore getInventory failed:', e);
      return [];
    }
  },

  async setInventory(item: InventoryItem): Promise<void> {
    try {
      await setDoc(doc(db, 'inventory', item.id), item);
    } catch (e) {
      console.warn('Firestore setInventory failed:', e);
    }
  },

  async deleteInventory(id: string): Promise<void> {
    try {
      await deleteDoc(doc(db, 'inventory', id));
    } catch (e) {
      console.warn('Firestore deleteInventory failed:', e);
    }
  },

  // ORDERS
  async getOrders(): Promise<OrderItem[]> {
    try {
      const snap = await getDocs(collection(db, 'orders'));
      return snap.docs.map(d => ({ id: d.id, ...d.data() } as OrderItem));
    } catch (e) {
      console.warn('Firestore getOrders failed:', e);
      return [];
    }
  },

  async setOrder(item: OrderItem): Promise<void> {
    try {
      await setDoc(doc(db, 'orders', item.id), item);
    } catch (e) {
      console.warn('Firestore setOrder failed:', e);
    }
  },

  async updateOrderStatus(id: string, status: string): Promise<void> {
    try {
      await updateDoc(doc(db, 'orders', id), { status });
    } catch (e) {
      console.warn('Firestore updateOrderStatus failed:', e);
    }
  },

  async deleteOrder(id: string): Promise<void> {
    try {
      await deleteDoc(doc(db, 'orders', id));
    } catch (e) {
      console.warn('Firestore deleteOrder failed:', e);
    }
  },

  // QUOTATIONS
  async getQuotations(): Promise<Quotation[]> {
    try {
      const snap = await getDocs(collection(db, 'quotations'));
      return snap.docs.map(d => ({ id: d.id, ...d.data() } as Quotation));
    } catch (e) {
      return [];
    }
  },

  async setQuotation(item: Quotation): Promise<void> {
    try {
      await setDoc(doc(db, 'quotations', item.id), item);
    } catch (e) {}
  },

  async updateQuotationStatus(id: string, status: string): Promise<void> {
    try {
      await updateDoc(doc(db, 'quotations', id), { status });
    } catch (e) {}
  },

  // LOGISTICS SHIPMENTS
  async getShipments(): Promise<LogisticsShipment[]> {
    try {
      const snap = await getDocs(collection(db, 'shipments'));
      return snap.docs.map(d => ({ id: d.id, ...d.data() } as LogisticsShipment));
    } catch (e) {
      return [];
    }
  },

  async setShipment(item: LogisticsShipment): Promise<void> {
    try {
      await setDoc(doc(db, 'shipments', item.id), item);
    } catch (e) {}
  }
};
