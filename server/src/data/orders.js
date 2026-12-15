// Order data and return requests for the Rihla Supply demo store.
// Demo orders are seeded in memory. A real store would read its order table here.

import { CURRENCY, variantBySku } from './catalog.js';

const DAY = 24 * 60 * 60 * 1000;
const daysAgo = (days) => new Date(Date.now() - days * DAY).toISOString();

export const ORDERS = [
  {
    orderNumber: 'RS-10482',
    email: 'sara@example.com',
    placedAt: daysAgo(4),
    status: 'shipped',
    items: [{ sku: 'ATL45-OLV', quantity: 1, unitPrice: 189 }],
    carrier: 'Aramex',
    trackingNumber: 'ARX-4471902',
    estimatedDelivery: new Date(Date.now() + 1 * DAY).toISOString().slice(0, 10),
    total: 189
  },
  {
    orderNumber: 'RS-10471',
    email: 'omar@example.com',
    placedAt: daysAgo(12),
    status: 'delivered',
    items: [
      { sku: 'DUN28-BLK', quantity: 1, unitPrice: 119 },
      { sku: 'OAS1L-SND', quantity: 1, unitPrice: 32 }
    ],
    carrier: 'Bosta',
    trackingNumber: 'BST-889130',
    deliveredAt: daysAgo(9),
    total: 151
  },
  {
    orderNumber: 'RS-10490',
    email: 'sara@example.com',
    placedAt: daysAgo(1),
    status: 'processing',
    items: [{ sku: 'MIR-M', quantity: 2, unitPrice: 69 }],
    carrier: null,
    trackingNumber: null,
    estimatedDelivery: new Date(Date.now() + 3 * DAY).toISOString().slice(0, 10),
    total: 138
  }
];

const RETURN_REQUESTS = new Map();

const normalise = (value) => String(value ?? '').trim().toLowerCase();

export function findOrder(orderNumber, email) {
  const order = ORDERS.find(
    (item) => normalise(item.orderNumber) === normalise(orderNumber) && normalise(item.email) === normalise(email)
  );
  return order ?? null;
}

export function orderView(order) {
  const statusText = {
    processing: 'Being packed at the warehouse',
    shipped: 'On its way to you',
    delivered: 'Delivered',
    cancelled: 'Cancelled'
  }[order.status] ?? order.status;
  return {
    orderNumber: order.orderNumber,
    status: order.status,
    statusText,
    placedAt: order.placedAt.slice(0, 10),
    currency: CURRENCY,
    total: order.total,
    items: order.items.map((item) => {
      const found = variantBySku(item.sku);
      return {
        sku: item.sku,
        name: found ? found.product.name : item.sku,
        color: found ? found.variant.color : null,
        size: found ? found.variant.size : null,
        quantity: item.quantity,
        unitPrice: item.unitPrice
      };
    }),
    carrier: order.carrier,
    trackingNumber: order.trackingNumber,
    estimatedDelivery: order.estimatedDelivery ?? null,
    deliveredAt: order.deliveredAt ? order.deliveredAt.slice(0, 10) : null
  };
}

export function returnEligibility(order) {
  if (order.status !== 'delivered') {
    return { eligible: false, reason: 'The order is not delivered yet. A return can be requested after delivery.' };
  }
  const deliveredAt = new Date(order.deliveredAt).getTime();
  const windowDays = Math.max(...order.items.map((item) => variantBySku(item.sku)?.product.returnWindowDays ?? 30));
  const daysLeft = Math.ceil((deliveredAt + windowDays * DAY - Date.now()) / DAY);
  if (daysLeft <= 0) {
    return { eligible: false, reason: `The ${windowDays} day return window closed ${Math.abs(daysLeft)} days ago.` };
  }
  return { eligible: true, daysLeft, windowDays };
}

export function createReturnRequest({ order, sku, reason }) {
  const item = order.items.find((entry) => normalise(entry.sku) === normalise(sku));
  if (!item) {
    return { error: `Order ${order.orderNumber} has no item with SKU ${sku}.` };
  }
  const key = `${order.orderNumber}:${item.sku}`;
  if (RETURN_REQUESTS.has(key)) {
    return { returnRequest: RETURN_REQUESTS.get(key), duplicate: true };
  }
  const found = variantBySku(item.sku);
  const request = {
    returnId: `RET-${1000 + RETURN_REQUESTS.size + 1}`,
    orderNumber: order.orderNumber,
    sku: item.sku,
    productName: found ? found.product.name : item.sku,
    quantity: item.quantity,
    reason,
    status: 'submitted',
    createdAt: new Date().toISOString(),
    nextStep: 'A prepaid return label is emailed within one working day. The refund is issued when the parcel is scanned by the carrier.'
  };
  RETURN_REQUESTS.set(key, request);
  return { returnRequest: request, duplicate: false };
}
