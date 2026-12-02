# ShopSphere — Multi-Vendor MERN E-Commerce Platform

## Setup Instructions

1. **Backend:**
   ```bash
   cd backend
   npm install
   # Fill in MongoDB, JWT, Razorpay, and Cloudinary credentials in .env
   npm run dev
   ```

2. **Frontend:**
   ```bash
   cd frontend
   npm install
   # Create a .env file with VITE_API_URL=http://localhost:5000/api and VITE_RAZORPAY_KEY_ID=rzp_test_...
   npm run dev
   ```
