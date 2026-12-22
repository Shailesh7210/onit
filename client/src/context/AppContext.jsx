import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  SERVICE_CATEGORIES,
  INITIAL_PIN_CODES,
  INITIAL_TECHNICIANS,
  INITIAL_BOOKINGS,
  INITIAL_REVIEWS,
  INITIAL_VLOGS,
  INITIAL_COMPLAINTS,
  INITIAL_CMS,
  DEMO_ACCOUNTS,
} from '../data/mockData';
import { apiRequest, getStoredToken, setStoredToken } from '../services/api';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [services, setServices] = useState(SERVICE_CATEGORIES);
  const [pinCodes, setPinCodes] = useState(INITIAL_PIN_CODES);
  const [technicians, setTechnicians] = useState(INITIAL_TECHNICIANS);
  const [bookings, setBookings] = useState(INITIAL_BOOKINGS);
  const [reviews, setReviews] = useState(INITIAL_REVIEWS);
  const [vlogs, setVlogs] = useState(INITIAL_VLOGS);
  const [complaints, setComplaints] = useState(INITIAL_COMPLAINTS);
  const [cms, setCms] = useState(INITIAL_CMS);

  const [currentUser, setCurrentUser] = useState(null);
  const [bookingModalCategory, setBookingModalCategory] = useState(null);
  const [legalModal, setLegalModal] = useState(null);
  const [notifications, setNotifications] = useState([
    { id: 'N1', text: 'Ticket ONIT-2026-1042 assigned to Rajesh Sharma', time: '10m ago', read: false },
    { id: 'N2', text: 'Ticket ONIT-2026-1039 marked Completed', time: '2d ago', read: true },
  ]);
  const [leads, setLeads] = useState([
    { id: 'LEAD-1', name: 'Rakesh Jain', phone: '9810098100', subject: 'AMC for 25 ACs', createdAt: '2026-12-20' },
  ]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await apiRequest('/bootstrap');
        if (!active) return;
        if (data.services?.length) setServices(data.services);
        if (data.pinCodes?.length) setPinCodes(data.pinCodes);
        if (data.technicians?.length) setTechnicians(data.technicians);
        if (data.bookings) setBookings(data.bookings);
        if (data.reviews) setReviews(data.reviews);
        if (data.vlogs) setVlogs(data.vlogs);
        if (data.complaints) setComplaints(data.complaints);
        if (data.leads) setLeads(data.leads);
        if (data.cms) setCms(data.cms);
      } catch {
        // Fallback to local state when backend is offline
      }

      if (getStoredToken()) {
        try {
          const me = await apiRequest('/auth/me');
          if (active && me.user) setCurrentUser(me.user);
        } catch {
          setStoredToken(null);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const loginWithCredentials = async ({ role, identifier, password }) => {
    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ role, identifier, password }),
      });
      setStoredToken(data.token);
      setCurrentUser(data.user);
      return data.user;
    } catch (err) {
      if (err.message.includes('Failed to fetch')) {
        const base = DEMO_ACCOUNTS[role] || DEMO_ACCOUNTS.customer;
        setCurrentUser(base);
        return base;
      }
      throw err;
    }
  };

  const registerAccount = async ({ role, name, identifier, password }) => {
    try {
      const data = await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ role, name, identifier, password }),
      });
      setStoredToken(data.token);
      setCurrentUser(data.user);
      return data.user;
    } catch (err) {
      if (err.message.includes('Failed to fetch')) {
        const base = DEMO_ACCOUNTS[role] || DEMO_ACCOUNTS.customer;
        const user = { ...base, name };
        setCurrentUser(user);
        return user;
      }
      throw err;
    }
  };

  const loginAs = async (role, customData = {}) => {
    try {
      const data = await apiRequest('/auth/demo-login', {
        method: 'POST',
        body: JSON.stringify({ role }),
      });
      setStoredToken(data.token);
      const user = { ...data.user, ...customData };
      setCurrentUser(user);
      return user;
    } catch {
      const base = DEMO_ACCOUNTS[role] || DEMO_ACCOUNTS.customer;
      const user = { ...base, ...customData };
      setCurrentUser(user);
      return user;
    }
  };

  const logout = () => {
    setStoredToken(null);
    setCurrentUser(null);
  };

  const createBooking = async (payload) => {
    try {
      const data = await apiRequest('/bookings', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      const created = data.booking;
      setBookings((prev) => [created, ...prev]);
      setNotifications((prev) => [
        {
          id: `N-${Date.now()}`,
          text: `Booking ${created.ticketId} created (${created.status})`,
          time: 'Just now',
          read: false,
        },
        ...prev,
      ]);
      return created;
    } catch {
      const rand = Math.floor(1000 + Math.random() * 9000);
      const ticketId = `ONIT-2026-${rand}`;
      const matchedTech = technicians.find(
        (t) =>
          t.availability === 'Available' &&
          t.pinCodes.includes(payload.pinCode) &&
          t.skills.includes(payload.serviceCategory)
      );
      const catObj = services.find((s) => s.name === payload.serviceCategory);
      const fallbackBooking = {
        ticketId,
        customerName: payload.customerName,
        mobile: payload.mobile,
        pinCode: payload.pinCode,
        address: payload.address,
        serviceCategory: payload.serviceCategory,
        serviceRequired: payload.serviceRequired,
        applianceDetails: payload.applianceDetails || '',
        brandName: payload.brandName || '',
        problemDescription: payload.problemDescription || '',
        preferredDate: payload.preferredDate,
        preferredTime: payload.preferredTime,
        imageName: payload.imageName || '',
        status: matchedTech ? 'Assigned' : 'Pending',
        assignedTechId: matchedTech ? matchedTech.id : '',
        assignedTechName: matchedTech ? matchedTech.name : 'Unassigned',
        amount: payload.warrantyType === 'Warranty' ? 0 : catObj?.basePrice || 299,
        paymentStatus: payload.warrantyType === 'Warranty' ? 'Warranty' : 'Pending',
        createdAt: new Date().toISOString().slice(0, 10),
        source: payload.source || 'Customer',
        warrantyType: payload.warrantyType || 'Non-Warranty',
        completionCode: String(Math.floor(1000 + Math.random() * 9000)),
      };
      setBookings((prev) => [fallbackBooking, ...prev]);
      return fallbackBooking;
    }
  };

  const updateBookingStatus = async (ticketId, updates) => {
    setBookings((prev) =>
      prev.map((b) => (b.ticketId === ticketId ? { ...b, ...updates } : b))
    );
    try {
      await apiRequest(`/bookings/${ticketId}`, {
        method: 'PATCH',
        body: JSON.stringify(updates),
      });
    } catch {
      // Optimistic update preserved
    }
  };

  const addReview = async (review) => {
    try {
      const data = await apiRequest('/reviews', {
        method: 'POST',
        body: JSON.stringify(review),
      });
      setReviews((prev) => [data.review, ...prev]);
    } catch {
      setReviews((prev) => [
        {
          id: `REV-${Date.now()}`,
          date: new Date().toISOString().slice(0, 10),
          status: 'Pending',
          ...review,
        },
        ...prev,
      ]);
    }
  };

  const updateReviewStatus = async (id, status) => {
    setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    try {
      await apiRequest(`/reviews/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
    } catch {
      // Optimistic update preserved
    }
  };

  const addComplaint = async (complaint) => {
    try {
      const data = await apiRequest('/complaints', {
        method: 'POST',
        body: JSON.stringify(complaint),
      });
      setComplaints((prev) => [data.complaint, ...prev]);
      return data.complaint;
    } catch {
      const newCmp = {
        id: `CMP-${Math.floor(200 + Math.random() * 799)}`,
        status: 'Open',
        createdAt: new Date().toISOString().slice(0, 10),
        ...complaint,
      };
      setComplaints((prev) => [newCmp, ...prev]);
      return newCmp;
    }
  };

  const addLead = async (lead) => {
    try {
      const data = await apiRequest('/leads', {
        method: 'POST',
        body: JSON.stringify(lead),
      });
      setLeads((prev) => [data.lead, ...prev]);
    } catch {
      setLeads((prev) => [
        {
          id: `LEAD-${Date.now()}`,
          createdAt: new Date().toISOString().slice(0, 10),
          ...lead,
        },
        ...prev,
      ]);
    }
  };

  const adminAddService = async (name) => {
    try {
      const data = await apiRequest('/admin/services', {
        method: 'POST',
        body: JSON.stringify({ name }),
      });
      setServices((prev) => [...prev, data.service]);
    } catch {
      setServices((prev) => [
        ...prev,
        {
          id: name.toLowerCase().replace(/\s+/g, '-'),
          name,
          icon: 'Wrench',
          requiresAppliance: false,
          requiresBrand: false,
          basePrice: 249,
          subServices: ['Standard Service'],
          brands: [],
        },
      ]);
    }
  };

  const adminDeleteService = async (id) => {
    setServices((prev) => prev.filter((s) => s.id !== id));
    try {
      await apiRequest(`/admin/services/${id}`, { method: 'DELETE' });
    } catch {
      // Optimistic
    }
  };

  const adminAddPinCode = async (payload) => {
    try {
      const data = await apiRequest('/admin/pincodes', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setPinCodes((prev) => [...prev, data.pinCode]);
    } catch {
      setPinCodes((prev) => [...prev, { ...payload, active: true }]);
    }
  };

  const adminTogglePinCode = async (pinCode) => {
    setPinCodes((prev) =>
      prev.map((p) => (p.pinCode === pinCode ? { ...p, active: !p.active } : p))
    );
    try {
      await apiRequest(`/admin/pincodes/${pinCode}`, { method: 'PATCH' });
    } catch {
      // Optimistic
    }
  };

  const adminToggleProviderKyc = async (id, kycStatus) => {
    setTechnicians((prev) =>
      prev.map((t) => (t.id === id ? { ...t, kycStatus } : t))
    );
    try {
      await apiRequest(`/admin/providers/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ kycStatus }),
      });
    } catch {
      // Optimistic
    }
  };

  const adminAddVlog = async (payload) => {
    try {
      const data = await apiRequest('/admin/vlogs', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setVlogs((prev) => [data.vlog, ...prev]);
    } catch {
      setVlogs((prev) => [
        {
          id: `VLOG-${Date.now()}`,
          publishedAt: new Date().toISOString().slice(0, 10),
          ...payload,
        },
        ...prev,
      ]);
    }
  };

  const adminDeleteVlog = async (id) => {
    setVlogs((prev) => prev.filter((v) => v.id !== id));
    try {
      await apiRequest(`/admin/vlogs/${id}`, { method: 'DELETE' });
    } catch {
      // Optimistic
    }
  };

  const adminUpdateCms = async (updates) => {
    setCms((prev) => ({ ...prev, ...updates }));
    try {
      await apiRequest('/admin/cms', {
        method: 'PATCH',
        body: JSON.stringify(updates),
      });
    } catch {
      // Optimistic
    }
  };

  return (
    <AppContext.Provider
      value={{
        services,
        setServices,
        pinCodes,
        setPinCodes,
        technicians,
        setTechnicians,
        bookings,
        setBookings,
        reviews,
        setReviews,
        vlogs,
        setVlogs,
        complaints,
        setComplaints,
        cms,
        setCms,
        currentUser,
        loginWithCredentials,
        registerAccount,
        loginAs,
        logout,
        bookingModalCategory,
        setBookingModalCategory,
        legalModal,
        setLegalModal,
        notifications,
        setNotifications,
        leads,
        addLead,
        createBooking,
        updateBookingStatus,
        addReview,
        updateReviewStatus,
        addComplaint,
        adminAddService,
        adminDeleteService,
        adminAddPinCode,
        adminTogglePinCode,
        adminToggleProviderKyc,
        adminAddVlog,
        adminDeleteVlog,
        adminUpdateCms,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
