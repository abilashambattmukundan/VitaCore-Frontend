import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, CalendarDays, Check, Clock3, MapPin, Search, Star, Video, X } from "lucide-react";
import { appointmentSlots, doctorCatalog, patientChoices, type CareSpecialty, type DoctorProfile, type VisitMode } from "../../demo/doctor-catalog";

type BookingDraft = { doctor: DoctorProfile; patientId: string; date: string; time: string; mode: VisitMode };
type BookingRecord = BookingDraft & { reference: string; status: "Request created" };

const specialties = ["All specialties", "General medicine", "Dental", "Dermatology", "Cardiology", "Paediatrics", "Veterinary"] as const;
const today = new Date();
const dateValue = (offset: number) => {
  const date = new Date(today);
  date.setDate(date.getDate() + offset);
  return date.toISOString().slice(0, 10);
};
const dateLabel = (value: string) => new Date(value + "T12:00:00").toLocaleDateString("en", { weekday: "short", day: "numeric", month: "short" });

export function DoctorDiscoveryWorkspace() {
  const [query, setQuery] = useState("");
  const [specialty, setSpecialty] = useState<(typeof specialties)[number]>("All specialties");
  const [mode, setMode] = useState<"Any visit" | VisitMode>("Any visit");
  const [selectedDoctor, setSelectedDoctor] = useState<DoctorProfile | null>(null);
  const [patientId, setPatientId] = useState(patientChoices[0].id);
  const [date, setDate] = useState(dateValue(1));
  const [time, setTime] = useState("");
  const [visitMode, setVisitMode] = useState<VisitMode>("In person");
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [confirmation, setConfirmation] = useState<BookingRecord | null>(null);

  const filteredDoctors = useMemo(() => doctorCatalog.filter(doctor => {
    const text = [doctor.name, doctor.specialty, doctor.qualifications, doctor.location].join(" ").toLowerCase();
    return (specialty === "All specialties" || doctor.specialty === specialty)
      && (mode === "Any visit" || doctor.modes.includes(mode))
      && text.includes(query.toLowerCase().trim());
  }), [query, specialty, mode]);

  const startBooking = (doctor: DoctorProfile) => {
    setSelectedDoctor(doctor);
    setPatientId(patientChoices[0].id);
    setDate(dateValue(1));
    setTime("");
    setVisitMode(doctor.modes[0]);
    setConfirmation(null);
  };

  const createRequest = () => {
    if (!selectedDoctor || !time || !patientId || !date) return;
    const record: BookingRecord = {
      doctor: selectedDoctor,
      patientId,
      date,
      time,
      mode: visitMode,
      reference: "VC-" + Math.random().toString(36).slice(2, 8).toUpperCase(),
      status: "Request created"
    };
    setBookings(current => [record, ...current]);
    setConfirmation(record);
    setSelectedDoctor(null);
  };

  const patientName = (id: string) => patientChoices.find(patient => patient.id === id)?.name ?? "Patient";

  return <div className="doctor-workspace">
    <section className="doctor-hero">
      <div className="doctor-hero-copy">
        <span className="doctor-eyebrow">CARE, AT YOUR PACE</span>
        <h1>Find the right care.<br/><em>Make time for health.</em></h1>
        <p>Explore clinicians across the care network and request a consultation for yourself or a family member.</p>
      </div>
      <div className="doctor-hero-stat"><CalendarDays size={20}/><strong>One connected journey</strong><span>Clinics · Hospitals · Virtual care</span></div>
    </section>

    <div className="doctor-heading-row"><div><span className="doctor-kicker">CARE DIRECTORY</span><h2>Discover specialists</h2><p>Browse care teams available across your configured network.</p></div><span className="doctor-count">{filteredDoctors.length} clinicians</span></div>

    <section className="doctor-filters">
      <label className="doctor-search"><Search size={17}/><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search doctor, specialty or clinic" aria-label="Search clinicians"/></label>
      <label className="doctor-select-wrap"><span>Specialty</span><select value={specialty} onChange={event => setSpecialty(event.target.value as typeof specialty)}>{specialties.map(item => <option key={item}>{item}</option>)}</select></label>
      <label className="doctor-select-wrap"><span>Visit type</span><select value={mode} onChange={event => setMode(event.target.value as typeof mode)}><option>Any visit</option><option>In person</option><option>Video consultation</option></select></label>
    </section>

    {filteredDoctors.length ? <section className="doctor-grid">{filteredDoctors.map(doctor => <article className="doctor-card" key={doctor.id}>
      <div className="doctor-card-top"><div className={"doctor-avatar avatar-" + doctor.color}>{doctor.initials}</div><span className="doctor-verified"><Check size={12}/> Network clinician</span></div>
      <h3>{doctor.name}</h3><p className="doctor-specialty">{doctor.specialty}</p><p className="doctor-qualification">{doctor.qualifications}</p>
      <div className="doctor-rating"><Star size={14} fill="currentColor"/><strong>{doctor.rating.toFixed(1)}</strong><span>({doctor.reviewCount} reviews)</span><i/> <span>{doctor.experienceYears} yrs exp.</span></div>
      <div className="doctor-meta"><span><MapPin size={14}/>{doctor.location}</span><span><Video size={14}/>{doctor.modes.join(" · ")}</span><span><Clock3 size={14}/><b>Next: {doctor.nextAvailable}</b></span></div>
      <div className="doctor-card-bottom"><div><small>Consultation from</small><strong>₹{doctor.consultationFee.toLocaleString("en-IN")}</strong></div><button onClick={() => startBooking(doctor)}>Book visit <ArrowRight size={15}/></button></div>
    </article>)}</section> : <div className="doctor-empty"><Search size={24}/><strong>No clinicians match those filters</strong><span>Try another name, specialty or visit type.</span><button onClick={() => {setQuery("");setSpecialty("All specialties");setMode("Any visit");}}>Clear filters</button></div>}

    {bookings.length > 0 && <section className="booking-list-panel"><div className="doctor-heading-row"><div><span className="doctor-kicker">THIS SESSION</span><h2>Recent requests</h2></div><span className="doctor-count">{bookings.length} requests</span></div>{bookings.map(booking => <div className="booking-list-row" key={booking.reference}><div className="booking-date-chip"><strong>{new Date(booking.date + "T12:00:00").getDate()}</strong><span>{new Date(booking.date + "T12:00:00").toLocaleDateString("en",{month:"short"})}</span></div><div className="booking-list-copy"><strong>{booking.doctor.name}</strong><span>{patientName(booking.patientId)} · {booking.doctor.specialty} · {booking.time}</span></div><span className="booking-status">{booking.status}</span><span className="booking-reference">{booking.reference}</span></div>)}</section>}

    {confirmation && <div className="booking-confirmation"><span><Check size={18}/></span><div><strong>Request created for {patientName(confirmation.patientId)}</strong><p>{confirmation.doctor.name} · {dateLabel(confirmation.date)} at {confirmation.time}. Reference {confirmation.reference}.</p><small>This is a local preview only. The clinic has not received or confirmed this request.</small></div><button aria-label="Dismiss confirmation" onClick={() => setConfirmation(null)}><X size={17}/></button></div>}

    {selectedDoctor && <div className="booking-overlay" role="presentation" onMouseDown={event => {if (event.target === event.currentTarget) setSelectedDoctor(null);}}><section className="booking-modal" role="dialog" aria-modal="true" aria-labelledby="booking-title">
      <div className="booking-modal-head"><div><span className="doctor-kicker">APPOINTMENT REQUEST</span><h2 id="booking-title">Schedule a visit</h2></div><button className="booking-close" onClick={() => setSelectedDoctor(null)} aria-label="Close booking"><X size={18}/></button></div>
      <div className="booking-doctor-summary"><div className={"doctor-avatar avatar-" + selectedDoctor.color}>{selectedDoctor.initials}</div><div><strong>{selectedDoctor.name}</strong><span>{selectedDoctor.specialty} · ₹{selectedDoctor.consultationFee.toLocaleString("en-IN")}</span></div></div>
      <label className="booking-field"><span>Who is this appointment for?</span><select value={patientId} onChange={event => setPatientId(event.target.value)}>{patientChoices.map(patient => <option value={patient.id} key={patient.id}>{patient.name} · {patient.relation}</option>)}</select></label>
      <label className="booking-field"><span>Choose a date</span><input type="date" min={dateValue(0)} value={date} onChange={event => setDate(event.target.value)}/></label>
      <div className="booking-field"><span>Available sample times</span><div className="booking-slots">{appointmentSlots.map(slot => <button type="button" key={slot} className={time === slot ? "slot-selected" : ""} onClick={() => setTime(slot)}>{slot}</button>)}</div></div>
      <div className="booking-field"><span>Consultation type</span><div className="booking-mode-options">{selectedDoctor.modes.map(item => <button type="button" key={item} className={visitMode === item ? "mode-selected" : ""} onClick={() => setVisitMode(item)}>{item === "In person" ? <MapPin size={15}/> : <Video size={15}/>} {item}</button>)}</div></div>
      <div className="booking-modal-footer"><button className="booking-cancel" onClick={() => setSelectedDoctor(null)}>Cancel</button><button className="booking-submit" disabled={!time || !date} onClick={createRequest}>Create request <ArrowRight size={15}/></button></div>
      <p className="booking-disclaimer">Sample availability only. Final slot confirmation, insurance eligibility and payment require connected hospital services.</p>
    </section></div>}
  </div>;
}
