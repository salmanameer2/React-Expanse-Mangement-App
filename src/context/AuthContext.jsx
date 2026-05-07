import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check sessionStorage for existing session (logs out on close)
    const sessionUser = sessionStorage.getItem('expense_tracker_session');
    if (sessionUser) {
      setUser(JSON.parse(sessionUser));
    }
    setLoading(false);
  }, []);

  // Helper to get users from localStorage
  const getUsers = () => {
    const users = localStorage.getItem('expense_tracker_users');
    return users ? JSON.parse(users) : [];
  };

  const login = (credentials) => {
    const users = getUsers();
    const existingUser = users.find(u => u.email === credentials.email && u.password === credentials.password);
    
    if (existingUser) {
      const userSession = { ...existingUser };
      delete userSession.password; // Don't keep password in session
      setUser(userSession);
      sessionStorage.setItem('expense_tracker_session', JSON.stringify(userSession));
      return { success: true };
    }
    return { success: false, message: 'Invalid email or password' };
  };

  const signup = (userData) => {
    const users = getUsers();
    if (users.find(u => u.email === userData.email)) {
      return { success: false, message: 'User already exists' };
    }

    const newUser = { 
      ...userData, 
      id: userData.email, 
      name: userData.name || userData.email.split('@')[0],
      createdAt: new Date().toISOString()
    };
    
    const updatedUsers = [...users, newUser];
    localStorage.setItem('expense_tracker_users', JSON.stringify(updatedUsers));
    
    // Auto login after signup
    const userSession = { ...newUser };
    delete userSession.password;
    setUser(userSession);
    sessionStorage.setItem('expense_tracker_session', JSON.stringify(userSession));
    
    return { success: true };
  };

  const logout = () => {
    setUser(null);
    sessionStorage.removeItem('expense_tracker_session');
  };

  const updateProfile = (updatedData) => {
    // Update in session
    const newUser = { ...user, ...updatedData };
    setUser(newUser);
    sessionStorage.setItem('expense_tracker_session', JSON.stringify(newUser));

    // Update in permanent storage (users list)
    const users = getUsers();
    const updatedUsers = users.map(u => 
      u.email === user.email ? { ...u, ...updatedData } : u
    );
    localStorage.setItem('expense_tracker_users', JSON.stringify(updatedUsers));
    
    return true;
  };

  const deleteAccount = () => {
    if (!user) return;

    const email = user.email;
    const users = getUsers();
    const updatedUsers = users.filter(u => u.email !== email);
    localStorage.setItem('expense_tracker_users', JSON.stringify(updatedUsers));

    // Delete user specific data
    localStorage.removeItem(`expense_tracker_transactions_${email}`);
    localStorage.removeItem(`expense_tracker_categories_${email}`);
    
    // Logout the user
    logout();
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, signup, updateProfile, deleteAccount, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
