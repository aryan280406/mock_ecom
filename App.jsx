import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { ShoppingCart, Package, Trash2, ArrowLeft, CheckCircle, Loader2, Plus, Minus } from 'lucide-react';

// --- MOCK DATABASE AND API SIMULATION ---

// The list of products (simulates a database table) with prices adjusted for INR
const MOCK_PRODUCTS = [
  { id: 'p101', name: 'Vibe T-Shirt (Organic)', price: 1999.00, description: 'Soft, organic cotton tee for max comfort.' },
  { id: 'p102', name: 'Aura Candle Set (3-Pack)', price: 3499.00, description: 'Scented soy wax candles: Zen, Focus, Vibe.' },
  { id: 'p103', name: 'Flow State Headset', price: 14999.00, description: 'Noise-cancelling headphones for deep work.' },
  { id: 'p104', name: 'Pixel Mug', price: 999.00, description: 'Ceramic mug with a retro digital design.' },
  { id: 'p105', name: 'The Commuter Backpack', price: 6499.00, description: 'Waterproof backpack with dedicated laptop sleeve.' },
];

/**
 * Utility function to simulate network latency
 * @param {any} data - The data to be returned
 * @returns {Promise<any>}
 */
const simulateApiCall = (data, delay = 500) => {
  return new Promise(resolve => {
    setTimeout(() => resolve(data), delay);
  });
};

// Simulated Cart Data Structure (Global State for persistence demonstration)
let MOCK_CART_ITEMS = [];

// --- MOCK BACKEND APIs IMPLEMENTATION ---

// GET /api/products
const apiFetchProducts = () => {
  console.log('API: GET /api/products called');
  return simulateApiCall({ products: MOCK_PRODUCTS });
};

// POST /api/cart: Add {productId, qty}
const apiPostCart = ({ productId, qty }) => {
  console.log('API: POST /api/cart called', { productId, qty });
  const product = MOCK_PRODUCTS.find(p => p.id === productId);

  if (!product) {
    return simulateApiCall({ error: 'Product not found' }, 500);
  }

  const existingItemIndex = MOCK_CART_ITEMS.findIndex(item => item.id === productId);

  if (existingItemIndex > -1) {
    // Update existing item
    MOCK_CART_ITEMS[existingItemIndex].qty += qty;
  } else {
    // Add new item
    MOCK_CART_ITEMS.push({
      id: productId,
      name: product.name,
      price: product.price,
      qty: qty,
    });
  }
  return simulateApiCall({ success: true, cart: MOCK_CART_ITEMS });
};

// PUT /api/cart/update: Update quantity {productId, qty}
const apiUpdateCartItemQuantity = ({ productId, qty }) => {
  console.log('API: PUT /api/cart/update called', { productId, qty });
  const existingItem = MOCK_CART_ITEMS.find(item => item.id === productId);

  if (!existingItem) {
    return simulateApiCall({ error: 'Cart item not found' }, 500);
  }

  if (qty <= 0) {
    // If quantity is zero or less, treat it as a removal
    MOCK_CART_ITEMS = MOCK_CART_ITEMS.filter(item => item.id !== productId);
  } else {
    existingItem.qty = qty;
  }
  return simulateApiCall({ success: true, cart: MOCK_CART_ITEMS });
};

// DELETE /api/cart/:id
const apiDeleteCartItem = (id) => {
  console.log('API: DELETE /api/cart/:id called', { id });
  MOCK_CART_ITEMS = MOCK_CART_ITEMS.filter(item => item.id !== id);
  return simulateApiCall({ success: true, cart: MOCK_CART_ITEMS });
};

// GET /api/cart
const apiGetCart = () => {
  console.log('API: GET /api/cart called');
  // Calculation logic is on the server side in a real app, so we simulate it here.
  const subtotal = MOCK_CART_ITEMS.reduce((sum, item) => sum + (item.price * item.qty), 0);
  // Using a typical Indian GST rate (e.g., 18% for simplicity, though it varies)
  const taxRate = 0.18;
  const tax = subtotal * taxRate;
  const total = subtotal + tax;

  return simulateApiCall({
    cartItems: MOCK_CART_ITEMS,
    subtotal: parseFloat(subtotal.toFixed(2)),
    tax: parseFloat(tax.toFixed(2)),
    total: parseFloat(total.toFixed(2)),
  });
};

