import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'url';
import { isDbConnected } from '../config/db.js';
import User from '../models/User.js';
import ServiceCategory from '../models/ServiceCategory.js';
import ServiceArea from '../models/ServiceArea.js';
import ProviderProfile from '../models/ProviderProfile.js';
import Booking from '../models/Booking.js';
import Review from '../models/Review.js';
import Vlog from '../models/Vlog.js';
import Complaint from '../models/Complaint.js';
import Lead from '../models/Lead.js';
import CmsContent from '../models/CmsContent.js';
import {
  SEED_SERVICES,
  SEED_PIN_CODES,
  SEED_TECHNICIANS,
  SEED_BOOKINGS,
  SEED_REVIEWS,
  SEED_VLOGS,
  SEED_COMPLAINTS,
  SEED_LEADS,
  SEED_CMS,
  SEED_USERS,
} from '../data/seedData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOCAL_DB_PATH = path.resolve(__dirname, '../../data/local-db.json');

let memoryFallback = null;

function createInitialLocalState() {
  const defaultPassHash = bcrypt.hashSync('onit1234', 10);
  const users = SEED_USERS.map((u, idx) => ({
    _id: `USR-${idx + 1}`,
    ...u,
    passwordHash: defaultPassHash,
    isActive: true,
  }));

  const ananya = users.find((u) => u.role === 'customer');
  const apex = users.find((u) => u.role === 'client');
  const kent = users.find((u) => u.role === 'oem');
  const rajesh = users.find((u) => u.role === 'provider');

  const bookings = SEED_BOOKINGS.map((b) => ({
    ...b,
    createdByUserId:
      b.source === 'Customer'
        ? ananya._id
        : b.source === 'Client B2B'
        ? apex._id
        : kent._id,
  }));

  const technicians = SEED_TECHNICIANS.map((t) =>
    t.id === 'TECH-101' ? { ...t, userId: rajesh._id } : t
  );

  const reviews = SEED_REVIEWS.map((r) =>
    r.customerName === 'Ananya Gupta' ? { ...r, userId: ananya._id } : r
  );

  const complaints = SEED_COMPLAINTS.map((c) => ({
    ...c,
    userId: c.raisedBy === 'Ananya Gupta' ? ananya._id : apex._id,
  }));

  return {
    users,
    services: [...SEED_SERVICES],
    pinCodes: [...SEED_PIN_CODES],
    technicians,
    bookings,
    reviews,
    vlogs: [...SEED_VLOGS],
    complaints,
    leads: [...SEED_LEADS],
    cms: { ...SEED_CMS },
  };
}

function readLocalDb() {
  if (memoryFallback) return memoryFallback;
  if (!process.env.VERCEL && fs.existsSync(LOCAL_DB_PATH)) {
    try {
      memoryFallback = JSON.parse(fs.readFileSync(LOCAL_DB_PATH, 'utf-8'));
      return memoryFallback;
    } catch {
      // reseed
    }
  }
  memoryFallback = createInitialLocalState();
  writeLocalDb(memoryFallback);
  return memoryFallback;
}

function writeLocalDb(data) {
  memoryFallback = data;
  if (process.env.VERCEL) return;
  try {
    fs.mkdirSync(path.dirname(LOCAL_DB_PATH), { recursive: true });
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(data, null, 2));
  } catch {
    // ignore read-only fs
  }
}

