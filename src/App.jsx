import React, { useState, useEffect, useMemo } from 'react';
import QRCode from 'react-qr-code';
import {
  Calendar,
  MapPin,
  Users,
  Ticket,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  Sparkles,
  Download,
  Trash2,
  Edit3,
  Megaphone,
  QrCode,
  ShieldCheck,
  Cloud,
  X,
  UserCheck,
  RotateCcw,
  AlertCircle,
  Mail,
  Phone,
  Building2,
  Send,
  Server,
  Database,
  Lock,
} from 'lucide-react';

// --- INITIAL SEED DATA ---
const INITIAL_EVENTS = [
  {
    id: 'evt-1',
    title: 'AWS Cloud Builders Hackathon 2026',
    category: 'Hackathon',
    date: '2026-12-18',
    time: '09:30 AM - 05:00 PM',
    venue: 'Main Auditorium, Block A',
    capacity: 120,
    speaker: 'AWS Community Builders & Campus Cloud Club',
    description:
      'Build scalable cloud-native web apps in a fast-paced sprint. Mentorship from AWS architects, live deployment workshops, and exciting prizes for top teams.',
    agenda: '09:30 AM Check-in • 10:00 AM Problem Reveal • 03:30 PM Judging & Prizes',
    announcements: [
      {
        id: 'ann-1',
        text: 'Bring your laptops fully charged and ensure your GitHub + Vercel accounts are ready!',
        time: '2 hours ago',
      },
    ],
  },
  {
    id: 'evt-2',
    title: 'Generative AI & Serverless Workshop',
    category: 'Workshop',
    date: '2026-12-20',
    time: '02:00 PM - 04:30 PM',
    venue: 'Innovation Lab 302',
    capacity: 60,
    speaker: 'Dr. Priya Nair, Cloud AI Lead',
    description:
      'Hands-on session covering serverless APIs, prompt engineering, and deploying production AI assistants with zero server management.',
    agenda: '02:00 PM Intro • 02:45 PM Hands-on Lab • 04:00 PM Live Q&A',
    announcements: [
      {
        id: 'ann-2',
        text: 'Starter GitHub repo will be shared 15 minutes before the session begins.',
        time: 'Yesterday',
      },
    ],
  },
  {
    id: 'evt-3',
    title: 'Campus Startup Pitch & Demo Day',
    category: 'Networking',
    date: '2026-12-22',
    time: '11:00 AM - 03:00 PM',
    venue: 'E-Cell Seminar Hall',
    capacity: 80,
    speaker: 'Founders & Alumni Angel Panel',
    description:
      'Watch 12 student startups pitch their MVPs to industry mentors and alumni investors. Great opportunity to find co-founders and internship leads.',
    agenda: '11:00 AM Opening Keynote • 11:30 AM Startup Pitches • 02:00 PM Networking',
    announcements: [],
  },
  {
    id: 'evt-4',
    title: 'Winter Tech & Cultural Night',
    category: 'Cultural',
    date: '2026-12-24',
    time: '06:00 PM - 09:30 PM',
    venue: 'Open Air Amphitheatre',
    capacity: 250,
    speaker: 'Student Council & Music Society',
    description:
      'Celebrate the end of the semester with live bands, interactive LED art installations, food stalls, and open-mic performances.',
    agenda: '06:00 PM Gates Open • 07:00 PM Live Band • 08:30 PM DJ Set',
    announcements: [
      {
        id: 'ann-3',
        text: 'Entry strictly via QR E-Ticket generated on this portal.',
        time: '1 day ago',
      },
    ],
  },
];

const INITIAL_REGISTRATIONS = [
  {
    id: 'reg-1',
    ticketId: 'CP-8421',
    eventId: 'evt-1',
    name: 'Aarav Sharma',
    email: 'aarav.sharma@college.edu',
    department: 'CSE - 3rd Year',
    phone: '9876543210',
    checkedIn: true,
    registeredAt: '10 Dec 2026, 11:20 AM',
  },
  {
    id: 'reg-2',
    ticketId: 'CP-5190',
    eventId: 'evt-1',
    name: 'Diya Patel',
    email: 'diya.patel@college.edu',
    department: 'IT - 2nd Year',
    phone: '9823456781',
    checkedIn: false,
    registeredAt: '11 Dec 2026, 04:15 PM',
  },
  {
    id: 'reg-3',
    ticketId: 'CP-7304',
    eventId: 'evt-2',
    name: 'Rohan Verma',
    email: 'rohan.verma@college.edu',
    department: 'ECE - 4th Year',
    phone: '9712345678',
    checkedIn: false,
    registeredAt: '12 Dec 2026, 09:05 AM',
  },
];

const CATEGORIES = ['All', 'Hackathon', 'Workshop', 'Networking', 'Cultural'];

const CATEGORY_COLORS = {
  Hackathon: 'bg-orange-100 text-orange-700 border-orange-200',
  Workshop: 'bg-indigo-100 text-indigo-700 border-indigo-200',
  Networking: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  Cultural: 'bg-pink-100 text-pink-700 border-pink-200',
};

