import diseases from '../data/diseases';

const API = import.meta.env.VITE_API_URL || '/api';

function getToken() {
  try {
    return JSON.parse(sessionStorage.getItem('leafcareUser'))?.token || '';
  } catch {
    return '';
  }
}

async function request(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }
  let res;
  try {
    res = await fetch(`${API}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error(
      `Cannot reach the server at "${API}". Check VITE_API_URL in your .env and that the backend is running.`
    );
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (data.message) throw new Error(data.message);
    if (API === '/api') {
      throw new Error(
        'Backend not found. VITE_API_URL is missing in the frontend .env (project root), or the local server is not running.'
      );
    }
    throw new Error(
      `Server error (${res.status}). If the backend is hosted on Render, it may be waking up - wait about 60 seconds and try again.`
    );
  }
  return data;
}

// Prediction
export async function predictDisease() {
  await new Promise((resolve) => setTimeout(resolve, 1500));
  const labels = Object.keys(diseases);
  const label = labels[Math.floor(Math.random() * labels.length)];
  const confidence = 85 + Math.random() * 14;
  return {
    label,
    confidence: confidence.toFixed(1),
  };
}

// Authentication
export const loginUser = (email, password) =>
  request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });

export const registerUser = (userData) =>
  request('/auth/register', {
    method: 'POST',
    body: JSON.stringify(userData),
  });

// Website data
export const getAgriculture = (category = '') =>
  request(`/agriculture${category ? `?category=${category}` : ''}`);

export const getProducts = () => request('/products');

// Scans
export const saveScan = (scan) =>
  request('/scans', {
    method: 'POST',
    body: JSON.stringify(scan),
  });

// Admin
export const getAdminStats = () => request('/admin/stats');

export const createAgriculture = (formData) =>
  request('/agriculture', {
    method: 'POST',
    body: formData,
  });

export const updateAgriculture = (id, formData) =>
  request(`/agriculture/${id}`, {
    method: 'PUT',
    body: formData,
  });

export const deleteAgriculture = (id) =>
  request(`/agriculture/${id}`, {
    method: 'DELETE',
  });

export const createProduct = (formData) =>
  request('/products', {
    method: 'POST',
    body: formData,
  });

export const updateProduct = (id, formData) =>
  request(`/products/${id}`, {
    method: 'PUT',
    body: formData,
  });

export const deleteProduct = (id) =>
  request(`/products/${id}`, {
    method: 'DELETE',
  });

// Orders and demo payments
export const createOrder = (orderData) =>
  request('/orders', {
    method: 'POST',
    body: JSON.stringify(orderData),
  });

export const getDemoPayment = (token) =>
  request(`/orders/demo-payment/${token}`);

export const payDemoPayment = (token) =>
  request(`/orders/demo-payment/${token}/pay`, {
    method: 'POST',
  });

export const getOrderStatus = (orderId) =>
  request(`/orders/${orderId}/status`);

// User profile
export const getProfile = () => request('/profile');

export const updateProfile = (profileData) =>
  request('/profile', {
    method: 'PUT',
    body: JSON.stringify(profileData),
  });

export const uploadProfilePicture = (file) => {
  const formData = new FormData();
  formData.append('picture', file);
  return request('/profile/picture', {
    method: 'POST',
    body: formData,
  });
};

export const getMyOrders = () => request('/profile/orders');

// District discounts
export const getMyDistrictDiscount = () => request('/discounts/mine');

export const getDistrictDiscounts = () => request('/discounts');

export const createDistrictDiscount = (data) =>
  request('/discounts', {
    method: 'POST',
    body: JSON.stringify(data),
  });

export const deleteDistrictDiscount = (id) =>
  request(`/discounts/${id}`, {
    method: 'DELETE',
  });