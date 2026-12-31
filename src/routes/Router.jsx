/* eslint-disable react-refresh/only-export-components */
import { lazy } from "react";
import { createBrowserRouter } from "react-router-dom";

// Layouts
const MainLayout = lazy(() => import("../layouts/MainLayout"));
const DashboardLayout = lazy(() => import("../layouts/DashboardLayout"));
const OwnerDashboardLayout = lazy(() => import("../layouts/OwnerDashboardLayout"));
const AdminDashboardLayout = lazy(() => import("../layouts/AdminDashboardLayout"));

// Main pages
const Home = lazy(() => import("../components/Home"));
const Turf = lazy(() => import("../components/Turf"));
const About = lazy(() => import("../pages/About"));
const Contact = lazy(() => import("../pages/Contact"));
const Login = lazy(() => import("../pages/Login"));
const Register = lazy(() => import("../pages/Register"));
const NotFound = lazy(() => import("../pages/NotFound"));

// Turf & booking pages
const TurfDetails = lazy(() => import("../pages/TurfDetails"));
const BookingSection = lazy(() => import("../pages/BookingSection"));
const BookingConfirmation = lazy(() => import("../pages/BookingConfirmation"));
const BookingDetails = lazy(() => import("../dashboard/BookingDetails"));
const Payment = lazy(() => import("../pages/Payment"));
const BookingSuccess = lazy(() => import("../pages/BookingSuccess"));

// Route guards
import PrivateRoute from "../routes/PrivateRoute";
import RoleRoute from "../routes/RoleRoute";

// Customer dashboard
const DashboardOverview = lazy(() => import("../dashboard/DashboardOverview"));
const MyBookings = lazy(() => import("../dashboard/MyBookings"));
const Wishlist = lazy(() => import("../dashboard/Wishlist"));
const Profile = lazy(() => import("../dashboard/Profile"));

// Owner dashboard
const OwnerDashboard = lazy(() => import("../dashboard/OwnerDashboard"));
const AddTurf = lazy(() => import("../dashboard/AddTurf"));
const MyTurfs = lazy(() => import("../dashboard/MyTurfs"));
const OwnerBookings = lazy(() => import("../dashboard/OwnerBookings"));
const OwnerRevenue = lazy(() => import("../dashboard/OwnerRevenue"));
const OwnerProfile = lazy(() => import("../dashboard/OwnerProfile"));

// Admin dashboard
const AdminDashboard = lazy(() => import("../dashboard/AdminDashboard"));
const AdminUsers = lazy(() => import("../dashboard/AdminUsers"));
const AdminOwners = lazy(() => import("../dashboard/AdminOwners"));
const AdminTurfs = lazy(() => import("../dashboard/AdminTurfs"));
const AdminBookings = lazy(() => import("../dashboard/AdminBookings"));
const AdminRevenue = lazy(() => import("../dashboard/AdminRevenue"));
const AdminProfile = lazy(() => import("../dashboard/AdminProfile"));

const router = createBrowserRouter([
  // ==================================================
  // MAIN WEBSITE
  // ==================================================
  {
    path: "/",
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <Home />,
      },

      // Authentication
      {
        path: "login",
        element: <Login />,
      },
      {
        path: "register",
        element: <Register />,
      },

      // Public turf pages
      {
        path: "turfs",
        element: <Turf />,
      },
      {
        path: "turfs/:id",
        element: <TurfDetails />,
      },

      // Booking
      {
        path: "turfs/:id/book",
        element: (
          <PrivateRoute>
            <BookingSection />
          </PrivateRoute>
        ),
      },

      {
        path: "booking/:id",
        element: (
          <PrivateRoute>
            <BookingConfirmation />
          </PrivateRoute>
        ),
      },

      {
        path: "payment/:id",
        element: (
          <PrivateRoute>
            <Payment />
          </PrivateRoute>
        ),
      },

      {
        path: "booking-success/:id",
        element: (
          <PrivateRoute>
            <BookingSuccess />
          </PrivateRoute>
        ),
      },

      // Other public pages
      {
        path: "about",
        element: <About />,
      },
      {
        path: "contact",
        element: <Contact />,
      },
    ],
  },

  // ==================================================
  // CUSTOMER DASHBOARD
  // ==================================================
  {
    path: "/dashboard",
    element: (
      <RoleRoute allowedRoles={["user"]}>
        <DashboardLayout />
      </RoleRoute>
    ),
    children: [
      {
        index: true,
        element: <DashboardOverview />,
      },

      {
        path: "bookings",
        element: <MyBookings />,
      },

      {
        path: "bookings/:id",
        element: <BookingDetails />,
      },

      {
        path: "wishlist",
        element: <Wishlist />,
      },

      {
        path: "profile",
        element: <Profile />,
      },
    ],
  },

  // ==================================================
  // OWNER DASHBOARD
  // ==================================================
  {
    path: "/owner-dashboard",
    element: (
      <RoleRoute allowedRoles={["owner"]}>
        <OwnerDashboardLayout />
      </RoleRoute>
    ),
    children: [
      {
        index: true,
        element: <OwnerDashboard />,
      },

      {
        path: "turfs",
        element: <MyTurfs />,
      },

      {
        path: "add-turf",
        element: <AddTurf />,
      },

      {
        path: "bookings",
        element: <OwnerBookings />,
      },

      {
        path: "revenue",
        element: <OwnerRevenue />,
      },

      {
        path: "profile",
        element: <OwnerProfile />,
      },
    ],
  },

  // ==================================================
  // ADMIN DASHBOARD
  // ==================================================
  {
    path: "/admin-dashboard",
    element: (
      <RoleRoute allowedRoles={["admin"]}>
        <AdminDashboardLayout />
      </RoleRoute>
    ),
    children: [
      {
        index: true,
        element: <AdminDashboard />,
      },

      {
        path: "users",
        element: <AdminUsers />,
      },

      {
        path: "owners",
        element: <AdminOwners />,
      },

      {
        path: "turfs",
        element: <AdminTurfs />,
      },

      {
        path: "bookings",
        element: <AdminBookings />,
      },

      {
        path: "revenue",
        element: <AdminRevenue />,
      },

      {
        path: "profile",
        element: <AdminProfile />,
      },
    ],
  },

  // ==================================================
  // 404
  // ==================================================
  {
    path: "*",
    element: <NotFound />,
  },
]);

export default router;