
import React, { useContext } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import { AuthContext } from "./features/auth/context/auth.context.jsx";

import Login from "./features/auth/pages/Login.jsx";
import Register from "./features/auth/pages/Register.jsx";

import Feed from "./features/post/pages/Feed.jsx";
import CreatePost from "./features/post/pages/CreatePost.jsx";

import ProfilePage from "./features/profile/components/ProfilePage.jsx";
import EditProfile from "./features/profile/components/EditProfile.jsx";

import FollowRequests from "./features/follow/components/FollowRequest.jsx";
import SearchPage from "./features/search/pages/SearchPage.jsx";

import SavedPost from "./features/saved/pages/SavedPost.jsx";
import NotificationPage from "./features/notification/pages/NotificationPage.jsx";
import ForgotPassword from "./features/auth/pages/ForgotPassword.jsx";
import ResetPassword from "./features/auth/pages/ResetPassword.jsx";
import UpdatePassword from "./features/auth/pages/UpdatePassword.jsx";

const AppRoutes = () => {

  const { user, authChecking } = useContext(AuthContext);

  if (authChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        Loading...
      </div>
    );
  }

  return (
    <Routes>

      <Route
        path="/"
        element={<Navigate to={user ? "/feed" : "/login"} replace />}
      />

      <Route
        path="/login"
        element={user ? <Navigate to="/feed" replace /> : <Login />}
      />

      <Route
        path="/register"
        element={user ? <Navigate to="/feed" replace /> : <Register />}
      />

      {/* Main Feed */}
      <Route
        path="/feed"
        element={user ? <Feed /> : <Navigate to="/login" replace />}
      />

      {/* Create Post */}
      <Route
        path="/create-post"
        element={user ? <CreatePost /> : <Navigate to="/login" replace />}
      />

      {/* Own Profile */}
      <Route
        path="/profile"
        element={
          user
            ? <ProfilePage currentUser={user} />
            : <Navigate to="/login" replace />
        }
      />

      {/* Other User Profile */}
      <Route
        path="/profile/:id"
        element={
          user
            ? <ProfilePage currentUser={user} />
            : <Navigate to="/login" replace />
        }
      />

      {/* Edit Profile */}
      <Route
        path="/edit-profile"
        element={
          user
            ? <EditProfile />
            : <Navigate to="/login" replace />
        }
      />

      {/* Follow Requests */}
      <Route
        path="/follow-requests"
        element={
          user
            ? <FollowRequests />
            : <Navigate to="/login" replace />
        }
      />

      <Route
  path="/search"
  element={
    user ? <SearchPage /> : <Navigate to="/login" replace />
  }
/>

<Route
  path="/saved"
  element={
    user ? <SavedPost /> : <Navigate to="/login" replace />
  }
/>

<Route
    path="/notifications"
    element={
        user
            ? <NotificationPage />
            : <Navigate to="/login" replace />
    }
/>

<Route
    path="/forgot-password"
    element={<ForgotPassword />}
/>

<Route
    path="/reset-password/:token"
    element={<ResetPassword />}
/>
<Route
  path="/update-password"
  element={
    
      <UpdatePassword />
   
  }
/>

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>
  );
};

const App = () => {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
};

export default App;
