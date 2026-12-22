
import { createContext, useState, useEffect } from "react";
import api from "../../api.js";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(false);
      const [authChecking, setAuthChecking] = useState(true);

    // Register
    const register = async (userInfo) => {
        try {
            setLoading(true);

            const res = await api.post(
                "/auth/register",
                userInfo
            );

          

            return res.data;

        } catch (error) {
            throw error;
        } finally {
            setLoading(false);
        }
    };

    // Login
    const login = async (userInfo) => {
        try {
            setLoading(true);

            const res = await api.post(
                "/auth/login",
                userInfo
            );

            setUser(res.data.data.user);

            return res.data;

        } catch (error) {
            throw error;
        } finally {
            setLoading(false);
        }
    };

    // Get Current User
    const getCurrentUser = async () => {
        try {
            const res = await api.get("/user/me");
 
            setUser(res.data.data.user);

            return res.data;

        } catch (error) {
            setUser(null);
            return null;
        }
    };

    // Logout
    const logout = async () => {
        try {
            await api.post("/auth/logout");

        

        } catch (error) {
            console.error(
                "Logout error:",
                error.response?.data || error.message
            );
        }finally{
          setUser(null)
        }
    };

    // Forgot Password
const forgotPassword = async (email) => {
    try {
        setLoading(true);

        const res = await api.post(
            "/auth/forgot-password",
            { email }
        );

        return res.data;

    } catch (error) {
        throw error;
    } finally {
        setLoading(false);
    }
};

// Reset Password
const resetPassword = async (token, password, confirmPassword) => {
    try {
        setLoading(true);

        const res = await api.post(
            `/auth/reset-password/${token}`,
            {
                password,
                confirmPassword
            }
        );

        return res.data;

    } catch (error) {
        throw error;
    } finally {
        setLoading(false);
    }
};

const updatePassword = async (passwordInfo) => {
  try {
    setLoading(true);

    const res = await api.patch("/auth/update-password", passwordInfo);
   setUser(null);
    return res.data;
  } finally {
    setLoading(false);
  }
};

    useEffect(() => {

        const checkAuth = async () => {
            try {
                await getCurrentUser();

            } finally {
                setAuthChecking(false);
            }
        };

        checkAuth();

    }, []);

    return (
        <AuthContext.Provider
          value={{
    user,
    setUser,
    loading,
    authChecking,
    login,
    register,
    logout,
    getCurrentUser,
    forgotPassword,
    resetPassword,
    updatePassword
}}
        >
            {children}
        </AuthContext.Provider>
    );
};
