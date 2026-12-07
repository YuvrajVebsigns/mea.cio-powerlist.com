// 'use client';

// import { useEffect, useState } from 'react';
// import type { Country } from 'react-phone-number-input';
// import CountryCodeSelect, { getDialCodeFromCountry } from '@/components/CountryCodeSelect';
// import { submitAttendeeRegistration } from '@/services/attendees.service';
// import { fetchWebsiteEvents, WebsiteEvent } from '@/services/events.service';

// type EventItem = WebsiteEvent;

// export default function RegisterPage() {
//   const [events, setEvents] = useState<EventItem[]>([]);
//   const [name, setName] = useState('');
//   const [email, setEmail] = useState('');
//   const [countryCode, setCountryCode] = useState<Country>('IN');
//   const [contactNumber, setContactNumber] = useState('');
//   const [companyName, setCompanyName] = useState('');
//   const [jobTitle, setJobTitle] = useState('');
//   const [region, setRegion] = useState('');
//   const [country, setCountry] = useState('');
//   const [selectedEvent, setSelectedEvent] = useState<string | ''>('');
//   const [popupMessage, setPopupMessage] = useState<string | null>(null);
//   const [loading, setLoading] = useState(false);

//   const [errors, setErrors] = useState<{
//     name?: string;
//     email?: string;
//     countryCode?: string;
//     contactNumber?: string;
//     companyName?: string;
//     jobTitle?: string;
//     region?: string;
//     country?: string;
//     selectedEvent?: string;
//   }>({});

//   useEffect(() => {
//     fetchWebsiteEvents()
//       .then((data: WebsiteEvent[]) => setEvents(data))
//       .catch(() => setEvents([]));
//   }, []);

//   useEffect(() => {
//     if (!popupMessage) return;

//     const timer = window.setTimeout(() => {
//       setPopupMessage(null);
//     }, 3200);

//     return () => window.clearTimeout(timer);
//   }, [popupMessage]);

//   async function handleSubmit(e: React.FormEvent) {
//     e.preventDefault();

//     const nextErrors: typeof errors = {};
//     const dialCode = getDialCodeFromCountry(countryCode);

//     if (!name.trim()) nextErrors.name = 'Name is required.';
//     else if (!/^[A-Za-z\s]+$/.test(name)) nextErrors.name = 'Only alphabets are allowed.';

//     if (!email.trim()) nextErrors.email = 'Email is required.';
//     else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nextErrors.email = 'Enter a valid email.';

//     if (!countryCode || !dialCode) nextErrors.countryCode = 'Please select a country code.';

//     if (!contactNumber.trim()) nextErrors.contactNumber = 'Contact number is required.';
//     else if (!/^\d{10}$/.test(contactNumber.trim())) {
//       nextErrors.contactNumber = 'Contact number must be exactly 10 digits.';
//     }

//     if (!companyName.trim()) nextErrors.companyName = 'Company name is required.';
//     if (!jobTitle.trim()) nextErrors.jobTitle = 'Job title is required.';
//     if (!region.trim()) nextErrors.region = 'Region is required.';
//     if (!country.trim()) nextErrors.country = 'Country is required.';
//     if (!selectedEvent) nextErrors.selectedEvent = 'Please select an event.';

//     setErrors(nextErrors);

//     if (Object.keys(nextErrors).length) {
//       setPopupMessage('Please fix the errors above.');
//       return;
//     }

//     setLoading(true);
//     setPopupMessage(null);

//     try {
//       const response = await submitAttendeeRegistration({
//         eventId: selectedEvent,
//         name: name.trim(),
//         email: email.trim(),
//         phoneNumber: contactNumber.trim(),
//         countryCode: dialCode,
//         organization: companyName.trim(),
//       });

//       const apiMessage =
//         response && typeof response === 'object' && 'message' in response
//           ? String((response as { message?: string }).message)
//           : '';