export async function ensureSeeded() {
  if (!isDbConnected()) {
    readLocalDb();
    return;
  }

  if ((await User.countDocuments()) === 0) {
    const defaultPassHash = await bcrypt.hash('onit1234', 10);
    await User.insertMany(
      SEED_USERS.map((u) => ({
        ...u,
        passwordHash: defaultPassHash,
      }))
    );
  }

  const [ananya, apex, kent, rajesh] = await Promise.all([
    User.findOne({ email: 'ananya@example.com' }).lean(),
    User.findOne({ email: 'facilities@apextowers.in' }).lean(),
    User.findOne({ email: 'service.desk@kent-oem.in' }).lean(),
    User.findOne({ email: 'rajesh.tech@onit.in' }).lean(),
  ]);

  if ((await ServiceCategory.countDocuments()) === 0) await ServiceCategory.insertMany(SEED_SERVICES);
  if ((await ServiceArea.countDocuments()) === 0) await ServiceArea.insertMany(SEED_PIN_CODES);
  if ((await ProviderProfile.countDocuments()) === 0) {
    await ProviderProfile.insertMany(
      SEED_TECHNICIANS.map((t) =>
        t.id === 'TECH-101' && rajesh ? { ...t, userId: String(rajesh._id) } : t
      )
    );
  } else if (rajesh) {
    await ProviderProfile.updateOne(
      { id: 'TECH-101', $or: [{ userId: '' }, { userId: { $exists: false } }] },
      { $set: { userId: String(rajesh._id) } }
    );
  }

  if ((await Booking.countDocuments()) === 0) {
    await Booking.insertMany(
      SEED_BOOKINGS.map((b) => ({
        ...b,
        createdByUserId:
          b.source === 'Customer' && ananya
            ? String(ananya._id)
            : b.source === 'Client B2B' && apex
            ? String(apex._id)
            : kent
            ? String(kent._id)
            : '',
      }))
    );
  } else {
    if (ananya) {
      await Booking.updateMany(
        { customerName: 'Ananya Gupta', $or: [{ createdByUserId: '' }, { createdByUserId: { $exists: false } }] },
        { $set: { createdByUserId: String(ananya._id) } }
      );
    }
    if (apex) {
      await Booking.updateMany(
        { customerName: 'Apex Corporate Towers', $or: [{ createdByUserId: '' }, { createdByUserId: { $exists: false } }] },
        { $set: { createdByUserId: String(apex._id) } }
      );
    }
    if (kent) {
      await Booking.updateMany(
        { source: 'OEM', $or: [{ createdByUserId: '' }, { createdByUserId: { $exists: false } }] },
        { $set: { createdByUserId: String(kent._id) } }
      );
    }
  }

  if ((await Review.countDocuments()) === 0) {
    await Review.insertMany(
      SEED_REVIEWS.map((r) =>
        r.customerName === 'Ananya Gupta' && ananya ? { ...r, userId: String(ananya._id) } : r
      )
    );
  }
  if ((await Vlog.countDocuments()) === 0) await Vlog.insertMany(SEED_VLOGS);
  if ((await Complaint.countDocuments()) === 0) {
    await Complaint.insertMany(
      SEED_COMPLAINTS.map((c) => ({
        ...c,
        userId:
          c.raisedBy === 'Ananya Gupta' && ananya
            ? String(ananya._id)
            : apex
            ? String(apex._id)
            : '',
      }))
    );
  }
  if ((await Lead.countDocuments()) === 0) await Lead.insertMany(SEED_LEADS);

  const cmsDoc = await CmsContent.findOne({ key: 'main' }).lean();
  if (!cmsDoc) {
    await CmsContent.create(SEED_CMS);
  } else {
    const patch = {};
    if (!cmsDoc.chatbotFaqs?.length) {
      patch.chatbotFaqs = SEED_CMS.chatbotFaqs;
      patch.notificationSettings = SEED_CMS.notificationSettings;
      patch.teamMembers = SEED_CMS.teamMembers;
    }
    if (!cmsDoc.officeAddress) {
      patch.officeAddress = SEED_CMS.officeAddress;
      patch.officePhones = SEED_CMS.officePhones;
      patch.officeEmail = SEED_CMS.officeEmail;
    }
    if (Object.keys(patch).length > 0) {
      await CmsContent.updateOne({ key: 'main' }, { $set: patch });
    }
  }
}

function maskTechnicians(list) {
  return list.map(({ id, userId, name, skills, pinCodes, rating, availability, completedJobs, kycStatus, kycDocumentName, kycDocumentUrl, earnings }) => ({
    id,
    userId: userId ? String(userId) : '',
    name,
    skills,
    pinCodes,
    rating,
    availability,
    completedJobs,
    kycStatus,
    kycDocumentName: kycDocumentName || '',
    kycDocumentUrl: kycDocumentUrl || '',
    earnings,
  }));
}

