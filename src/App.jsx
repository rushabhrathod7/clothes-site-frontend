import React from "react";
import { BrowserRouter, Routes, Route } from "react-router";
import { SignedIn, SignedOut, RedirectToSignIn } from "@clerk/clerk-react";
import Header from "./components/Header";
import SignInPage from "./pages/SignInPage";
import SignUpPage from "./pages/SignUpPage";
import HomePage from "./pages/HomePage";
import ProtectedPage from "./pages/ProtectedPage";
import "./index.css";
import FilterPage from "./pages/FilterPage";
import ProductDetailsPage from "./pages/ProductDetailsPage";
import ProductReviewsPage from "./pages/ProductReviewsPage";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import WishlistPage from "./pages/WishlistPage";
import OrderTrackingPage from "./pages/OrderTrackingPage";
import { Toaster } from "sonner";

const App = () => (
  <BrowserRouter>
    <Header />
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/sign-in/*" element={<SignInPage />} />
      <Route path="/sign-up/*" element={<SignUpPage />} />
      <Route path="/shop" element={<FilterPage />} />
      <Route path="/shop/:productId" element={<ProductDetailsPage />} />
      <Route path="/products/:productId/reviews" element={<ProductReviewsPage />} />
      <Route path="/cart" element={<CartPage />} />
      <Route path="/checkout" element={<CheckoutPage />} />
      <Route path="/orders" element={
        <SignedIn>
          <OrderTrackingPage />
        </SignedIn>
      } />
      <Route path="/wishlist" element={<WishlistPage />} />
      <Route
        path="/protected"
        element={
          <>
            <SignedIn>
              <ProtectedPage />
            </SignedIn>
            <SignedOut>
              <RedirectToSignIn />
            </SignedOut>
          </>
        }
      />
    </Routes>
    <Toaster /> {/* Sonner Toast notification */}
  </BrowserRouter>
);

export default App;