//       setPopupMessage(apiMessage || 'Registration successful — thank you!');

//       setName('');
//       setEmail('');
//       setCountryCode('IN');
//       setContactNumber('');
//       setCompanyName('');
//       setJobTitle('');
//       setRegion('');
//       setCountry('');
//       setSelectedEvent('');
//       setErrors({});
//     } catch (err) {
//       setPopupMessage(err instanceof Error ? err.message : 'Network error. Please try again.');
//     } finally {
//       setLoading(false);
//     }
//   }

//   return (
//     <section className="registration-section">
//       <div className="registration-container">
//         <div className="registration-wrapper">
//           {popupMessage ? (
//             <div className="registration-popup" role="status" aria-live="polite">
//               <span className="registration-popup-dot" aria-hidden="true" />
//               <p>{popupMessage}</p>
//               <button
//                 type="button"
//                 onClick={() => setPopupMessage(null)}
//                 aria-label="Close message"
//               >
//                 ×
//               </button>
//             </div>
//           ) : null}

//           <h2 className="registration-title">Event Registration</h2>

//           <form onSubmit={handleSubmit} className="registration-form">
//             <label className="registration-label">
//               Name*
//               <input
//                 type="text"
//                 placeholder="Full name"
//                 value={name}
//                 onInput={(e) => {
//                   e.currentTarget.value = e.currentTarget.value.replace(/[^A-Za-z\s]/g, '');
//                 }}
//                 onChange={(e) => {
//                   setName(e.target.value);
//                   if (errors.name) setErrors({ ...errors, name: undefined });
//                 }}
//               />
//               {errors.name && <div className="registration-error">{errors.name}</div>}
//             </label>

//             <label className="registration-label">
//               Email*
//               <input
//                 type="email"
//                 placeholder="your@company.com"
//                 value={email}
//                 onChange={(e) => {
//                   setEmail(e.target.value);
//                   if (errors.email) setErrors({ ...errors, email: undefined });
//                 }}
//               />
//               {errors.email && <div className="registration-error">{errors.email}</div>}
//             </label>

//             <label className="registration-label" htmlFor="registration-country-code">
//               Country Code*
//               <CountryCodeSelect
//                 id="registration-country-code"
//                 value={countryCode}
//                 disabled={loading}
//                 onChange={(nextCountry) => {
//                   setCountryCode(nextCountry ?? 'IN');
//                   if (errors.countryCode) setErrors({ ...errors, countryCode: undefined });
//                 }}
//               />
//               {errors.countryCode && <div className="registration-error">{errors.countryCode}</div>}
//             </label>

//             <label className="registration-label">
//               Contact Number*
//               <input
//                 type="tel"
//                 placeholder="9876543210"
//                 value={contactNumber}
//                 inputMode="numeric"
//                 maxLength={10}
//                 onInput={(e) => {
//                   e.currentTarget.value = e.currentTarget.value.replace(/[^0-9]/g, '').slice(0, 10);
//                 }}
//                 onChange={(e) => {
//                   setContactNumber(e.target.value);
//                   if (errors.contactNumber) setErrors({ ...errors, contactNumber: undefined });
//                 }}
//               />
//               {errors.contactNumber && (
//                 <div className="registration-error">{errors.contactNumber}</div>
//               )}
//             </label>

//             <label className="registration-label">
//               Company Name*
//               <input
//                 type="text"
//                 placeholder="Company name"
//                 value={companyName}
//                 onChange={(e) => {
//                   setCompanyName(e.target.value);
//                   if (errors.companyName) setErrors({ ...errors, companyName: undefined });
//                 }}
//               />
//               {errors.companyName && <div className="registration-error">{errors.companyName}</div>}
//             </label>

//             <label className="registration-label">
//               Job Title*
//               <input
//                 type="text"
//                 placeholder="Job title"
//                 value={jobTitle}
//                 onChange={(e) => {
//                   setJobTitle(e.target.value);
//                   if (errors.jobTitle) setErrors({ ...errors, jobTitle: undefined });
//                 }}
//               />
//               {errors.jobTitle && <div className="registration-error">{errors.jobTitle}</div>}
//             </label>

