import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import {
  Bell,
  Briefcase,
  User,
  Award,
  MapPin,
  FileCheck,
  IndianRupee,
  Star,
  LifeBuoy,
  Upload,
} from 'lucide-react';
import DashboardShell from '../../components/DashboardShell';
import { useApp } from '../../context/AppContext';

const TABS = [
  { id: 'jobs', label: 'New & Assigned Jobs', icon: Briefcase },
  { id: 'skills', label: 'Skills & PIN Areas', icon: MapPin },
  { id: 'kyc', label: 'KYC Documents', icon: FileCheck },
  { id: 'earnings', label: 'Earnings & Payments', icon: IndianRupee },
  { id: 'reviews', label: 'Ratings & Reviews', icon: Star },
  { id: 'profile', label: 'Personal Profile', icon: User },
  { id: 'support', label: 'Support / Help', icon: LifeBuoy },
];

export default function ProviderDashboard() {
  const {
    loading,
    currentUser,
    providerProfile,
    services,
    bookings,
    reviews,
    cms,
    updateBookingStatus,
    rejectBooking,
    updateProviderProfile,
    updateProfile,
    uploadFileToCloud,
  } = useApp();

  const [activeTab, setActiveTab] = useState('jobs');
  const [newPin, setNewPin] = useState('');
  const [completionPinInput, setCompletionPinInput] = useState({});
  const [jobError, setJobError] = useState({});
  const [beforeAfter, setBeforeAfter] = useState({});
  const [kycUploading, setKycUploading] = useState(false);

  const [profileForm, setProfileForm] = useState({ name: '', mobile: '', email: '' });
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setProfileForm({
        name: currentUser.name || '',
        mobile: currentUser.mobile || '',
        email: currentUser.email || '',
      });
    }
  }, [currentUser]);

  if (!loading && (!currentUser || currentUser.role !== 'provider')) {
    return <Navigate to="/login?role=provider" replace />;
  }

  const techId = providerProfile?.id || '';
  const availability = providerProfile?.availability || 'Available';
  const skills = providerProfile?.skills || [];
  const pinList = providerProfile?.pinCodes || [];
  const kycFile = providerProfile?.kycDocumentName || 'Upload KYC Document (Aadhaar / PAN)';

  const relevantNewJobs = bookings.filter(
    (b) =>
      b.status === 'Pending' &&
      !b.rejectedTechIds?.includes(techId) &&
      skills.includes(b.serviceCategory) &&
      pinList.includes(b.pinCode)
  );

  const myJobs = bookings.filter((b) => techId && b.assignedTechId === techId);
  const completedJobs = myJobs.filter((b) => b.status === 'Completed');
  const computedEarnings = completedJobs.reduce((sum, b) => sum + (b.amount || 0), 0);

  const toggleSkill = async (catName) => {
    const nextSkills = skills.includes(catName)
      ? skills.filter((s) => s !== catName)
      : [...skills, catName];
    await updateProviderProfile({ skills: nextSkills });
  };

  return (
    <DashboardShell
      portalTitle="Service Provider"
      userName={currentUser?.name || ''}
      tabs={TABS}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="text-xl font-bold text-zinc-950">
          {TABS.find((t) => t.id === activeTab)?.label}
        </h1>
        <button
          type="button"
          onClick={() =>
            updateProviderProfile({
              availability: availability === 'Available' ? 'Offline' : 'Available',
            })
          }
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border ${
            availability === 'Available'
              ? 'bg-teal-50 text-teal-700 border-teal-300'
              : 'bg-zinc-200 text-zinc-700 border-zinc-300'
          }`}
        >
          Status: {availability}
        </button>
      </div>

      {activeTab === 'jobs' && (
        <div className="space-y-6">
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-zinc-950 flex items-center gap-2">
              <Bell className="w-4 h-4 text-cyan-600" />
              New Job Requests (Skill & PIN Matched)
            </h2>
            {relevantNewJobs.length === 0 ? (
              <div className="bg-white border border-zinc-200 rounded-xl p-4 text-xs text-zinc-500">
                No pending requests matching your skills and PIN codes.
              </div>
            ) : (
              relevantNewJobs.map((job) => (
                <div
                  key={job.ticketId}
                  className="bg-white border border-cyan-300 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-zinc-950">
                      {job.ticketId} — {job.serviceCategory} ({job.serviceRequired})
                    </p>
                    <p className="text-zinc-600">
                      PIN: {job.pinCode} • {job.preferredDate} {job.preferredTime}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateBookingStatus(job.ticketId, {
                          status: 'Assigned',
                          assignedTechId: techId,
                          assignedTechName: currentUser.name,
                        })
                      }
                      className="px-3 py-1.5 rounded-lg bg-cyan-600 text-white font-semibold"
                    >
                      Accept Job
                    </button>
                    <button
                      type="button"
                      onClick={() => rejectBooking(job.ticketId, techId)}
                      className="px-3 py-1.5 rounded-lg border border-zinc-300 text-zinc-700 hover:bg-zinc-50 font-medium"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-bold text-zinc-950">Assigned Jobs</h2>
            {myJobs.length === 0 ? (
              <div className="bg-white border border-zinc-200 rounded-xl p-4 text-xs text-zinc-500">
                No assigned jobs yet.
              </div>
            ) : (
              myJobs.map((job) => (
                <div
                  key={job.ticketId}
                  className="bg-white border border-zinc-200 rounded-xl p-4 space-y-3 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono font-bold text-zinc-950">{job.ticketId}</span>
                      <span className="ml-2 px-2 py-0.5 rounded-full bg-cyan-50 text-cyan-800 border border-cyan-200 font-medium">
                        {job.status}
                      </span>
                    </div>
                    <span className="font-semibold text-zinc-700">
                      {job.preferredDate} • {job.preferredTime}
                    </span>
                  </div>

                  <div className="bg-zinc-50 border border-zinc-200 rounded-lg p-3 space-y-1">
                    <p><span className="font-semibold">Customer:</span> {job.customerName} ({job.mobile})</p>
                    <p><span className="font-semibold">Address:</span> {job.address} (PIN: {job.pinCode})</p>
                    <p><span className="font-semibold">Service:</span> {job.serviceCategory} — {job.serviceRequired}</p>
                  </div>

                  {job.status !== 'Completed' && job.status !== 'Cancelled' && (
                    <div className="space-y-2 pt-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {job.status === 'Assigned' && (
                          <button
                            type="button"
                            onClick={() => updateBookingStatus(job.ticketId, { status: 'In Progress' })}
                            className="px-3 py-1.5 rounded-lg bg-zinc-950 text-white font-semibold"
                          >
                            Start Job
                          </button>
                        )}

                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-300 cursor-pointer">
                          <Upload className="w-3.5 h-3.5 text-cyan-600" />
                          <span>
                            {beforeAfter[job.ticketId]?.name ||
                              job.beforeAfterImage ||
                              'Upload Before/After Photo'}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const res = await uploadFileToCloud(file, 'onit_service_photos');
                              setBeforeAfter((prev) => ({
                                ...prev,
                                [job.ticketId]: { name: file.name, url: res.url || '' },
                              }));
                            }}
                          />
                        </label>

                        <input
                          type="text"
                          maxLength={4}
                          placeholder="Customer Completion PIN"
                          value={completionPinInput[job.ticketId] || ''}
                          onChange={(e) => {
                            setJobError({ ...jobError, [job.ticketId]: '' });
                            setCompletionPinInput({
                              ...completionPinInput,
                              [job.ticketId]: e.target.value,
                            });
                          }}
                          className="px-2.5 py-1.5 rounded-lg border border-zinc-300 w-44"
                        />

                        <button
                          type="button"
                          onClick={async () => {
                            setJobError({ ...jobError, [job.ticketId]: '' });
                            try {
                              await updateBookingStatus(job.ticketId, {
                                status: 'Completed',
                                completionPin: completionPinInput[job.ticketId] || '',
                                beforeAfterImage: beforeAfter[job.ticketId]?.name || '',
                                beforeAfterImageUrl: beforeAfter[job.ticketId]?.url || '',
                              });
                            } catch (err) {
                              setJobError({ ...jobError, [job.ticketId]: err.message });
                            }
                          }}
                          className="px-3 py-1.5 rounded-lg bg-teal-600 text-white font-semibold"
                        >
                          Mark Completed
                        </button>
                      </div>
                      {jobError[job.ticketId] && (
                        <p className="text-red-600 font-medium">{jobError[job.ticketId]}</p>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'skills' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
          <div className="bg-white border border-zinc-200 rounded-xl p-5 space-y-3">
            <h2 className="font-semibold text-sm flex items-center gap-2">
              <Award className="w-4 h-4 text-cyan-600" />
              Service Skills
            </h2>
            <div className="flex flex-wrap gap-2">
              {services.map((s) => {
                const active = skills.includes(s.name);
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => toggleSkill(s.name)}
                    className={`px-3 py-1.5 rounded-lg border font-medium ${
                      active
                        ? 'bg-zinc-950 text-white border-zinc-950'
                        : 'bg-white text-zinc-700 border-zinc-300'
                    }`}
                  >
                    {s.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-white border border-zinc-200 rounded-xl p-5 space-y-3">
            <h2 className="font-semibold text-sm">Service Area PIN Codes</h2>
            <div className="flex flex-wrap gap-2">
              {pinList.map((p) => (
                <span key={p} className="px-3 py-1 rounded-full bg-cyan-50 text-cyan-800 border border-cyan-200 font-medium">
                  {p}
                </span>
              ))}
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!/^\d{6}$/.test(newPin)) return;
                if (!pinList.includes(newPin)) {
                  await updateProviderProfile({ pinCodes: [...pinList, newPin] });
                }
                setNewPin('');
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                maxLength={6}
                placeholder="Add 6-digit PIN"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
                className="flex-1 px-3 py-2 rounded-lg border border-zinc-300"
              />
              <button type="submit" className="px-4 py-2 rounded-lg bg-zinc-950 text-white font-semibold">
                Add
              </button>
            </form>
          </div>
        </div>
      )}

      {activeTab === 'kyc' && (
        <div className="bg-white border border-zinc-200 rounded-xl p-5 max-w-lg space-y-3 text-xs">
          <p className="font-semibold">
            KYC Status: <span className="text-teal-700">{providerProfile?.kycStatus || 'Pending'}</span>
          </p>
          <label className="flex items-center gap-2 px-3 py-3 rounded-lg border border-dashed border-zinc-300 cursor-pointer">
            <Upload className="w-4 h-4 text-cyan-600" />
            <span>{kycUploading ? 'Uploading to Cloudinary...' : kycFile}</span>
            <input
              type="file"
              accept="image/*,.pdf"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setKycUploading(true);
                try {
                  const res = await uploadFileToCloud(file, 'onit_kyc');
                  await updateProviderProfile({
                    kycDocumentName: file.name,
                    kycDocumentUrl: res.url || '',
                  });
                } finally {
                  setKycUploading(false);
                }
              }}
            />
          </label>
          {providerProfile?.kycDocumentUrl && (
            <a
              href={providerProfile.kycDocumentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block text-cyan-700 font-semibold hover:underline"
            >
              View Uploaded Document →
            </a>
          )}
        </div>
      )}

      {activeTab === 'earnings' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-zinc-200 rounded-xl p-4">
            <p className="text-xs text-zinc-500">Earnings</p>
            <p className="text-2xl font-bold text-zinc-950 mt-1">
              ₹{computedEarnings || providerProfile?.earnings || 0}
            </p>
          </div>
          <div className="bg-white border border-zinc-200 rounded-xl p-4">
            <p className="text-xs text-zinc-500">Completed Jobs</p>
            <p className="text-2xl font-bold text-cyan-700 mt-1">
              {completedJobs.length || providerProfile?.completedJobs || 0}
            </p>
          </div>
          <div className="bg-white border border-zinc-200 rounded-xl p-4">
            <p className="text-xs text-zinc-500">Rating</p>
            <p className="text-2xl font-bold text-zinc-950 mt-1">{providerProfile?.rating || 5.0}</p>
          </div>
        </div>
      )}

      {activeTab === 'reviews' && (
        <div className="space-y-2 text-xs">
          {reviews.filter((r) => r.status === 'Approved').map((r) => (
            <div key={r.id} className="bg-white border border-zinc-200 rounded-xl p-4">
              <div className="flex justify-between font-semibold">
                <span>{r.customerName} ({r.rating}★)</span>
                <span className="text-zinc-500">{r.date}</span>
              </div>
              <p className="text-zinc-600 mt-1">{r.feedback}</p>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'profile' && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await updateProfile(profileForm);
            setProfileSaved(true);
            setTimeout(() => setProfileSaved(false), 3000);
          }}
          className="bg-white border border-zinc-200 rounded-xl p-5 max-w-lg space-y-3 text-xs"
        >
          <p><span className="font-semibold">Partner ID:</span> {techId || '—'}</p>
          <div>
            <label className="font-semibold block mb-1">Full Name</label>
            <input
              type="text"
              value={profileForm.name}
              onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
            />
          </div>
          <div>
            <label className="font-semibold block mb-1">Mobile</label>
            <input
              type="text"
              value={profileForm.mobile}
              onChange={(e) => setProfileForm({ ...profileForm, mobile: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
            />
          </div>
          <div>
            <label className="font-semibold block mb-1">Email</label>
            <input
              type="email"
              value={profileForm.email}
              onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
            />
          </div>
          <div className="flex items-center gap-3">
            <button type="submit" className="px-4 py-2 rounded-lg bg-zinc-950 text-white font-semibold">
              Save Profile
            </button>
            {profileSaved && <span className="text-teal-700 font-medium">Saved</span>}
          </div>
        </form>
      )}

      {activeTab === 'support' && (
        <div className="bg-white border border-zinc-200 rounded-xl p-5 max-w-lg space-y-2 text-xs">
          <p className="font-semibold text-sm">Partner Helpdesk</p>
          <p>Phone: {cms.officePhones}</p>
          <p>Email: {cms.officeEmail}</p>
        </div>
      )}
    </DashboardShell>
  );
}
