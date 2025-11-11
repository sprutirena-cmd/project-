/**
 * @typedef {Object} Product
 * @property {string} id
 * @property {string} name
 * @property {number} price
 * @property {string} category
 * @property {number} stock
 * @property {string} image
 * @property {string} [description]
 */

/**
 * @typedef {Object} OrderItem
 * @property {string} productId
 * @property {string} productName
 * @property {number} quantity
 * @property {number} price
 */

/**
 * @typedef {Object} Address
 * @property {string} street
 * @property {string} city
 * @property {string} state
 * @property {string} pincode
 */

/**
 * @typedef {Object} Order
 * @property {string} id
 * @property {string} customerId
 * @property {string} customerName
 * @property {string} customerEmail
 * @property {string} customerPhone
 * @property {Address} address
 * @property {OrderItem[]} items
 * @property {number} totalAmount
 * @property {'pending'|'accepted'|'packed'|'out-for-delivery'|'delivered'|'rejected'} status
 * @property {Date} createdAt
 * @property {Date} updatedAt
 */

/**
 * @typedef {Object} Coupon
 * @property {string} id
 * @property {string} code
 * @property {number} discount
 * @property {Date} expiryDate
 * @property {boolean} isActive
 * @property {number} usageLimit
 * @property {number} usedCount
 */

/**
 * @typedef {Object} SalesData
 * @property {string} month
 * @property {number} revenue
 * @property {number} orders
 */

/**
 * @typedef {Object} Admin
 * @property {string} id
 * @property {string} email
 * @property {string} name
 */

/**
 * @typedef {Object} StoreSettings
 * @property {string} name
 * @property {string} contact
 * @property {string} email
 * @property {string} address
 * @property {string} logo
 * @property {string} paymentQR
 */