//             <label className="registration-label">
//               Region*
//               <input
//                 type="text"
//                 placeholder="Region"
//                 value={region}
//                 onChange={(e) => {
//                   setRegion(e.target.value);
//                   if (errors.region) setErrors({ ...errors, region: undefined });
//                 }}
//               />
//               {errors.region && <div className="registration-error">{errors.region}</div>}
//             </label>

//             <label className="registration-label">
//               Country*
//               <input
//                 type="text"
//                 placeholder="Country"
//                 value={country}
//                 onChange={(e) => {
//                   setCountry(e.target.value);
//                   if (errors.country) setErrors({ ...errors, country: undefined });
//                 }}
//               />
//               {errors.country && <div className="registration-error">{errors.country}</div>}
//             </label>

//             <label className="registration-label">
//               Select Event*
//               <select
//                 value={selectedEvent}
//                 onChange={(e) => {
//                   setSelectedEvent(e.target.value || '');
//                   if (errors.selectedEvent) setErrors({ ...errors, selectedEvent: undefined });
//                 }}
//               >
//                 <option value="">-- Select an event --</option>
//                 {events.map((ev) => (
//                   <option key={ev.id} value={ev.id}>
//                     {ev.title}
//                   </option>
//                 ))}
//               </select>
//               {errors.selectedEvent && (
//                 <div className="registration-error">{errors.selectedEvent}</div>
//               )}
//             </label>

//             <div className="registration-button-wrap">
//               <button
//                 type="submit"
//                 className="registration-btn"
//                 disabled={
//                   loading ||
//                   !name.trim() ||
//                   !email.trim() ||
//                   !getDialCodeFromCountry(countryCode) ||
//                   contactNumber.length !== 10 ||
//                   !companyName.trim() ||
//                   !jobTitle.trim() ||
//                   !region.trim() ||
//                   !country.trim() ||
//                   !selectedEvent
//                 }
//               >
//                 {loading ? 'Submitting...' : 'Submit Registration'}
//               </button>
//             </div>
//           </form>
//         </div>
//       </div>
//     </section>
//   );
// }

'use client';

import { useEffect, useState } from 'react';
import type { Country } from 'react-phone-number-input';
import CountryCodeSelect, { getDialCodeFromCountry } from '@/components/CountryCodeSelect';
import { submitAttendeeRegistration } from '@/services/attendees.service';
import {
  fetchWebsiteEvents,
  isMeaCioPowerlistEvent,
  WebsiteEvent,
} from '@/services/events.service';

type EventItem = WebsiteEvent;