export default function App() {
  // --- PERSISTENT STATE ---
  const [events, setEvents] = useState(() => {
    try {
      const saved = localStorage.getItem('cp_events_v1');
      return saved ? JSON.parse(saved) : INITIAL_EVENTS;
    } catch {
      return INITIAL_EVENTS;
    }
  });

  const [registrations, setRegistrations] = useState(() => {
    try {
      const saved = localStorage.getItem('cp_regs_v1');
      return saved ? JSON.parse(saved) : INITIAL_REGISTRATIONS;
    } catch {
      return INITIAL_REGISTRATIONS;
    }
  });

  useEffect(() => {
    localStorage.setItem('cp_events_v1', JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    localStorage.setItem('cp_regs_v1', JSON.stringify(registrations));
  }, [registrations]);

  // --- UI STATE ---
  const [role, setRole] = useState('participant'); // 'participant' | 'organiser' | 'aws'
  const [participantTab, setParticipantTab] = useState('explore'); // 'explore' | 'tickets'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [toast, setToast] = useState(null);

  // Modals
  const [activeEvent, setActiveEvent] = useState(null);
  const [showEventForm, setShowEventForm] = useState(false);
  const [editingEventId, setEditingEventId] = useState(null);
  const [activeTicketModal, setActiveTicketModal] = useState(null);

  // Participant Registration Form
  const [regForm, setRegForm] = useState({
    name: '',
    email: '',
    department: '',
    phone: '',
  });
  const [regError, setRegError] = useState('');

  // Organiser Event Form
  const [eventForm, setEventForm] = useState({
    title: '',
    category: 'Hackathon',
    date: '2026-12-28',
    time: '10:00 AM - 02:00 PM',
    venue: '',
    capacity: 100,
    speaker: '',
    description: '',
    agenda: '',
  });

  // Organiser Management State
  const [adminEventFilter, setAdminEventFilter] = useState('all');
  const [adminSearch, setAdminSearch] = useState('');
  const [verifyTicketInput, setVerifyTicketInput] = useState('');
  const [announcementEventId, setAnnouncementEventId] = useState(events[0]?.id || '');
  const [announcementText, setAnnouncementText] = useState('');

  // Keep announcementEventId valid if events change
  useEffect(() => {
    if (events.length > 0 && !events.find((e) => e.id === announcementEventId)) {
      setAnnouncementEventId(events[0].id);
    }
  }, [events, announcementEventId]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // --- HELPERS ---
  const getRegCount = (eventId) =>
    registrations.filter((r) => r.eventId === eventId).length;

  const filteredEvents = useMemo(() => {
    return events.filter((evt) => {
      const matchesCategory =
        selectedCategory === 'All' || evt.category === selectedCategory;
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        evt.title.toLowerCase().includes(q) ||
        evt.venue.toLowerCase().includes(q) ||
        evt.description.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [events, selectedCategory, searchQuery]);

  const filteredRegistrations = useMemo(() => {
    return registrations.filter((reg) => {
      const matchesEvent =
        adminEventFilter === 'all' || reg.eventId === adminEventFilter;
      const q = adminSearch.toLowerCase();
      const matchesSearch =
        reg.name.toLowerCase().includes(q) ||
        reg.email.toLowerCase().includes(q) ||
        reg.ticketId.toLowerCase().includes(q) ||
        reg.department.toLowerCase().includes(q);
      return matchesEvent && matchesSearch;
    });
  }, [registrations, adminEventFilter, adminSearch]);

  const stats = useMemo(() => {
    const totalEvents = events.length;
    const totalRegs = registrations.length;
    const checkedIn = registrations.filter((r) => r.checkedIn).length;
    const totalCapacity = events.reduce((acc, e) => acc + Number(e.capacity || 0), 0);
    const fillRate = totalCapacity > 0 ? Math.round((totalRegs / totalCapacity) * 100) : 0;
    return { totalEvents, totalRegs, checkedIn, fillRate };
  }, [events, registrations]);

  // --- PARTICIPANT ACTIONS ---
  const handleRegister = (e) => {
    e.preventDefault();
    setRegError('');
    if (!activeEvent) return;

    const currentCount = getRegCount(activeEvent.id);
    if (currentCount >= activeEvent.capacity) {
      setRegError('Sorry, this event has reached maximum capacity.');
      return;
    }

    const alreadyRegistered = registrations.some(
      (r) =>
        r.eventId === activeEvent.id &&
        r.email.toLowerCase() === regForm.email.trim().toLowerCase()
    );
    if (alreadyRegistered) {
      setRegError('This email is already registered for this event.');
      return;
    }

    const ticketId = `CP-${Math.floor(1000 + Math.random() * 9000)}`;
    const newReg = {
      id: `reg-${Date.now()}`,
      ticketId,
      eventId: activeEvent.id,
      name: regForm.name.trim(),
      email: regForm.email.trim(),
      department: regForm.department.trim() || 'General',
      phone: regForm.phone.trim() || 'N/A',
      checkedIn: false,
      registeredAt: new Date().toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    setRegistrations((prev) => [newReg, ...prev]);
    setRegForm({ name: '', email: '', department: '', phone: '' });
    setActiveEvent(null);
    setActiveTicketModal(newReg);
    showToast(`Registered! Ticket ${ticketId} generated.`);
  };

  const handleCancelRegistration = (regId) => {
    setRegistrations((prev) => prev.filter((r) => r.id !== regId));
    if (activeTicketModal?.id === regId) setActiveTicketModal(null);
    showToast('Registration cancelled.', 'info');
  };

  // --- ORGANISER ACTIONS ---
  const openCreateEvent = () => {
    setEditingEventId(null);
    setEventForm({
      title: '',
      category: 'Hackathon',
      date: '2026-12-28',
      time: '10:00 AM - 02:00 PM',
      venue: '',
      capacity: 100,
      speaker: '',
      description: '',
      agenda: '',
    });
    setShowEventForm(true);
  };

  const openEditEvent = (evt) => {
    setEditingEventId(evt.id);
    setEventForm({
      title: evt.title,
      category: evt.category,
      date: evt.date,
      time: evt.time,
      venue: evt.venue,
      capacity: evt.capacity,
      speaker: evt.speaker,
      description: evt.description,
      agenda: evt.agenda,
    });
    setShowEventForm(true);
  };

  const handleSaveEvent = (e) => {
    e.preventDefault();
    if (editingEventId) {
      setEvents((prev) =>
        prev.map((evt) =>
          evt.id === editingEventId
            ? { ...evt, ...eventForm, capacity: Number(eventForm.capacity) }
            : evt
        )
      );
      showToast('Event updated successfully!');
    } else {
      const newEvt = {
        id: `evt-${Date.now()}`,
        ...eventForm,
        capacity: Number(eventForm.capacity),
        announcements: [],
      };
      setEvents((prev) => [newEvt, ...prev]);
      showToast('New event published live!');
    }
    setShowEventForm(false);
  };

  const handleDeleteEvent = (eventId) => {
    setEvents((prev) => prev.filter((e) => e.id !== eventId));
    setRegistrations((prev) => prev.filter((r) => r.eventId !== eventId));
    showToast('Event and associated registrations deleted.', 'info');
  };

  const toggleCheckIn = (regId) => {
    setRegistrations((prev) =>
      prev.map((r) => (r.id === regId ? { ...r, checkedIn: !r.checkedIn } : r))
    );
  };

  const handleQuickVerify = (e) => {
    e.preventDefault();
    const code = verifyTicketInput.trim().toUpperCase();
    if (!code) return;
    const match = registrations.find((r) => r.ticketId.toUpperCase() === code);
    if (!match) {
      showToast(`Ticket "${code}" not found.`, 'error');
      return;
    }
    if (match.checkedIn) {
      showToast(`${match.name} (${code}) is already checked in!`, 'info');
    } else {
      setRegistrations((prev) =>
        prev.map((r) => (r.id === match.id ? { ...r, checkedIn: true } : r))
      );
      showToast(`Verified & Checked In: ${match.name} (${code})`);
    }
    setVerifyTicketInput('');
  };

  const handleBroadcastAnnouncement = (e) => {
    e.preventDefault();
    if (!announcementText.trim() || !announcementEventId) return;
    const newAnn = {
      id: `ann-${Date.now()}`,
      text: announcementText.trim(),
      time: 'Just now',
    };
    setEvents((prev) =>
      prev.map((evt) =>
        evt.id === announcementEventId
          ? { ...evt, announcements: [newAnn, ...(evt.announcements || [])] }
          : evt
      )
    );
    setAnnouncementText('');
    showToast('Live update broadcasted to participants!');
  };

  const handleExportCSV = () => {
    const headers = [
      'Ticket ID',
      'Event Title',
      'Participant Name',
      'Email',
      'Department',
      'Phone',
      'Status',
      'Registered At',
    ];
    const rows = filteredRegistrations.map((reg) => {
      const evtTitle =
        events.find((e) => e.id === reg.eventId)?.title || 'Unknown Event';
      return [
        reg.ticketId,
        evtTitle,
        reg.name,
        reg.email,
        reg.department,
        reg.phone,
        reg.checkedIn ? 'Checked-In' : 'Registered',
        reg.registeredAt,
      ]
        .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
        .join(',');
    });
    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `event-attendees-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Attendee list exported as CSV!');
  };

  const handleResetDemo = () => {
    setEvents(INITIAL_EVENTS);
    setRegistrations(INITIAL_REGISTRATIONS);
    showToast('Demo data reset to defaults.', 'info');
  };

  // --- RENDER ---
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* TOAST NOTIFICATION */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg text-sm font-medium text-white transition-all ${
            toast.type === 'error'
              ? 'bg-red-600'
              : toast.type === 'info'
              ? 'bg-slate-800'
              : 'bg-emerald-600'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* TOP NAVBAR */}
      <header className="sticky top-0 z-40 bg-slate-900 text-white border-b border-slate-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center shadow">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-base sm:text-lg leading-tight tracking-tight">
                CloudPulse <span className="text-orange-400">Events</span>
              </h1>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Unified Event Management System
              </p>
            </div>
          </div>

          {/* 1-CLICK ROLE SWITCHER */}
          <nav className="flex items-center bg-slate-800 p-1 rounded-xl border border-slate-700">
            <button
              onClick={() => setRole('participant')}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                role === 'participant'
                  ? 'bg-orange-500 text-white shadow'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Ticket className="w-4 h-4" />
              <span>Participant</span>
            </button>
            <button
              onClick={() => setRole('organiser')}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                role === 'organiser'
                  ? 'bg-orange-500 text-white shadow'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Organiser</span>
            </button>
            <button
              onClick={() => setRole('aws')}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                role === 'aws'
                  ? 'bg-indigo-500 text-white shadow'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Cloud className="w-4 h-4" />
              <span className="hidden md:inline">AWS Architecture</span>
              <span className="md:hidden">AWS</span>
            </button>
          </nav>

          <button
            onClick={handleResetDemo}
            title="Reset Demo Data"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* ==================== PARTICIPANT PORTAL ==================== */}
      {role === 'participant' && (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Hero Banner */}
          <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white p-6 sm:p-8 mb-8 shadow-md relative overflow-hidden">
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-orange-500/20 text-orange-300 border border-orange-500/30 mb-3">
                  <Sparkles className="w-3.5 h-3.5" />
                  Live Campus & Community Hub
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold mb-2">
                  Discover Events. Register in Seconds.
                </h2>
                <p className="text-slate-300 text-sm sm:text-base">
                  Explore upcoming hackathons, workshops, and campus fests—with instant QR E-Tickets and real-time organiser announcements.
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setParticipantTab('explore')}
                  className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
                    participantTab === 'explore'
                      ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/25'
                      : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  Explore Events ({events.length})
                </button>
                <button
                  onClick={() => setParticipantTab('tickets')}
                  className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer flex items-center gap-2 ${
                    participantTab === 'tickets'
                      ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/25'
                      : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  <QrCode className="w-4 h-4" />
                  My Tickets ({registrations.length})
                </button>
              </div>
            </div>
          </div>

          {participantTab === 'explore' ? (
            <>
              {/* Search & Category Filter */}
              <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center mb-6">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search events, venues, or topics..."
                    className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition cursor-pointer ${
                        selectedCategory === cat
                          ? 'bg-slate-900 text-white'
                          : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Event Grid */}
              {filteredEvents.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
                  <Calendar className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                  <h3 className="font-semibold text-slate-800">No events found</h3>
                  <p className="text-sm text-slate-500 mt-1">
                    Try adjusting your search or category filter.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredEvents.map((evt) => {
                    const count = getRegCount(evt.id);
                    const seatsLeft = Math.max(0, evt.capacity - count);
                    const pct = Math.min(100, Math.round((count / evt.capacity) * 100));
                    const isFull = seatsLeft === 0;

                    return (
                      <div
                        key={evt.id}
                        className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col overflow-hidden"
                      >
                        <div className="p-5 flex-1 flex flex-col">
                          <div className="flex items-center justify-between gap-2 mb-3">
                            <span
                              className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
                                CATEGORY_COLORS[evt.category] ||
                                'bg-slate-100 text-slate-700 border-slate-200'
                              }`}
                            >
                              {evt.category}
                            </span>
                            {evt.announcements?.length > 0 && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                                <Megaphone className="w-3 h-3" />
                                {evt.announcements.length} Update
                                {evt.announcements.length > 1 ? 's' : ''}
                              </span>
                            )}
                          </div>

                          <h3 className="text-lg font-bold text-slate-900 mb-2 leading-snug">
                            {evt.title}
                          </h3>
                          <p className="text-sm text-slate-600 line-clamp-2 mb-4">
                            {evt.description}
                          </p>

                          <div className="space-y-2 text-xs text-slate-600 mt-auto">
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4 text-orange-500 shrink-0" />
                              <span>
                                {evt.date} • {evt.time}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <MapPin className="w-4 h-4 text-orange-500 shrink-0" />
                              <span className="truncate">{evt.venue}</span>
                            </div>
                          </div>

                          {/* Capacity Progress Bar */}
                          <div className="mt-4 pt-4 border-t border-slate-100">
                            <div className="flex justify-between text-xs mb-1.5">
                              <span className="text-slate-500 font-medium">
                                {count} / {evt.capacity} Registered
                              </span>
                              <span
                                className={`font-semibold ${
                                  isFull
                                    ? 'text-red-600'
                                    : seatsLeft <= 10
                                    ? 'text-amber-600'
                                    : 'text-emerald-600'
                                }`}
                              >
                                {isFull ? 'Sold Out' : `${seatsLeft} seats left`}
                              </span>
                            </div>
                            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all ${
                                  isFull
                                    ? 'bg-red-500'
                                    : pct > 80
                                    ? 'bg-amber-500'
                                    : 'bg-orange-500'
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        </div>

                        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100">
                          <button
                            onClick={() => {
                              setRegError('');
                              setActiveEvent(evt);
                            }}
                            className={`w-full py-2.5 px-4 rounded-xl text-sm font-semibold transition cursor-pointer ${
                              isFull
                                ? 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                                : 'bg-slate-900 text-white hover:bg-orange-500'
                            }`}
                          >
                            {isFull ? 'View Details (Full)' : 'View Details & Register'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          ) : (
            /* MY TICKETS & UPDATES TAB */
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900">
                  Registered E-Tickets & Live Event Updates
                </h3>
                <button
                  onClick={() => setParticipantTab('explore')}
                  className="text-sm font-medium text-orange-600 hover:underline cursor-pointer"
                >
                  + Register for another event
                </button>
              </div>

              {registrations.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
                  <Ticket className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                  <h4 className="font-semibold text-slate-800">No registrations yet</h4>
                  <p className="text-sm text-slate-500 mt-1 mb-4">
                    Explore available events and grab your instant QR E-Ticket.
                  </p>
                  <button
                    onClick={() => setParticipantTab('explore')}
                    className="px-4 py-2 bg-orange-500 text-white rounded-xl text-sm font-semibold hover:bg-orange-600 cursor-pointer"
                  >
                    Browse Events
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {registrations.map((reg) => {
                    const evt = events.find((e) => e.id === reg.eventId);
                    if (!evt) return null;
                    return (
                      <div
                        key={reg.id}
                        className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col sm:flex-row gap-5"
                      >
                        <div className="flex flex-col items-center justify-center bg-slate-50 border border-slate-200 rounded-xl p-4 shrink-0">
                          <QRCode
                            value={JSON.stringify({
                              ticketId: reg.ticketId,
                              event: evt.title,
                              attendee: reg.name,
                            })}
                            size={108}
                          />
                          <span className="mt-2.5 text-xs font-mono font-bold text-slate-800 bg-white px-2.5 py-0.5 rounded border border-slate-200">
                            {reg.ticketId}
                          </span>
                        </div>

                        <div className="flex-1 flex flex-col">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="font-bold text-slate-900 leading-snug">
                              {evt.title}
                            </h4>
                            <span
                              className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full shrink-0 ${
                                reg.checkedIn
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-blue-100 text-blue-700'
                              }`}
                            >
                              {reg.checkedIn ? 'Checked-In' : 'Confirmed'}
                            </span>
                          </div>

                          <div className="mt-2 space-y-1 text-xs text-slate-600">
                            <p>
                              <strong className="text-slate-800">Attendee:</strong>{' '}
                              {reg.name} ({reg.department})
                            </p>
                            <p className="flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 text-orange-500" />
                              {evt.date} • {evt.time}
                            </p>
                            <p className="flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-orange-500" />
                              {evt.venue}
                            </p>
                          </div>

                          {/* Latest Organiser Update */}
                          {evt.announcements?.length > 0 && (
                            <div className="mt-3 p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                              <div className="flex items-center gap-1.5 font-semibold mb-0.5">
                                <Megaphone className="w-3.5 h-3.5 text-amber-600" />
                                Latest Update ({evt.announcements[0].time}):
                              </div>
                              <p>{evt.announcements[0].text}</p>
                            </div>
                          )}

                          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                            <button
                              onClick={() => setActiveTicketModal(reg)}
                              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                            >
                              Enlarge QR Pass
                            </button>
                            <button
                              onClick={() => handleCancelRegistration(reg.id)}
                              className="text-xs font-medium text-red-600 hover:text-red-800 cursor-pointer"
                            >
                              Cancel Registration
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </main>
      )}

      {/* ==================== ORGANISER / ADMIN PORTAL ==================== */}
      {role === 'organiser' && (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
          {/* Header & Primary Action */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                Organiser Command Center
              </h2>
              <p className="text-sm text-slate-500">
                Publish events, manage participant check-ins, broadcast updates, and export reports.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handleExportCSV}
                className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-100 flex items-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Export CSV
              </button>
              <button
                onClick={openCreateEvent}
                className="px-4 py-2.5 rounded-xl bg-orange-500 text-white text-sm font-semibold hover:bg-orange-600 shadow-sm flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Create Event
              </button>
            </div>
          </div>

          {/* KPI Stats Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
                <span>Published Events</span>
                <Calendar className="w-4 h-4 text-orange-500" />
              </div>
              <p className="text-3xl font-bold text-slate-900 mt-2">
                {stats.totalEvents}
              </p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
                <span>Total Registrations</span>
                <Users className="w-4 h-4 text-indigo-500" />
              </div>
              <p className="text-3xl font-bold text-slate-900 mt-2">
                {stats.totalRegs}
              </p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
                <span>Checked-In</span>
                <UserCheck className="w-4 h-4 text-emerald-500" />
              </div>
              <p className="text-3xl font-bold text-slate-900 mt-2">
                {stats.checkedIn}
              </p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
                <span>Avg. Capacity Fill</span>
                <Sparkles className="w-4 h-4 text-amber-500" />
              </div>
              <p className="text-3xl font-bold text-slate-900 mt-2">
                {stats.fillRate}%
              </p>
            </div>
          </div>

          {/* Quick Tools Row: Ticket Check-In Scanner + Live Broadcast */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Quick Ticket Check-In */}
            <form
              onSubmit={handleQuickVerify}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm"
            >
              <div className="flex items-center gap-2 mb-3">
                <QrCode className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-slate-900">
                  Gate Check-In Verifier
                </h3>
              </div>
              <p className="text-xs text-slate-500 mb-3">
                Enter a participant&apos;s Ticket ID (e.g., <code className="bg-slate-100 px-1 rounded">CP-5190</code>) to verify & mark them Checked-In immediately.
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={verifyTicketInput}
                  onChange={(e) => setVerifyTicketInput(e.target.value)}
                  placeholder="Enter Ticket ID (e.g. CP-5190)"
                  className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 text-sm uppercase focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 cursor-pointer"
                >
                  Check In
                </button>
              </div>
            </form>

            {/* Broadcast Live Announcement */}
            <form
              onSubmit={handleBroadcastAnnouncement}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm"
            >
              <div className="flex items-center gap-2 mb-3">
                <Megaphone className="w-5 h-5 text-orange-500" />
                <h3 className="font-bold text-slate-900">
                  Broadcast Live Event Update
                </h3>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <select
                  value={announcementEventId}
                  onChange={(e) => setAnnouncementEventId(e.target.value)}
                  className="sm:w-48 px-3 py-2 rounded-xl border border-slate-200 text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  {events.map((evt) => (
                    <option key={evt.id} value={evt.id}>
                      {evt.title}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={announcementText}
                  onChange={(e) => setAnnouncementText(e.target.value)}
                  placeholder="e.g., Venue shifted to Seminar Hall B..."
                  className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-900 text-white rounded-xl text-sm font-semibold hover:bg-orange-500 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  Send
                </button>
              </div>
            </form>
          </div>

          {/* Manage Events Section */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900">Manage Events</h3>
              <span className="text-xs text-slate-500">
                Changes reflect immediately in Participant Portal
              </span>
            </div>
            <div className="divide-y divide-slate-100">
              {events.map((evt) => {
                const count = getRegCount(evt.id);
                return (
                  <div
                    key={evt.id}
                    className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold text-slate-900">{evt.title}</h4>
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                          {evt.category}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        {evt.date} • {evt.time} • {evt.venue}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-sm font-bold text-slate-900">
                          {count} / {evt.capacity}
                        </p>
                        <p className="text-[11px] text-slate-500">Registered</p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => openEditEvent(evt)}
                          className="p-2 rounded-lg text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 cursor-pointer"
                          title="Edit Event"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteEvent(evt.id)}
                          className="p-2 rounded-lg text-slate-600 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                          title="Delete Event"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Participant Registrations Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <h3 className="font-bold text-slate-900">
                Participant Registrations ({filteredRegistrations.length})
              </h3>
              <div className="flex flex-col sm:flex-row gap-2">
                <select
                  value={adminEventFilter}
                  onChange={(e) => setAdminEventFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm bg-slate-50"
                >
                  <option value="all">All Events</option>
                  {events.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.title}
                    </option>
                  ))}
                </select>
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={adminSearch}
                    onChange={(e) => setAdminSearch(e.target.value)}
                    placeholder="Search name, email, ticket..."
                    className="pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm w-full sm:w-56"
                  />
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                  <tr>
                    <th className="px-6 py-3 font-semibold">Ticket ID</th>
                    <th className="px-6 py-3 font-semibold">Participant</th>
                    <th className="px-6 py-3 font-semibold">Event</th>
                    <th className="px-6 py-3 font-semibold">Department / Phone</th>
                    <th className="px-6 py-3 font-semibold">Status</th>
                    <th className="px-6 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredRegistrations.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                        No matching participant records found.
                      </td>
                    </tr>
                  ) : (
                    filteredRegistrations.map((reg) => {
                      const evtTitle =
                        events.find((e) => e.id === reg.eventId)?.title || 'Deleted Event';
                      return (
                        <tr key={reg.id} className="hover:bg-slate-50/70">
                          <td className="px-6 py-3.5 font-mono font-semibold text-xs text-slate-800">
                            {reg.ticketId}
                          </td>
                          <td className="px-6 py-3.5">
                            <p className="font-semibold text-slate-900">{reg.name}</p>
                            <p className="text-xs text-slate-500">{reg.email}</p>
                          </td>
                          <td className="px-6 py-3.5 text-xs font-medium text-slate-700 max-w-xs truncate">
                            {evtTitle}
                          </td>
                          <td className="px-6 py-3.5 text-xs text-slate-600">
                            <p>{reg.department}</p>
                            <p className="text-slate-400">{reg.phone}</p>
                          </td>
                          <td className="px-6 py-3.5">
                            <button
                              onClick={() => toggleCheckIn(reg.id)}
                              className={`px-3 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                                reg.checkedIn
                                  ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                                  : 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                              }`}
                            >
                              {reg.checkedIn ? '✓ Checked-In' : 'Mark Check-In'}
                            </button>
                          </td>
                          <td className="px-6 py-3.5 text-right">
                            <button
                              onClick={() => handleCancelRegistration(reg.id)}
                              className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 cursor-pointer"
                              title="Remove Registration"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      )}

      {/* ==================== AWS CLOUD ARCHITECTURE TAB (USP) ==================== */}
      {role === 'aws' && (
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700 mb-3">
              <Cloud className="w-4 h-4" />
              Production-Ready Serverless Scaling Blueprint
            </span>
            <h2 className="text-3xl font-bold text-slate-900">
              How CloudPulse Scales on AWS
            </h2>
            <p className="text-slate-600 mt-2 text-sm sm:text-base">
              Built as a zero-latency frontend MVP today, designed to plug directly into a pay-per-use AWS serverless architecture for 10,000+ concurrent campus registrations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                icon: Cloud,
                service: 'AWS Amplify / CloudFront + S3',
                role: 'Frontend Hosting & Global CDN',
                desc: 'Serves the React + Tailwind portal with sub-50ms latency during high-traffic fest launch spikes.',
              },
              {
                icon: Lock,
                service: 'Amazon Cognito',
                role: 'Role-Based Auth (RBAC)',
                desc: 'Handles student college-email login and separates Organiser Admin permissions securely via JWT tokens.',
              },
              {
                icon: Server,
                service: 'API Gateway + AWS Lambda',
                role: 'Serverless Event & Ticket APIs',
                desc: 'Auto-scales event creation, duplicate checks, and QR ticket validation without paying for idle servers.',
              },
              {
                icon: Database,
                service: 'Amazon DynamoDB',
                role: 'Single-Digit ms Database',
                desc: 'Stores Events and Registrations with atomic conditional writes to prevent overbooking seats.',
              },
              {
                icon: Mail,
                service: 'Amazon SES & SNS',
                role: 'Automated Tickets & Alerts',
                desc: 'Emails instant QR passes upon registration and blasts real-time venue/schedule updates to attendees.',
              },
              {
                icon: Download,
                service: 'Amazon S3 + EventBridge',
                role: 'Reports & Automated Reminders',
                desc: 'Exports attendance CSVs and schedules automated 1-hour-before-event reminder notifications.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.service}
                  className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:border-orange-300 transition"
                >
                  <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                    {item.role}
                  </p>
                  <h3 className="text-lg font-bold text-slate-900 mt-1">
                    {item.service}
                  </h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </main>
      )}

      {/* ==================== MODALS ==================== */}

      {/* 1. EVENT DETAILS & REGISTRATION MODAL */}
      {activeEvent && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden my-8">
            <div className="bg-slate-900 text-white p-6 flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-orange-500 text-white">
                  {activeEvent.category}
                </span>
                <h3 className="text-xl font-bold mt-2">{activeEvent.title}</h3>
                <p className="text-xs text-slate-300 mt-1">
                  Hosted by {activeEvent.speaker || 'Campus Organising Team'}
                </p>
              </div>
              <button
                onClick={() => setActiveEvent(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              {/* Info Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div className="flex items-center gap-2 text-slate-700">
                  <Calendar className="w-4 h-4 text-orange-500" />
                  <span>{activeEvent.date}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <Clock className="w-4 h-4 text-orange-500" />
                  <span>{activeEvent.time}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700 sm:col-span-2">
                  <MapPin className="w-4 h-4 text-orange-500" />
                  <span>{activeEvent.venue}</span>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase text-slate-400 mb-1">
                  About This Event
                </h4>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {activeEvent.description}
                </p>
              </div>

              {activeEvent.agenda && (
                <div>
                  <h4 className="text-xs font-bold uppercase text-slate-400 mb-1">
                    Schedule / Agenda
                  </h4>
                  <p className="text-sm text-slate-700 bg-indigo-50/60 border border-indigo-100 p-3 rounded-xl">
                    {activeEvent.agenda}
                  </p>
                </div>
              )}

              {activeEvent.announcements?.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase text-slate-400 mb-1.5">
                    Organiser Announcements
                  </h4>
                  <div className="space-y-2">
                    {activeEvent.announcements.map((a) => (
                      <div
                        key={a.id}
                        className="text-xs bg-amber-50 border border-amber-200 text-amber-900 p-3 rounded-xl flex justify-between gap-2"
                      >
                        <span>{a.text}</span>
                        <span className="text-amber-600 shrink-0">{a.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Registration Form */}
              <div className="pt-4 border-t border-slate-200">
                <h4 className="font-bold text-slate-900 mb-3">
                  Register for Instant QR E-Ticket
                </h4>

                {getRegCount(activeEvent.id) >= activeEvent.capacity ? (
                  <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
                    This event is currently Sold Out. Check back later or explore other events.
                  </div>
                ) : (
                  <form onSubmit={handleRegister} className="space-y-3">
                    {regError && (
                      <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        {regError}
                      </div>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        required
                        type="text"
                        placeholder="Full Name *"
                        value={regForm.name}
                        onChange={(e) =>
                          setRegForm({ ...regForm, name: e.target.value })
                        }
                        className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                      <input
                        required
                        type="email"
                        placeholder="College / Work Email *"
                        value={regForm.email}
                        onChange={(e) =>
                          setRegForm({ ...regForm, email: e.target.value })
                        }
                        className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                      <input
                        type="text"
                        placeholder="Department / Year (e.g. CSE 3rd Yr)"
                        value={regForm.department}
                        onChange={(e) =>
                          setRegForm({ ...regForm, department: e.target.value })
                        }
                        className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                      <input
                        type="tel"
                        placeholder="Phone Number"
                        value={regForm.phone}
                        onChange={(e) =>
                          setRegForm({ ...regForm, phone: e.target.value })
                        }
                        className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-3 rounded-xl bg-orange-500 text-white font-semibold text-sm hover:bg-orange-600 shadow-sm cursor-pointer"
                    >
                      Confirm Registration & Get QR Ticket
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. QR E-TICKET PASS MODAL */}
      {activeTicketModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full shadow-2xl overflow-hidden text-center">
            <div className="bg-gradient-to-r from-orange-500 to-amber-500 p-5 text-white relative">
              <button
                onClick={() => setActiveTicketModal(null)}
                className="absolute right-4 top-4 p-1 rounded-lg text-white/80 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <CheckCircle2 className="w-9 h-9 mx-auto mb-1.5" />
              <h3 className="font-bold text-lg">Official Event E-Ticket</h3>
              <p className="text-xs text-orange-100">Show this QR pass at entry</p>
            </div>
            <div className="p-6 flex flex-col items-center">
              <div className="p-4 bg-white border-2 border-dashed border-slate-200 rounded-2xl">
                <QRCode
                  value={JSON.stringify({
                    ticketId: activeTicketModal.ticketId,
                    name: activeTicketModal.name,
                    eventId: activeTicketModal.eventId,
                  })}
                  size={164}
                />
              </div>
              <p className="mt-3 font-mono font-bold text-lg text-slate-900 tracking-wider">
                {activeTicketModal.ticketId}
              </p>
              <p className="font-semibold text-slate-800 mt-1">
                {events.find((e) => e.id === activeTicketModal.eventId)?.title}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                {activeTicketModal.name} • {activeTicketModal.department}
              </p>

              <button
                onClick={() => {
                  setActiveTicketModal(null);
                  setParticipantTab('tickets');
                }}
                className="mt-5 w-full py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 cursor-pointer"
              >
                View in My Tickets
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. CREATE / EDIT EVENT MODAL (ORGANISER) */}
      {showEventForm && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full shadow-2xl overflow-hidden my-8">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <h3 className="font-bold text-lg">
                {editingEventId ? 'Edit Event' : 'Create & Publish New Event'}
              </h3>
              <button
                onClick={() => setShowEventForm(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEvent} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Event Title *
                </label>
                <input
                  required
                  type="text"
                  value={eventForm.title}
                  onChange={(e) =>
                    setEventForm({ ...eventForm, title: e.target.value })
                  }
                  placeholder="e.g., AWS Cloud DevOps Bootcamp"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Category
                  </label>
                  <select
                    value={eventForm.category}
                    onChange={(e) =>
                      setEventForm({ ...eventForm, category: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Max Seats *
                  </label>
                  <input
                    required
                    type="number"
                    min="1"
                    value={eventForm.capacity}
                    onChange={(e) =>
                      setEventForm({ ...eventForm, capacity: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Date *
                  </label>
                  <input
                    required
                    type="date"
                    value={eventForm.date}
                    onChange={(e) =>
                      setEventForm({ ...eventForm, date: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Time *
                  </label>
                  <input
                    required
                    type="text"
                    value={eventForm.time}
                    onChange={(e) =>
                      setEventForm({ ...eventForm, time: e.target.value })
                    }
                    placeholder="10:00 AM - 02:00 PM"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Venue *
                  </label>
                  <input
                    required
                    type="text"
                    value={eventForm.venue}
                    onChange={(e) =>
                      setEventForm({ ...eventForm, venue: e.target.value })
                    }
                    placeholder="Auditorium / Lab 201"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Host / Speaker
                  </label>
                  <input
                    type="text"
                    value={eventForm.speaker}
                    onChange={(e) =>
                      setEventForm({ ...eventForm, speaker: e.target.value })
                    }
                    placeholder="Club or Speaker Name"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Description *
                </label>
                <textarea
                  required
                  rows={3}
                  value={eventForm.description}
                  onChange={(e) =>
                    setEventForm({ ...eventForm, description: e.target.value })
                  }
                  placeholder="Describe what participants will learn or experience..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Agenda (Optional)
                </label>
                <input
                  type="text"
                  value={eventForm.agenda}
                  onChange={(e) =>
                    setEventForm({ ...eventForm, agenda: e.target.value })
                  }
                  placeholder="10:00 AM Welcome • 11:00 AM Session • 01:00 PM Q&A"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEventForm(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-orange-500 text-white text-sm font-semibold hover:bg-orange-600 cursor-pointer"
                >
                  {editingEventId ? 'Save Changes' : 'Publish Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="bg-white border-t border-slate-200 py-4 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            CloudPulse Events — Full Event Management System (AWS Hackathon MVP)
          </span>
          <span>Built with React, Tailwind CSS &amp; Serverless AWS Blueprint</span>
        </div>
      </footer>
    </div>
  );
}