export const store = {
  async getPublicBootstrap() {
    if (isDbConnected()) {
      const [services, pinCodes, technicians, reviews, vlogs, cms] = await Promise.all([
        ServiceCategory.find({ isActive: true }).lean(),
        ServiceArea.find().lean(),
        ProviderProfile.find().lean(),
        Review.find({ status: 'Approved' }).sort({ date: -1 }).lean(),
        Vlog.find().sort({ publishedAt: -1 }).lean(),
        CmsContent.findOne({ key: 'main' }).lean(),
      ]);
      return {
        services,
        pinCodes,
        technicians: maskTechnicians(technicians),
        reviews,
        vlogs,
        cms,
      };
    }
    const db = readLocalDb();
    return {
      services: db.services,
      pinCodes: db.pinCodes,
      technicians: maskTechnicians(db.technicians),
      reviews: db.reviews.filter((r) => r.status === 'Approved'),
      vlogs: db.vlogs,
      cms: db.cms,
    };
  },

  async getPortalData(authUser) {
    if (!authUser) return { bookings: [], reviews: [], complaints: [], leads: [], users: [] };
    const userId = String(authUser.sub);
    const role = authUser.role;

    if (isDbConnected()) {
      const userRecord = await User.findById(userId).lean();
      if (role === 'admin') {
        const [bookings, reviews, complaints, leads, users] = await Promise.all([
          Booking.find().sort({ createdAt: -1 }).lean(),
          Review.find().sort({ date: -1 }).lean(),
          Complaint.find().sort({ createdAt: -1 }).lean(),
          Lead.find().sort({ createdAt: -1 }).lean(),
          User.find().select('-passwordHash').lean(),
        ]);
        return { bookings, reviews, complaints, leads, users };
      }

      if (role === 'provider') {
        let providerProfile = await ProviderProfile.findOne({ userId }).lean();
        if (!providerProfile && userRecord) {
          providerProfile = await ProviderProfile.findOne({ name: userRecord.name }).lean();
        }
        const techId = providerProfile?.id || '';
        const skills = providerProfile?.skills || [];
        const pins = providerProfile?.pinCodes || [];
        const allBookings = await Booking.find().sort({ createdAt: -1 }).lean();
        const bookings = allBookings.filter(
          (b) =>
            (techId && b.assignedTechId === techId) ||
            (b.status === 'Pending' &&
              !b.rejectedTechIds?.includes(techId) &&
              skills.includes(b.serviceCategory) &&
              pins.includes(b.pinCode))
        );
        const reviews = await Review.find({ status: 'Approved' }).sort({ date: -1 }).lean();
        return { bookings, reviews, complaints: [], leads: [], users: [], providerProfile };
      }

      const orFilters = [{ createdByUserId: userId }];
      if (userRecord?.mobile) orFilters.push({ mobile: userRecord.mobile });
      if (userRecord?.email) orFilters.push({ customerEmail: userRecord.email });

      const [bookings, reviews, complaints] = await Promise.all([
        Booking.find({ $or: orFilters }).sort({ createdAt: -1 }).lean(),
        Review.find({ userId }).sort({ date: -1 }).lean(),
        Complaint.find({ userId }).sort({ createdAt: -1 }).lean(),
      ]);
      return { bookings, reviews, complaints, leads: [], users: [] };
    }

    const db = readLocalDb();
    const userRecord = db.users.find((u) => u._id === userId);
    if (role === 'admin') {
      return {
        bookings: db.bookings,
        reviews: db.reviews,
        complaints: db.complaints,
        leads: db.leads,
        users: db.users.map(({ passwordHash, ...rest }) => rest),
      };
    }
    if (role === 'provider') {
      const providerProfile =
        db.technicians.find((t) => t.userId === userId) ||
        db.technicians.find((t) => t.name === userRecord?.name);
      const techId = providerProfile?.id || '';
      const skills = providerProfile?.skills || [];
      const pins = providerProfile?.pinCodes || [];
      const bookings = db.bookings.filter(
        (b) =>
          (techId && b.assignedTechId === techId) ||
          (b.status === 'Pending' &&
            !b.rejectedTechIds?.includes(techId) &&
            skills.includes(b.serviceCategory) &&
            pins.includes(b.pinCode))
      );
      return {
        bookings,
        reviews: db.reviews.filter((r) => r.status === 'Approved'),
        complaints: [],
        leads: [],
        users: [],
        providerProfile,
      };
    }
    return {
      bookings: db.bookings.filter(
        (b) =>
          b.createdByUserId === userId ||
          (userRecord?.mobile && b.mobile === userRecord.mobile) ||
          (userRecord?.email && b.customerEmail === userRecord.email)
      ),
      reviews: db.reviews.filter((r) => r.userId === userId),
      complaints: db.complaints.filter((c) => c.userId === userId),
      leads: [],
      users: [],
    };
  },

  async findUserByIdentifier(identifier, role) {
    const q = identifier.trim().toLowerCase();
    if (isDbConnected()) {
      const filter = { $or: [{ email: q }, { mobile: identifier.trim() }] };
      if (role) filter.role = role;
      return User.findOne(filter).lean();
    }
    const db = readLocalDb();
    return db.users.find(
      (u) =>
        (!role || u.role === role) &&
        (u.email?.toLowerCase() === q || u.mobile === identifier.trim())
    );
  },

  async findDemoUser(role) {
    if (isDbConnected()) return User.findOne({ role }).lean();
    return readLocalDb().users.find((u) => u.role === role);
  },

  async findUserById(id) {
    if (isDbConnected()) return User.findById(id).lean();
    return readLocalDb().users.find((u) => u._id === id);
  },

  async createUser(payload) {
    let createdUser;
    if (isDbConnected()) {
      createdUser = (await User.create(payload)).toObject();
    } else {
      const db = readLocalDb();
      createdUser = { _id: `USR-${Date.now()}`, isActive: true, ...payload };
      db.users.push(createdUser);
      writeLocalDb(db);
    }

    if (createdUser.role === 'provider') {
      const newTech = {
        id: `TECH-${Math.floor(200 + Math.random() * 799)}`,
        userId: String(createdUser._id),
        name: createdUser.name,
        skills: [],
        pinCodes: [],
        rating: 5.0,
        completedJobs: 0,
        availability: 'Available',
        kycStatus: 'Pending',
        kycDocumentName: '',
        earnings: 0,
      };
      if (isDbConnected()) {
        await ProviderProfile.create(newTech);
      } else {
        const db = readLocalDb();
        db.technicians.push(newTech);
        writeLocalDb(db);
      }
    }

    return createdUser;
  },

  async updateUserProfile(userId, updates) {
    const allowed = {};
    ['name', 'email', 'mobile', 'contactPerson', 'gstin', 'addresses', 'sites', 'categories'].forEach(
      (k) => {
        if (updates[k] !== undefined) allowed[k] = updates[k];
      }
    );
    if (isDbConnected()) {
      return User.findByIdAndUpdate(userId, allowed, { new: true }).select('-passwordHash').lean();
    }
    const db = readLocalDb();
    const idx = db.users.findIndex((u) => u._id === userId);
    if (idx === -1) return null;
    db.users[idx] = { ...db.users[idx], ...allowed };
    writeLocalDb(db);
    const { passwordHash, ...safe } = db.users[idx];
    return safe;
  },

  async updateProviderByUser(userId, updates) {
    const allowed = {};
    ['skills', 'pinCodes', 'availability', 'kycDocumentName', 'kycDocumentUrl'].forEach((k) => {
      if (updates[k] !== undefined) allowed[k] = updates[k];
    });
    if (isDbConnected()) {
      const prof = await ProviderProfile.findOneAndUpdate({ userId: String(userId) }, allowed, {
        new: true,
      }).lean();
      return prof;
    }
    const db = readLocalDb();
    const idx = db.technicians.findIndex((t) => t.userId === String(userId));
    if (idx === -1) return null;
    db.technicians[idx] = { ...db.technicians[idx], ...allowed };
    writeLocalDb(db);
    return db.technicians[idx];
  },

  async listUsers() {
    if (isDbConnected()) return User.find().select('-passwordHash').lean();
    return readLocalDb().users.map(({ passwordHash, ...rest }) => rest);
  },

  async findBooking(ticketId) {
    const tid = ticketId.trim().toUpperCase();
    if (isDbConnected()) return Booking.findOne({ ticketId: tid }).lean();
    return readLocalDb().bookings.find((b) => b.ticketId === tid);
  },

  async createBooking(payload) {
    const rand = Math.floor(1000 + Math.random() * 9000);
    const ticketId = `ONIT-2026-${rand}`;

    const techs = isDbConnected()
      ? await ProviderProfile.find().lean()
      : readLocalDb().technicians;
    const services = isDbConnected()
      ? await ServiceCategory.find().lean()
      : readLocalDb().services;

    const matchedTech = techs.find(
      (t) =>
        t.availability === 'Available' &&
        t.pinCodes.includes(payload.pinCode) &&
        t.skills.includes(payload.serviceCategory)
    );
    const catObj = services.find((s) => s.name === payload.serviceCategory);

    const newBooking = {
      ticketId,
      createdByUserId: payload.createdByUserId || '',
      customerName: payload.customerName,
      customerEmail: payload.customerEmail || '',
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
      imageUrl: payload.imageUrl || '',
      status: matchedTech ? 'Assigned' : 'Pending',
      assignedTechId: matchedTech ? matchedTech.id : '',
      assignedTechName: matchedTech ? matchedTech.name : 'Unassigned',
      amount: payload.warrantyType === 'Warranty' ? 0 : catObj?.basePrice || 299,
      paymentStatus: payload.warrantyType === 'Warranty' ? 'Warranty' : 'Pending',
      createdAt: new Date().toISOString().slice(0, 10),
      source: payload.source || 'Customer',
      warrantyType: payload.warrantyType || 'Non-Warranty',
      partsUsed: payload.partsUsed || '',
      partsCost: Number(payload.partsCost || 0),
      tatHours: 24,
      completionCode: String(Math.floor(1000 + Math.random() * 9000)),
    };

    if (isDbConnected()) {
      return (await Booking.create(newBooking)).toObject();
    }
    const db = readLocalDb();
    db.bookings.unshift(newBooking);
    writeLocalDb(db);
    return newBooking;
  },

  async updateBooking(ticketId, updates) {
    const tid = ticketId.trim().toUpperCase();
    const existing = await this.findBooking(tid);
    if (!existing) return null;

    let updated;
    if (isDbConnected()) {
      updated = await Booking.findOneAndUpdate({ ticketId: tid }, updates, { new: true }).lean();
    } else {
      const db = readLocalDb();
      const idx = db.bookings.findIndex((b) => b.ticketId === tid);
      if (idx === -1) return null;
      db.bookings[idx] = { ...db.bookings[idx], ...updates };
      writeLocalDb(db);
      updated = db.bookings[idx];
    }

    if (existing.status !== 'Completed' && updated.status === 'Completed' && updated.assignedTechId) {
      if (isDbConnected()) {
        await ProviderProfile.updateOne(
          { id: updated.assignedTechId },
          { $inc: { completedJobs: 1, earnings: updated.amount || 0 } }
        );
      } else {
        const db = readLocalDb();
        const tIdx = db.technicians.findIndex((t) => t.id === updated.assignedTechId);
        if (tIdx !== -1) {
          db.technicians[tIdx].completedJobs = (db.technicians[tIdx].completedJobs || 0) + 1;
          db.technicians[tIdx].earnings = (db.technicians[tIdx].earnings || 0) + (updated.amount || 0);
          writeLocalDb(db);
        }
      }
    }

    return updated;
  },

  async rejectBooking(ticketId, techId) {
    const tid = ticketId.trim().toUpperCase();
    if (isDbConnected()) {
      return Booking.findOneAndUpdate(
        { ticketId: tid },
        { $addToSet: { rejectedTechIds: techId } },
        { new: true }
      ).lean();
    }
    const db = readLocalDb();
    const idx = db.bookings.findIndex((b) => b.ticketId === tid);
    if (idx === -1) return null;
    const prev = db.bookings[idx].rejectedTechIds || [];
    if (!prev.includes(techId)) prev.push(techId);
    db.bookings[idx].rejectedTechIds = prev;
    writeLocalDb(db);
    return db.bookings[idx];
  },

  async searchByPin(pinCode) {
    const pin = pinCode.trim();
    const techs = isDbConnected()
      ? await ProviderProfile.find({ pinCodes: pin }).lean()
      : readLocalDb().technicians.filter((t) => t.pinCodes.includes(pin));

    const safeTechs = techs.map(({ id, name, skills, rating, availability, completedJobs }) => ({
      id,
      name,
      skills,
      rating,
      availability,
      completedJobs,
    }));

    return {
      pinCode: pin,
      count: safeTechs.length,
      categories: [...new Set(safeTechs.flatMap((t) => t.skills))],
      technicians: safeTechs,
    };
  },

  async addReview(payload) {
    const review = {
      id: `REV-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      status: 'Pending',
      ...payload,
    };
    if (isDbConnected()) return (await Review.create(review)).toObject();
    const db = readLocalDb();
    db.reviews.unshift(review);
    writeLocalDb(db);
    return review;
  },

  async updateReviewStatus(id, status) {
    if (isDbConnected()) return Review.findOneAndUpdate({ id }, { status }, { new: true }).lean();
    const db = readLocalDb();
    const idx = db.reviews.findIndex((r) => r.id === id);
    if (idx === -1) return null;
    db.reviews[idx].status = status;
    writeLocalDb(db);
    return db.reviews[idx];
  },

  async addComplaint(payload) {
    const cmp = {
      id: `CMP-${Math.floor(200 + Math.random() * 799)}`,
      status: 'Open',
      createdAt: new Date().toISOString().slice(0, 10),
      ...payload,
    };
    if (isDbConnected()) return (await Complaint.create(cmp)).toObject();
    const db = readLocalDb();
    db.complaints.unshift(cmp);
    writeLocalDb(db);
    return cmp;
  },

  async updateComplaintStatus(id, status) {
    if (isDbConnected()) return Complaint.findOneAndUpdate({ id }, { status }, { new: true }).lean();
    const db = readLocalDb();
    const idx = db.complaints.findIndex((c) => c.id === id);
    if (idx === -1) return null;
    db.complaints[idx].status = status;
    writeLocalDb(db);
    return db.complaints[idx];
  },

  async addLead(payload) {
    const lead = {
      id: `LEAD-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
      ...payload,
    };
    if (isDbConnected()) return (await Lead.create(lead)).toObject();
    const db = readLocalDb();
    db.leads.unshift(lead);
    writeLocalDb(db);
    return lead;
  },

  async addService(payload) {
    const svc = {
      id: payload.name.toLowerCase().replace(/\s+/g, '-'),
      icon: 'Wrench',
      requiresAppliance: false,
      requiresBrand: false,
      basePrice: 249,
      subServices: ['Standard Service'],
      brands: [],
      ...payload,
    };
    if (isDbConnected()) return (await ServiceCategory.create(svc)).toObject();
    const db = readLocalDb();
    db.services.push(svc);
    writeLocalDb(db);
    return svc;
  },

  async updateService(id, updates) {
    if (isDbConnected()) {
      return ServiceCategory.findOneAndUpdate({ id }, updates, { new: true }).lean();
    }
    const db = readLocalDb();
    const idx = db.services.findIndex((s) => s.id === id);
    if (idx === -1) return null;
    db.services[idx] = { ...db.services[idx], ...updates };
    writeLocalDb(db);
    return db.services[idx];
  },

  async deleteService(id) {
    if (isDbConnected()) {
      await ServiceCategory.deleteOne({ id });
      return true;
    }
    const db = readLocalDb();
    db.services = db.services.filter((s) => s.id !== id);
    writeLocalDb(db);
    return true;
  },

  async addPinCode(payload) {
    const area = { active: true, ...payload };
    if (isDbConnected()) return (await ServiceArea.create(area)).toObject();
    const db = readLocalDb();
    db.pinCodes.push(area);
    writeLocalDb(db);
    return area;
  },

  async togglePinCode(pinCode) {
    if (isDbConnected()) {
      const doc = await ServiceArea.findOne({ pinCode });
      if (!doc) return null;
      doc.active = !doc.active;
      await doc.save();
      return doc.toObject();
    }
    const db = readLocalDb();
    const idx = db.pinCodes.findIndex((p) => p.pinCode === pinCode);
    if (idx === -1) return null;
    db.pinCodes[idx].active = !db.pinCodes[idx].active;
    writeLocalDb(db);
    return db.pinCodes[idx];
  },

  async updateProvider(id, updates) {
    if (isDbConnected()) {
      return ProviderProfile.findOneAndUpdate({ id }, updates, { new: true }).lean();
    }
    const db = readLocalDb();
    const idx = db.technicians.findIndex((t) => t.id === id);
    if (idx === -1) return null;
    db.technicians[idx] = { ...db.technicians[idx], ...updates };
    writeLocalDb(db);
    return db.technicians[idx];
  },

  async addVlog(payload) {
    const vlog = {
      id: `VLOG-${Date.now()}`,
      publishedAt: new Date().toISOString().slice(0, 10),
      ...payload,
    };
    if (isDbConnected()) return (await Vlog.create(vlog)).toObject();
    const db = readLocalDb();
    db.vlogs.unshift(vlog);
    writeLocalDb(db);
    return vlog;
  },

  async deleteVlog(id) {
    if (isDbConnected()) {
      await Vlog.deleteOne({ id });
      return true;
    }
    const db = readLocalDb();
    db.vlogs = db.vlogs.filter((v) => v.id !== id);
    writeLocalDb(db);
    return true;
  },

  async updateCms(updates) {
    if (isDbConnected()) {
      return CmsContent.findOneAndUpdate({ key: 'main' }, updates, { new: true }).lean();
    }
    const db = readLocalDb();
    db.cms = { ...db.cms, ...updates };
    writeLocalDb(db);
    return db.cms;
  },
};