export default function RegisterPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [eventsLoadError, setEventsLoadError] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState<Country>('IN');
  const [phone, setPhone] = useState('');
  const [organization, setOrganization] = useState('');
  const [selectedEvent, setSelectedEvent] = useState<string | ''>('');
  const [popupMessage, setPopupMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    countryCode?: string;
    phone?: string;
    organization?: string;
    selectedEvent?: string;
  }>({});

  useEffect(() => {
    let isMounted = true;

    async function loadEvents() {
      try {
        const data = await fetchWebsiteEvents();
        if (isMounted) {
          const loadedEvents = Array.isArray(data) ? data : [];
          const requestedEventId = new URLSearchParams(window.location.search).get('event');
          const requestedEvent = requestedEventId
            ? loadedEvents.find((event) => event.id === requestedEventId)
            : undefined;

          setEvents(loadedEvents);
          setSelectedEvent(
            requestedEvent?.id ?? loadedEvents.find(isMeaCioPowerlistEvent)?.id ?? '',
          );
        }
      } catch {
        if (isMounted) {
          setEventsLoadError('Unable to load events. Please try again later.');
        }
      } finally {
        if (isMounted) {
          setEventsLoading(false);
        }
      }
    }

    void loadEvents();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!popupMessage) return;

    const timer = window.setTimeout(() => {
      setPopupMessage(null);
    }, 3200);

    return () => window.clearTimeout(timer);
  }, [popupMessage]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const nextErrors: typeof errors = {};

    if (!name.trim()) {
      nextErrors.name = 'Name is required.';
    } else if (!/^[A-Za-z\s]+$/.test(name)) {
      nextErrors.name = 'Only alphabets are allowed.';
    }

    if (!email.trim()) {
      nextErrors.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = 'Enter a valid email.';
    }

    const dialCode = getDialCodeFromCountry(country);
    if (!country || !dialCode) {
      nextErrors.countryCode = 'Please select a country code.';
    }

    const trimmedPhone = phone.trim();

    if (!trimmedPhone) {
      nextErrors.phone = 'Phone number is required.';
    } else if (!/^\d{10}$/.test(trimmedPhone)) {
      nextErrors.phone = 'Phone number must be exactly 10 digits.';
    }

    if (!organization.trim()) {
      nextErrors.organization = 'Organization is required.';
    }

    if (!selectedEvent) {
      nextErrors.selectedEvent = 'Please select an event.';
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length) {
      setPopupMessage('Please fix the errors above.');
      return;
    }

    setLoading(true);
    setPopupMessage(null);

    try {
      const response = await submitAttendeeRegistration({
        eventId: selectedEvent as string,
        name: name.trim(),
        email: email.trim(),
        phoneNumber: phone.trim(),
        countryCode: getDialCodeFromCountry(country),
        organization: organization.trim(),
      });

      const apiMessage =
        response && typeof response === 'object' && 'message' in response
          ? String((response as { message?: string }).message)
          : '';

      setPopupMessage(apiMessage || 'Registration successful — thank you!');

      setName('');
      setEmail('');
      setCountry('IN');
      setPhone('');
      setOrganization('');
      setSelectedEvent(events.find(isMeaCioPowerlistEvent)?.id ?? '');
      setErrors({});
    } catch (err) {
      setPopupMessage(err instanceof Error ? err.message : 'Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="registration-section">
      <div className="registration-container">
        <div
          className={`registration-wrapper${
            eventsLoading || eventsLoadError || events.length === 0
              ? ' registration-wrapper--status'
              : ''
          }`}
        >
          {eventsLoading ? (
            <div className="registration-event-state" role="status" aria-label="Loading events">
              <span className="events-loading-spinner" aria-hidden="true" />
            </div>
          ) : eventsLoadError ? (
            <div className="registration-event-state" role="alert">
              <h2 className="registration-closed-title">Events unavailable</h2>
              <p className="registration-closed-message">{eventsLoadError}</p>
            </div>
          ) : events.length === 0 ? (
            <div className="registration-event-state" role="status">
              <h2 className="registration-closed-title">Registration Closed</h2>
              <p className="registration-closed-message">
                There are no events open for registration right now. Please check back soon.
              </p>
            </div>
          ) : (
            <>
              {popupMessage ? (
                <div className="registration-popup" role="status" aria-live="polite">
                  <span className="registration-popup-dot" aria-hidden="true" />
                  <p>{popupMessage}</p>
                  <button
                    type="button"
                    onClick={() => setPopupMessage(null)}
                    aria-label="Close message"
                  >
                    ×
                  </button>
                </div>
              ) : null}

              <h2 className="registration-title">Event Registration</h2>

              <form onSubmit={handleSubmit} className="registration-form">
                <label className="registration-label">
                  Name*
                  <input
                    type="text"
                    placeholder="Full name"
                    value={name}
                    pattern="^[A-Za-z\s]+$"
                    title="Only alphabets are allowed"
                    onInput={(e) => {
                      e.currentTarget.value = e.currentTarget.value.replace(/[^A-Za-z\s]/g, '');
                    }}
                    onChange={(e) => {
                      setName(e.target.value);

                      if (errors.name) {
                        setErrors({
                          ...errors,
                          name: undefined,
                        });
                      }
                    }}
                  />
                  {errors.name && <div className="registration-error">{errors.name}</div>}
                </label>

                <label className="registration-label">
                  Email*
                  <input
                    type="email"
                    placeholder="your@company.com"
                    value={email}
                    pattern="[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$"
                    title="Enter a valid email address"
                    onChange={(e) => {
                      setEmail(e.target.value);

                      if (errors.email) {
                        setErrors({
                          ...errors,
                          email: undefined,
                        });
                      }
                    }}
                  />
                  {errors.email && <div className="registration-error">{errors.email}</div>}
                </label>

                <label className="registration-label" htmlFor="registration-country-code">
                  Country Code*
                  <CountryCodeSelect
                    id="registration-country-code"
                    value={country}
                    disabled={loading}
                    onChange={(nextCountry) => {
                      setCountry(nextCountry ?? 'IN');

                      if (errors.countryCode) {
                        setErrors({
                          ...errors,
                          countryCode: undefined,
                        });
                      }
                    }}
                  />
                  {errors.countryCode && (
                    <div className="registration-error">{errors.countryCode}</div>
                  )}
                </label>

                <label className="registration-label">
                  Phone Number*
                  <input
                    type="tel"
                    name="phoneNumber"
                    placeholder="9876543210"
                    value={phone}
                    inputMode="numeric"
                    maxLength={10}
                    pattern="[0-9]{10}"
                    title="Enter exactly 10 digit phone number"
                    onInput={(e) => {
                      e.currentTarget.value = e.currentTarget.value
                        .replace(/[^0-9]/g, '')
                        .slice(0, 10);
                    }}
                    onChange={(e) => {
                      setPhone(e.target.value);

                      if (errors.phone) {
                        setErrors({
                          ...errors,
                          phone: undefined,
                        });
                      }
                    }}
                  />
                  {errors.phone && <div className="registration-error">{errors.phone}</div>}
                </label>

                <label className="registration-label">
                  Organization*
                  <input
                    type="text"
                    placeholder="Company name"
                    value={organization}
                    required
                    onChange={(e) => {
                      setOrganization(e.target.value);

                      if (errors.organization) {
                        setErrors({
                          ...errors,
                          organization: undefined,
                        });
                      }
                    }}
                  />
                  {errors.organization && (
                    <div className="registration-error">{errors.organization}</div>
                  )}
                </label>

                <label className="registration-label">
                  Select Event*
                  <select
                    value={selectedEvent}
                    onChange={(e) => {
                      setSelectedEvent(e.target.value || '');

                      if (errors.selectedEvent) {
                        setErrors({
                          ...errors,
                          selectedEvent: undefined,
                        });
                      }
                    }}
                  >
                    <option value="">-- Select an event --</option>

                    {events.map((ev) => (
                      <option key={ev.id} value={ev.id}>
                        {String(ev.title ?? ev.name ?? ev.eventName ?? 'Event')}
                      </option>
                    ))}
                  </select>
                  {errors.selectedEvent && (
                    <div className="registration-error">{errors.selectedEvent}</div>
                  )}
                </label>

                <div className="registration-button-wrap">
                  <button
                    type="submit"
                    className="registration-btn"
                    disabled={
                      loading ||
                      !!errors.name ||
                      !!errors.email ||
                      !!errors.countryCode ||
                      !!errors.phone ||
                      !!errors.organization ||
                      !!errors.selectedEvent ||
                      !name ||
                      !email ||
                      !country ||
                      !getDialCodeFromCountry(country) ||
                      phone.length !== 10 ||
                      !organization.trim() ||
                      !selectedEvent
                    }
                  >
                    {loading ? 'Submitting...' : 'Submit Registration'}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