// POST /api/checkout: {cartItems} -> mock receipt
const apiPostCheckout = (cartItems, total) => {
  console.log('API: POST /api/checkout called');
  if (cartItems.length === 0) {
    return simulateApiCall({ error: 'Cart is empty' }, 500);
  }

  const receipt = {
    orderId: `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString(),
    total: total,
    itemCount: cartItems.length,
  };

  // Clear the cart on successful checkout
  MOCK_CART_ITEMS = [];

  return simulateApiCall({ receipt });
};

// --- REACT FRONTEND APPLICATION ---

// Updated to use Indian Rupee symbol (₹)
const formatCurrency = (amount) => `₹${amount.toFixed(2)}`;

// Main App Component
const App = () => {
  const [products, setProducts] = useState([]);
  const [cartData, setCartData] = useState(null); // Contains cartItems, subtotal, total
  const [view, setView] = useState('products'); // 'products', 'cart', 'checkout', 'receipt'
  const [receipt, setReceipt] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [checkoutForm, setCheckoutForm] = useState({ name: '', email: '' });

  // 1. Fetch Products on Initial Load (GET /api/products)
  useEffect(() => {
    const loadProducts = async () => {
      setIsLoading(true);
      try {
        const response = await apiFetchProducts();
        setProducts(response.products);
      } catch (err) {
        setError('Failed to load products.');
      } finally {
        setIsLoading(false);
      }
    };
    loadProducts();
  }, []);

  // 2. Fetch Cart Data (GET /api/cart) - Called whenever cart state might change
  const fetchCart = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await apiGetCart();
      setCartData(response);
    } catch (err) {
      setError('Failed to load cart data.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  // 3. Add to Cart Handler (POST /api/cart)
  const handleAddToCart = async (productId) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiPostCart({ productId, qty: 1 });
      if (response.error) {
        throw new Error(response.error);
      }
      await fetchCart(); // Re-fetch cart data to update UI
    } catch (err) {
      setError(err.message || 'Error adding item to cart.');
    } finally {
      setIsLoading(false);
    }
  };

  // 4. Update Quantity Handler (PUT /api/cart/update)
  const handleUpdateQuantity = async (productId, delta) => {
    setIsLoading(true);
    setError(null);
    try {
        const item = cartData?.cartItems.find(i => i.id === productId);
        if (!item) return;

        const newQty = item.qty + delta;

        // Prevent setting quantity below 1 via the update buttons
        if (newQty <= 0) {
            // For quantity 0, the user should use the trash icon for complete removal
            await handleRemoveItem(productId);
            return;
        }

        const response = await apiUpdateCartItemQuantity({ productId, qty: newQty });

        if (response.error) {
            throw new Error(response.error);
        }
        await fetchCart(); // Re-fetch cart data to update UI and totals
    } catch (err) {
        setError(err.message || 'Error updating item quantity.');
    } finally {
        setIsLoading(false);
    }
  };


  // 5. Remove from Cart Handler (DELETE /api/cart/:id)
  const handleRemoveItem = async (productId) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiDeleteCartItem(productId);
      if (response.error) {
        throw new Error(response.error);
      }
      await fetchCart(); // Re-fetch cart data to update UI
    } catch (err) {
      setError(err.message || 'Error removing item from cart.');
    } finally {
      setIsLoading(false);
    }
  };

  // 6. Checkout Handler (POST /api/checkout)
  const handleProcessCheckout = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    // Basic form validation
    if (!checkoutForm.name || !checkoutForm.email) {
      setError('Please fill in your name and email.');
      setIsLoading(false);
      return;
    }

    if (!cartData || cartData.cartItems.length === 0) {
      setError('Your cart is empty.');
      setIsLoading(false);
      return;
    }

    try {
      const response = await apiPostCheckout(cartData.cartItems, cartData.total);
      if (response.error) {
        throw new Error(response.error);
      }
      // --- Order Confirmation Logic ---
      setReceipt(response.receipt);
      setCartData(null); // Clear cart data in UI
      setCheckoutForm({ name: '', email: '' }); // Clear form
      setView('receipt'); // <--- Navigates to the confirmation page
      // --------------------------------
    } catch (err) {
      setError(err.message || 'Checkout failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const cartItemCount = useMemo(() => cartData?.cartItems.reduce((sum, item) => sum + item.qty, 0) || 0, [cartData]);

  // --- UI RENDER FUNCTIONS ---

  const Header = () => (
    <header className="fixed top-0 left-0 right-0 bg-white shadow-lg z-10">
      <div className="container mx-auto p-4 flex justify-between items-center max-w-7xl">
        <h1 className="text-2xl font-extrabold text-indigo-600 tracking-tight cursor-pointer" onClick={() => setView('products')}>
          Vibe Commerce
        </h1>
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setView('products')}
            className={`px-3 py-1 text-sm font-medium rounded-full transition ${view === 'products' ? 'bg-indigo-500 text-white shadow-md' : 'text-gray-600 hover:bg-gray-100'}`}
          >
            <Package className="w-4 h-4 inline-block mr-1" /> Products
          </button>
          <button
            onClick={() => { setView('cart'); fetchCart(); }}
            className="relative p-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-full transition duration-150 shadow-inner"
          >
            <ShoppingCart className="w-6 h-6" />
            {cartItemCount > 0 && (
              <span className="absolute -top-1 -right-1 flex items-center justify-center w-5 h-5 text-xs font-bold bg-red-500 text-white rounded-full">
                {cartItemCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );

  const ProductGrid = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {products.map(product => (
        <div key={product.id} className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition duration-300 border border-gray-100 flex flex-col justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">{product.name}</h2>
            <p className="text-3xl font-bold text-indigo-600 my-2">{formatCurrency(product.price)}</p>
            <p className="text-sm text-gray-500 mb-4">{product.description}</p>
          </div>
          <button
            onClick={() => handleAddToCart(product.id)}
            disabled={isLoading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded-lg transition duration-200 disabled:opacity-50 flex items-center justify-center"
          >
            <ShoppingCart className="w-5 h-5 mr-2" />
            {isLoading ? <Loader2 className="animate-spin w-5 h-5" /> : 'Add to Cart'}
          </button>
        </div>
      ))}
    </div>
  );

  const CartView = () => {
    if (isLoading && !cartData) {
      return (
        <div className="flex justify-center items-center h-48">
          <Loader2 className="animate-spin w-8 h-8 text-indigo-500" />
        </div>
      );
    }
    const items = cartData?.cartItems || [];

    return (
      <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
        <h2 className="text-3xl font-bold mb-6 text-gray-800 flex items-center">
          <ShoppingCart className="w-7 h-7 mr-3 text-indigo-600" />
          Your Shopping Cart
        </h2>

        {items.length === 0 ? (
          <div className="text-center py-10 text-gray-500">
            <p className="text-lg">Your cart is empty. Time to find some vibes!</p>
            <button onClick={() => setView('products')} className="mt-4 text-indigo-600 hover:text-indigo-800 font-medium flex items-center mx-auto">
              <ArrowLeft className="w-4 h-4 mr-1" /> Continue Shopping
            </button>
          </div>
        ) : (
          <>
            <div className="space-y-4 mb-8">
              {items.map(item => (
                <div key={item.id} className="flex items-center justify-between p-4 border-b last:border-b-0">
                  
                  {/* Item Details */}
                  <div className="flex-1 max-w-[40%] min-w-40">
                    <p className="font-semibold text-gray-700">{item.name}</p>
                    <p className="text-sm text-gray-500">{formatCurrency(item.price)} per unit</p>
                  </div>

                  {/* Quantity Controls */}
                  <div className="flex items-center space-x-1 border rounded-full p-0.5 bg-gray-50 shadow-inner">
                    <button
                        onClick={() => handleUpdateQuantity(item.id, -1)}
                        disabled={isLoading || item.qty <= 1} // Disable if quantity is 1 or loading
                        className="p-1 text-indigo-600 hover:bg-indigo-100 rounded-full transition disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Decrease quantity"
                    >
                        <Minus className="w-4 h-4" />
                    </button>
                    <span className="font-medium text-gray-800 w-5 text-center text-sm">{item.qty}</span>
                    <button
                        onClick={() => handleUpdateQuantity(item.id, 1)}
                        disabled={isLoading}
                        className="p-1 text-indigo-600 hover:bg-indigo-100 rounded-full transition disabled:opacity-30"
                        title="Increase quantity"
                    >
                        <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Subtotal and Remove Button */}
                  <div className="text-lg font-medium text-gray-900 w-28 text-right">
                    {formatCurrency(item.price * item.qty)}
                  </div>
                  <button
                    onClick={() => handleRemoveItem(item.id)}
                    disabled={isLoading}
                    className="ml-4 p-2 text-red-500 hover:bg-red-50 rounded-full transition disabled:opacity-50"
                    title="Remove item completely"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="bg-gray-50 p-6 rounded-lg space-y-3">
              <div className="flex justify-between font-medium text-gray-700">
                <span>Subtotal:</span>
                <span>{formatCurrency(cartData.subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600 border-b pb-3">
                <span>Tax (18% GST):</span>
                <span>{formatCurrency(cartData.tax)}</span>
              </div>
              <div className="flex justify-between font-bold text-xl text-gray-900 pt-3">
                <span>Order Total:</span>
                <span>{formatCurrency(cartData.total)}</span>
              </div>
            </div>

            <div className="mt-8">
              <button
                onClick={() => setView('checkout')}
                disabled={isLoading}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-lg transition duration-200 shadow-md disabled:opacity-50 flex items-center justify-center"
              >
                <CheckCircle className="w-5 h-5 mr-2" />
                Proceed to Checkout
              </button>
            </div>
          </>
        )}
      </div>
    );
  };

  const CheckoutForm = () => (
    <div className="bg-white p-8 rounded-xl shadow-2xl max-w-lg mx-auto border border-indigo-100">
      <h2 className="text-3xl font-bold text-indigo-600 mb-6">Secure Checkout</h2>
      <p className="text-gray-500 mb-8">Order Total: <span className="font-bold text-gray-800">{cartData ? formatCurrency(cartData.total) : formatCurrency(0)}</span></p>

      <form onSubmit={handleProcessCheckout} className="space-y-6">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
          <input
            type="text"
            id="name"
            value={checkoutForm.name}
            onChange={(e) => setCheckoutForm({ ...checkoutForm, name: e.target.value })}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition"
            required
            placeholder="Priya Sharma"
          />
        </div>
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
          <input
            type="email"
            id="email"
            value={checkoutForm.email}
            onChange={(e) => setCheckoutForm({ ...checkoutForm, email: e.target.value })}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition"
            required
            placeholder="priya.sharma@vibe.com"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading || cartItemCount === 0}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg transition duration-200 shadow-xl disabled:opacity-50 flex items-center justify-center"
        >
          {isLoading ? <Loader2 className="animate-spin w-5 h-5 mr-2" /> : <CheckCircle className="w-5 h-5 mr-2" />}
          Place Order Now
        </button>
      </form>
      <button
        onClick={() => setView('cart')}
        className="mt-4 w-full text-sm text-gray-500 hover:text-indigo-600 transition flex items-center justify-center"
      >
        <ArrowLeft className="w-4 h-4 mr-1" /> Back to Cart
      </button>
    </div>
  );

  /**
   * Order Confirmation Page / Receipt Modal
   * This component is displayed when the 'view' state is 'receipt'.
   */
  const ReceiptModal = () => (
    <div className="bg-white p-8 rounded-xl shadow-2xl max-w-md mx-auto border-t-8 border-indigo-500 text-center">
      <CheckCircle className="w-16 h-16 text-indigo-500 mx-auto mb-4" />
      <h2 className="text-3xl font-extrabold text-gray-800 mb-2">Order Confirmed!</h2>
      <p className="text-gray-600 mb-6">Thank you for vibing with us. Your order details are below.</p>

      <div className="space-y-3 text-left bg-gray-50 p-4 rounded-lg">
        <p className="text-sm">
          <span className="font-semibold text-gray-700">Order ID:</span>
          <span className="float-right font-mono text-gray-800">{receipt.orderId}</span>
        </p>
        <p className="text-sm">
          <span className="font-semibold text-gray-700">Order Date:</span>
          <span className="float-right">{new Date(receipt.timestamp).toLocaleString()}</span>
        </p>
        <p className="text-lg font-bold pt-2 border-t border-gray-200">
          <span className="text-gray-700">Amount Paid:</span>
          <span className="float-right text-indigo-600">{formatCurrency(receipt.total)}</span>
        </p>
      </div>

      <button
        onClick={() => setView('products')}
        className="mt-8 w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-lg transition duration-200 shadow-md"
      >
        Continue Shopping
      </button>
    </div>
  );

  // --- Main Render Logic ---

  let content;
  let title;

  switch (view) {
    case 'products':
      content = <ProductGrid />;
      title = 'Our Products';
      break;
    case 'cart':
      content = <CartView />;
      title = 'Your Cart';
      break;
    case 'checkout':
      content = <CheckoutForm />;
      title = 'Checkout';
      break;
    case 'receipt':
      // This is where the Confirmation Page is rendered!
      content = receipt ? <ReceiptModal /> : <p className="text-center text-red-500">No receipt found.</p>;
      title = 'Order Receipt';
      break;
    default:
      content = <ProductGrid />;
      title = 'Our Products';
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <Header />

      <main className="pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <h2 className="text-4xl font-extrabold text-gray-900 mb-8 tracking-tight">{title}</h2>

        {/* Global Error Display */}
        {error && (
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6 rounded-lg shadow-sm">
            <p className="font-bold">Error:</p>
            <p>{error}</p>
          </div>
        )}
        
        {content}
      </main>
    </div>
  );
};

export default App;
