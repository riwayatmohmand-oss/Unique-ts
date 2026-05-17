import { collection, doc, setDoc, getDocs, getDoc, deleteDoc } from 'firebase/firestore';
import { db, isFirebaseConfigured, auth } from './firebase';
import { Order } from '../types';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

const getMockOrders = (): Order[] => JSON.parse(localStorage.getItem('bespoke_orders') || '[]');
const saveMockOrders = (orders: Order[]) => localStorage.setItem('bespoke_orders', JSON.stringify(orders));

export const saveOrder = async (order: Order): Promise<void> => {
  if (!isFirebaseConfigured) {
    const orders = getMockOrders();
    const index = orders.findIndex(o => o.id === order.id);
    if (index >= 0) {
      orders[index] = order;
    } else {
      orders.push(order);
    }
    saveMockOrders(orders);
    return;
  }
  
  const user = auth.currentUser;
  if (!user) throw new Error('Unauthorized');
  
  // Set invoice number for new orders
  if (order.invoiceNumber === undefined) {
    const currentOrders = await fetchOrders();
    const maxInvoice = currentOrders.reduce((max, o) => Math.max(max, o.invoiceNumber || 0), 0);
    order.invoiceNumber = maxInvoice + 1;
  }
  
  const path = `users/${user.uid}/orders/${order.id}`;
  try {
    const orderRef = doc(db, 'users', user.uid, 'orders', order.id);
    await setDoc(orderRef, order);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
};

export const fetchOrders = async (): Promise<Order[]> => {
  if (!isFirebaseConfigured) {
    return getMockOrders().sort((a, b) => b.createdAt - a.createdAt);
  }
  
  const user = auth.currentUser;
  if (!user) return [];
  
  const path = `users/${user.uid}/orders`;
  try {
    const snapshot = await getDocs(collection(db, 'users', user.uid, 'orders'));
    const data = snapshot.docs.map(doc => doc.data() as Order);
    return data.sort((a, b) => b.createdAt - a.createdAt);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
};

export const fetchOrderById = async (id: string): Promise<Order | null> => {
  if (!isFirebaseConfigured) {
    return getMockOrders().find(o => o.id === id) || null;
  }
  
  const user = auth.currentUser;
  if (!user) return null;
  
  const path = `users/${user.uid}/orders/${id}`;
  try {
    const docRef = doc(db, 'users', user.uid, 'orders', id);
    const snapshot = await getDoc(docRef);
    return snapshot.exists() ? (snapshot.data() as Order) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return null;
  }
};

export const deleteOrder = async (id: string): Promise<void> => {
  if (!isFirebaseConfigured) {
    const orders = getMockOrders().filter(o => o.id !== id);
    saveMockOrders(orders);
    return;
  }
  
  const user = auth.currentUser;
  if (!user) throw new Error('Unauthorized');
  
  const path = `users/${user.uid}/orders/${id}`;
  try {
    await deleteDoc(doc(db, 'users', user.uid, 'orders', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
};
