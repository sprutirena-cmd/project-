export const mockProducts = [
  {
    id: '1',
    name: 'Basmati Rice 5kg',
    price: 450,
    category: 'Grocery',
    stock: 25,
    image: 'https://images.pexels.com/photos/5737241/pexels-photo-5737241.jpeg?auto=compress&cs=tinysrgb&w=200'
  },
  {
    id: '2',
    name: 'Fresh Apples 1kg',
    price: 120,
    category: 'Fruits',
    stock: 50,
    image: 'https://images.pexels.com/photos/1510392/pexels-photo-1510392.jpeg?auto=compress&cs=tinysrgb&w=200'
  },
  {
    id: '3',
    name: 'Eggs',
    price: 65,
    category: 'Dairy',
    stock: 30,
    image: 'https://images.pexels.com/photos/416656/pexels-photo-416656.jpeg?auto=compress&cs=tinysrgb&w=200'
  },
  {
    id: '4',
    name: 'Bread Loaf',
    price: 35,
    category: 'Bakery',
    stock: 20,
    image: 'https://images.pexels.com/photos/209206/pexels-photo-209206.jpeg?auto=compress&cs=tinysrgb&w=200'
  },
  {
    id: '5',
    name: 'Rice',
    price: 180,
    category: 'Grocery',
    stock: 15,
    image: 'https://images.pexels.com/photos/4198171/pexels-photo-4198171.jpeg?auto=compress&cs=tinysrgb&w=200'
  }
];

export const mockOrders = [
  {
    id: 'ORD001',
    customerId: 'CUST001',
    customerName: 'Rajesh Kumar',
    customerEmail: 'rajesh@example.com',
    customerPhone: '+91 9876543210',
    address: {
      street: '123 Main Street, Sector 15',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400001'
    },
    items: [
      { productId: '1', productName: 'Basmati Rice 5kg', quantity: 2, price: 450 },
      { productId: '3', productName: 'Eggs', quantity: 3, price: 65 }
    ],
    totalAmount: 1095,
    status: 'pending',
    createdAt: new Date('2024-01-15T10:30:00'),
    updatedAt: new Date('2024-01-15T10:30:00')
  },
  {
    id: 'ORD002',
    customerId: 'CUST002',
    customerName: 'Priya Sharma',
    customerEmail: 'priya@example.com',
    customerPhone: '+91 9876543211',
    address: {
      street: '456 Park Avenue, Block A',
      city: 'Delhi',
      state: 'Delhi',
      pincode: '110001'
    },
    items: [
      { productId: '2', productName: 'Fresh Apples 1kg', quantity: 5, price: 120 },
      { productId: '4', productName: 'Bread Loaf', quantity: 2, price: 35 }
    ],
    totalAmount: 670,
    status: 'accepted',
    createdAt: new Date('2024-01-15T11:15:00'),
    updatedAt: new Date('2024-01-15T11:45:00')
  },
  {
    id: 'ORD003',
    customerId: 'CUST003',
    customerName: 'Amit Patel',
    customerEmail: 'amit@example.com',
    customerPhone: '+91 9876543212',
    address: {
      street: '789 Garden Road, Zone 2',
      city: 'Pune',
      state: 'Maharashtra',
      pincode: '411001'
    },
    items: [
      { productId: '5', productName: 'Rice', quantity: 3, price: 180 }
    ],
    totalAmount: 540,
    status: 'packed',
    createdAt: new Date('2024-01-15T12:00:00'),
    updatedAt: new Date('2024-01-15T13:30:00')
  }
];

export const mockCoupons = [
  {
    id: 'CPN001',
    code: 'WELCOME10',
    discount: 10,
    expiryDate: new Date('2024-12-31'),
    isActive: true,
    usageLimit: 100,
    usedCount: 25
  },
  {
    id: 'CPN002',
    code: 'SAVE20',
    discount: 20,
    expiryDate: new Date('2024-06-30'),
    isActive: true,
    usageLimit: 50,
    usedCount: 12
  },
  {
    id: 'CPN003',
    code: 'EXPIRED5',
    discount: 5,
    expiryDate: new Date('2024-01-01'),
    isActive: false,
    usageLimit: 200,
    usedCount: 180
  }
];

export const mockSalesData = [
  { month: 'Jan', revenue: 125000, orders: 450 },
  { month: 'Feb', revenue: 135000, orders: 520 },
  { month: 'Mar', revenue: 148000, orders: 610 },
  { month: 'Apr', revenue: 142000, orders: 580 },
  { month: 'May', revenue: 156000, orders: 650 },
  { month: 'Jun', revenue: 168000, orders: 720 },
  { month: 'Jul', revenue: 172000, orders: 740 },
  { month: 'Aug', revenue: 165000, orders: 680 },
  { month: 'Sep', revenue: 178000, orders: 780 },
  { month: 'Oct', revenue: 185000, orders: 820 },
  { month: 'Nov', revenue: 192000, orders: 860 },
  { month: 'Dec', revenue: 205000, orders: 920 }
];
