import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiRequest, getStoredToken, setStoredToken } from '../services/api';

const AppContext = createContext(null);

const EMPTY_CMS = {
  heroHeading: 'Ab har kaam bahut asaan.',
  qrTitle: 'Scan the QR to Book the Service',
  qrSubtitle: 'Scan the QR code, select the service and book your ticket.',
  aboutSummary: '',
  officeAddress: 'GC52, Aditya Gold Crest, Indirapuram, Ghaziabad - 201014 (UP)',
  officePhones: '9148236080, 7204027477',
  officeEmail: 'services.onit@gmail.com',
  termsText: '',
  privacyText: '',
  chatbotFaqs: [],
  notificationSettings: { whatsapp: true, email: true, sms: false },
  teamMembers: [],
};

export function AppProvider({ children }) {
  const [loading, setLoading] = useState(true);
  const [services, setServices] = useState([]);
  const [pinCodes, setPinCodes] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [vlogs, setVlogs] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [leads, setLeads] = useState([]);
  const [users, setUsers] = useState([]);
  const [providerProfile, setProviderProfile] = useState(null);
  const [cms, setCms] = useState(EMPTY_CMS);

  const [currentUser, setCurrentUser] = useState(null);
  const [bookingModalCategory, setBookingModalCategory] = useState(null);
  const [legalModal, setLegalModal] = useState(null);
  const [notifications, setNotifications] = useState([]);

  const loadPublicData = useCallback(async () => {
    const data = await apiRequest('/bootstrap');
    setServices(data.services || []);
    setPinCodes(data.pinCodes || []);
    setTechnicians(data.technicians || []);
    setReviews(data.reviews || []);
    setVlogs(data.vlogs || []);
    if (data.cms) setCms({ ...EMPTY_CMS, ...data.cms });
  }, []);

  const loadPortalData = useCallback(async () => {
    if (!getStoredToken()) return;
    const pData = await apiRequest('/portal-data');
    setBookings(pData.bookings || []);
    if (pData.reviews) setReviews(pData.reviews);
    setComplaints(pData.complaints || []);
    setLeads(pData.leads || []);
    setUsers(pData.users || []);
    setProviderProfile(pData.providerProfile || null);

    setNotifications(
      (pData.bookings || []).slice(0, 5).map((b) => ({
        id: b.ticketId,
        text: `Ticket ${b.ticketId} (${b.serviceCategory}) — ${b.status}`,
        time: b.createdAt,
        read: false,
      }))
    );
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        await loadPublicData();
        if (getStoredToken()) {
          try {
            const me = await apiRequest('/auth/me');
            if (active && me.user) {
              setCurrentUser(me.user);
              await loadPortalData();
            }
          } catch {
            setStoredToken(null);
          }
        }
      } catch (err) {
        console.error('Bootstrap error:', err.message);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [loadPublicData, loadPortalData]);

  const loginWithCredentials = async ({ role, identifier, password }) => {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ role, identifier, password }),
    });
    setStoredToken(data.token);
    setCurrentUser(data.user);
    await loadPortalData();
    return data.user;
  };

  const registerAccount = async ({ role, name, identifier, password }) => {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ role, name, identifier, password }),
    });
    setStoredToken(data.token);
    setCurrentUser(data.user);
    await loadPortalData();
    return data.user;
  };

  const loginAs = async (role) => {
    const data = await apiRequest('/auth/demo-login', {
      method: 'POST',
      body: JSON.stringify({ role }),
    });
    setStoredToken(data.token);
    setCurrentUser(data.user);
    await loadPortalData();
    return data.user;
  };

  const logout = async () => {
    setStoredToken(null);
    setCurrentUser(null);
    setBookings([]);
    setComplaints([]);
    setLeads([]);
    setUsers([]);
    setProviderProfile(null);
    setNotifications([]);
    await loadPublicData().catch(() => {});
  };

  const updateProfile = async (updates) => {
    const data = await apiRequest('/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    setCurrentUser(data.user);
    return data.user;
  };

  const updateProviderProfile = async (updates) => {
    const data = await apiRequest('/provider/profile', {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    setProviderProfile(data.provider);
    setTechnicians((prev) =>
      prev.map((t) => (t.id === data.provider.id ? { ...t, ...data.provider } : t))
    );
    await loadPortalData();
    return data.provider;
  };

  const createBooking = async (payload) => {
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
  };

  const updateBookingStatus = async (ticketId, updates) => {
    const data = await apiRequest(`/bookings/${ticketId}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    setBookings((prev) =>
      prev.map((b) => (b.ticketId === ticketId ? data.booking : b))
    );
    return data.booking;
  };

  const rejectBooking = async (ticketId, techId) => {
    await apiRequest(`/bookings/${ticketId}/reject`, {
      method: 'POST',
      body: JSON.stringify({ techId }),
    });
    setBookings((prev) => prev.filter((b) => b.ticketId !== ticketId));
  };

  const uploadFileToCloud = (file, folder = 'onit_services') => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const data = await apiRequest('/upload', {
            method: 'POST',
            body: JSON.stringify({
              dataUrl: reader.result,
              fileName: file.name,
              folder,
            }),
          });
          resolve(data);
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  };

  const payBookingWithRazorpay = async (ticketId, amount) => {
    const orderRes = await apiRequest('/payments/create-order', {
      method: 'POST',
      body: JSON.stringify({ ticketId, amount }),
    });
    if (orderRes.keyId && typeof window !== 'undefined' && window.Razorpay) {
      return new Promise((resolve, reject) => {
        const rzp = new window.Razorpay({
          key: orderRes.keyId,
          amount: orderRes.order.amount,
          currency: 'INR',
          name: 'ONIT Services',
          description: `Service Ticket ${ticketId}`,
          order_id: orderRes.order.id,
          prefill: {
            name: currentUser?.name || '',
            email: currentUser?.email || '',
            contact: currentUser?.mobile || '',
          },
          theme: { color: '#0891B2' },
          modal: {
            ondismiss: () => resolve(null),
          },
          handler: async (resp) => {
            try {
              const verified = await apiRequest('/payments/verify', {
                method: 'POST',
                body: JSON.stringify({ ticketId, ...resp }),
              });
              setBookings((prev) =>
                prev.map((b) => (b.ticketId === ticketId ? verified.booking : b))
              );
              resolve(verified.booking);
            } catch (err) {
              reject(err);
            }
          },
        });
        rzp.open();
      });
    }

    const verified = await apiRequest('/payments/verify', {
      method: 'POST',
      body: JSON.stringify({
        ticketId,
        razorpay_order_id: orderRes.order.id,
      }),
    });
    setBookings((prev) =>
      prev.map((b) => (b.ticketId === ticketId ? verified.booking : b))
    );
    return verified.booking;
  };

  const addReview = async (review) => {
    const data = await apiRequest('/reviews', {
      method: 'POST',
      body: JSON.stringify(review),
    });
    setReviews((prev) => [data.review, ...prev]);
    return data.review;
  };

  const updateReviewStatus = async (id, status) => {
    const data = await apiRequest(`/reviews/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    setReviews((prev) => prev.map((r) => (r.id === id ? data.review : r)));
  };

  const addComplaint = async (complaint) => {
    const data = await apiRequest('/complaints', {
      method: 'POST',
      body: JSON.stringify(complaint),
    });
    setComplaints((prev) => [data.complaint, ...prev]);
    return data.complaint;
  };

  const addLead = async (lead) => {
    const data = await apiRequest('/leads', {
      method: 'POST',
      body: JSON.stringify(lead),
    });
    setLeads((prev) => [data.lead, ...prev]);
    return data.lead;
  };

  const adminAddService = async (name) => {
    const data = await apiRequest('/admin/services', {
      method: 'POST',
      body: JSON.stringify({ name }),
    });
    setServices((prev) => [...prev, data.service]);
  };

  const adminUpdateService = async (id, updates) => {
    const data = await apiRequest(`/admin/services/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    setServices((prev) => prev.map((s) => (s.id === id ? data.service : s)));
  };

  const adminUpdateComplaintStatus = async (id, status) => {
    const data = await apiRequest(`/complaints/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    setComplaints((prev) => prev.map((c) => (c.id === id ? data.complaint : c)));
  };

  const adminDeleteService = async (id) => {
    await apiRequest(`/admin/services/${id}`, { method: 'DELETE' });
    setServices((prev) => prev.filter((s) => s.id !== id));
  };

  const adminAddPinCode = async (payload) => {
    const data = await apiRequest('/admin/pincodes', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setPinCodes((prev) => [...prev, data.pinCode]);
  };

  const adminTogglePinCode = async (pinCode) => {
    const data = await apiRequest(`/admin/pincodes/${pinCode}`, { method: 'PATCH' });
    setPinCodes((prev) =>
      prev.map((p) => (p.pinCode === pinCode ? data.pinCode : p))
    );
  };

  const adminToggleProviderKyc = async (id, kycStatus) => {
    const data = await apiRequest(`/admin/providers/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ kycStatus }),
    });
    setTechnicians((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...data.provider } : t))
    );
  };

  const adminAddVlog = async (payload) => {
    const data = await apiRequest('/admin/vlogs', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setVlogs((prev) => [data.vlog, ...prev]);
  };

  const adminDeleteVlog = async (id) => {
    await apiRequest(`/admin/vlogs/${id}`, { method: 'DELETE' });
    setVlogs((prev) => prev.filter((v) => v.id !== id));
  };

  const adminUpdateCms = async (updates) => {
    setCms((prev) => ({ ...prev, ...updates }));
    const data = await apiRequest('/admin/cms', {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    if (data.cms) setCms({ ...EMPTY_CMS, ...data.cms });
  };

  const sendChatMessage = async (message) => {
    return apiRequest('/chatbot', {
      method: 'POST',
      body: JSON.stringify({ message }),
    });
  };

  return (
    <AppContext.Provider
      value={{
        loading,
        services,
        pinCodes,
        technicians,
        bookings,
        reviews,
        vlogs,
        complaints,
        leads,
        users,
        providerProfile,
        cms,
        currentUser,
        loginWithCredentials,
        registerAccount,
        loginAs,
        logout,
        updateProfile,
        updateProviderProfile,
        bookingModalCategory,
        setBookingModalCategory,
        legalModal,
        setLegalModal,
        notifications,
        addLead,
        createBooking,
        updateBookingStatus,
        rejectBooking,
        uploadFileToCloud,
        payBookingWithRazorpay,
        addReview,
        updateReviewStatus,
        addComplaint,
        adminAddService,
        adminUpdateService,
        adminUpdateComplaintStatus,
        adminDeleteService,
        adminAddPinCode,
        adminTogglePinCode,
        adminToggleProviderKyc,
        adminAddVlog,
        adminDeleteVlog,
        adminUpdateCms,
        sendChatMessage,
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
