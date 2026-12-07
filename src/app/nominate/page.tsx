// 'use client';

// import { useState } from 'react';
// import Link from 'next/link';
// import { MONGODB_ID_REGEX, NOMINATION_CATEGORY_OPTIONS } from '@/constants/nominations.constants';
// import { submitWebsiteNomination } from '@/services/nominations.service';

// type CIOEntry = {
//   categoryId: string;
//   name: string;
//   company: string;
//   email: string;
//   mobile: string;
// };

// type FormErrors = {
//   nominatorName?: string;
//   nominatorCompany?: string;
//   nominatorCity?: string;
//   nominatorEmail?: string;
//   nominatorContact?: string;
//   cios?: {
//     [key: number]: {
//       categoryId?: string;
//       name?: string;
//       company?: string;
//       email?: string;
//       mobile?: string;
//     };
//   };
// };

// export default function NominatePage() {
//   const [nominatorName, setNominatorName] = useState('');
//   const [nominatorCompany, setNominatorCompany] = useState('');
//   const [nominatorCity, setNominatorCity] = useState('');
//   const [nominatorContact, setNominatorContact] = useState('');
//   const [nominatorEmail, setNominatorEmail] = useState('');

//   const [cios, setCios] = useState<CIOEntry[]>([
//     { categoryId: '', name: '', company: '', email: '', mobile: '' },
//   ]);

//   const [submitted, setSubmitted] = useState(false);
//   const [status, setStatus] = useState<string | null>(null);
//   const [errors, setErrors] = useState<FormErrors>({});
//   const [isSubmitting, setIsSubmitting] = useState(false);

//   const [animatingCioIndex, setAnimatingCioIndex] = useState<number | null>(null);
//   const [animationType, setAnimationType] = useState<'add' | 'remove' | null>(null);

//   const maxCios = 10;

//   const addCio = () => {
//     if (cios.length >= maxCios) return;

//     setCios((prev) => {
//       const newIndex = prev.length;

//       setTimeout(() => {
//         setAnimationType('add');
//         setAnimatingCioIndex(newIndex);

//         setTimeout(() => {
//           setAnimatingCioIndex(null);
//           setAnimationType(null);
//         }, 800);
//       }, 10);

//       return [...prev, { categoryId: '', name: '', company: '', email: '', mobile: '' }];
//     });
//   };

//   const removeCio = (idx: number) => {
//     setAnimationType('remove');
//     setAnimatingCioIndex(idx);

//     setTimeout(() => {
//       setCios((prev) => prev.filter((_, i) => i !== idx));

//       if (errors.cios?.[idx]) {
//         const nextCioErrors = { ...errors.cios };
//         delete nextCioErrors[idx];
//         setErrors({ ...errors, cios: nextCioErrors });
//       }

//       setAnimatingCioIndex(null);
//       setAnimationType(null);
//     }, 600);
//   };

//   const updateCio = (idx: number, key: keyof CIOEntry, value: string) => {
//     setCios((prev) => prev.map((c, i) => (i === idx ? { ...c, [key]: value } : c)));

//     if (errors.cios?.[idx]?.[key]) {
//       setErrors({
//         ...errors,
//         cios: {
//           ...errors.cios,
//           [idx]: {
//             ...errors.cios[idx],
//             [key]: undefined,
//           },
//         },
//       });
//     }
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();

//     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//     const phoneRegex = /^[0-9]{10}$/;
//     const nameRegex = /^[A-Za-z\s]+$/;

//     const nextErrors: FormErrors = {};
//     let hasErrors = false;

//     if (!nominatorName.trim()) {
//       nextErrors.nominatorName = 'Nominator name is required.';
//       hasErrors = true;
//     } else if (!nameRegex.test(nominatorName)) {
//       nextErrors.nominatorName = 'Only alphabets are allowed.';
//       hasErrors = true;
//     }

//     if (!nominatorCompany.trim()) {
//       nextErrors.nominatorCompany = 'Company name is required.';
//       hasErrors = true;
//     }

//     if (!nominatorCity.trim()) {
//       nextErrors.nominatorCity = 'City is required.';
//       hasErrors = true;
//     }

//     if (!nominatorEmail.trim()) {
//       nextErrors.nominatorEmail = 'Email is required.';
//       hasErrors = true;
//     } else if (!emailRegex.test(nominatorEmail)) {
//       nextErrors.nominatorEmail = 'Enter a valid email.';
//       hasErrors = true;
//     }

//     if (nominatorContact && !phoneRegex.test(nominatorContact)) {
//       nextErrors.nominatorContact = 'Enter a valid 10-digit phone number.';
//       hasErrors = true;
//     }

//     const cioErrorsMap: NonNullable<FormErrors['cios']> = {};

//     cios.forEach((c, idx) => {
//       const currentCioErrors: NonNullable<FormErrors['cios']>[number] = {};

//       if (!c.categoryId) {
//         currentCioErrors.categoryId = 'Please select a category.';
//         hasErrors = true;
//       } else if (!MONGODB_ID_REGEX.test(c.categoryId)) {
//         currentCioErrors.categoryId = 'Invalid category. Please select again.';
//         hasErrors = true;
//       }

//       if (!c.name.trim()) {
//         currentCioErrors.name = 'CIO name is required.';
//         hasErrors = true;
//       } else if (!nameRegex.test(c.name)) {
//         currentCioErrors.name = 'Only alphabets are allowed.';
//         hasErrors = true;
//       }

//       if (!c.company.trim()) {
//         currentCioErrors.company = 'CIO company is required.';
//         hasErrors = true;
//       }

//       if (!c.email.trim()) {
//         currentCioErrors.email = 'Email is required.';
//         hasErrors = true;
//       } else if (!emailRegex.test(c.email)) {
//         currentCioErrors.email = 'Enter a valid email address.';
//         hasErrors = true;
//       }

//       if (c.mobile && !phoneRegex.test(c.mobile)) {
//         currentCioErrors.mobile = 'Enter a valid 10-digit mobile number.';
//         hasErrors = true;
//       }

//       if (Object.keys(currentCioErrors).length > 0) {
//         cioErrorsMap[idx] = currentCioErrors;
//       }
//     });

//     if (Object.keys(cioErrorsMap).length > 0) {
//       nextErrors.cios = cioErrorsMap;
//     }

//     setErrors(nextErrors);

//     if (hasErrors) {
//       setStatus('Please fix the errors marked in the form below.');
//       return;
//     }

//     setStatus(null);
//     setIsSubmitting(true);

//     try {
//       const response = await submitWebsiteNomination({
//         nominatorName,
//         nominatorCompany,
//         nominatorCity,
//         nominatorContact,
//         nominatorEmail,
//         nominees: cios.map((cio) => ({
//           categoryId: cio.categoryId,
//           contactName: cio.name,
//           companyName: cio.company,
//           contactEmail: cio.email,
//           mobileNo: cio.mobile,
//         })),
//       });

//       const apiMessage =
//         response && typeof response === 'object' && 'message' in response
//           ? String((response as { message?: string }).message)
//           : '';

//       if (apiMessage) {
//         setStatus(apiMessage);
//       }

//       setSubmitted(true);
//     } catch (error) {
//       setStatus(
//         error instanceof Error ? error.message : 'Failed to submit nomination. Please try again.',
//       );
//       setSubmitted(false);
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   if (submitted) {
//     return (
//       <main className="nominate-page-container">
//         <section className="nominate-success-section">
//           <h1>CIO Power List 2026 — Nomination Received</h1>
//           <p>
//             Thank you. Your nomination has been recorded. You will receive a confirmation email
//             shortly and the nominated CIO(s) will be notified as described.
//           </p>
//           <p>
//             <Link href="/">Return to home</Link>
//           </p>
//         </section>
//       </main>
//     );
//   }

//   return (
//     <main className="nominate-page-container">
//       <section className="nominate-page-content">
//         <h1>CIO Power List 2026: Nominate the Nation&apos;s Most Influential Technology Leaders</h1>

//         <p>
//           Your nomination plays a vital role in recognizing CIOs for the exemplary impact they have
//           created and in helping them qualify for the CIO Power List 2026, placing their work firmly
//           in the spotlight.
//         </p>

//         <h3>Categories</h3>
//         <p>
//           CIOs may be nominated under either of the following categories:{' '}
//           <strong>Business Icon</strong> or <strong>Technology Icon</strong>.
//         </p>

//         <h3>Nomination Process &amp; Confirmation</h3>
//         <p>
//           Once you submit your nomination, an automated process will trigger three confirmation
//           emails:
//         </p>

//         <ol>
//           <li>To the CIO Power List (CORE Media) team, sharing the nomination details.</li>
//           <li>To you, acknowledging and summarizing all your nominations.</li>
//           <li>
//             To each nominated CIO, informing them that they have been nominated by you for CIO Power
//             List 2026.
//           </li>
//         </ol>

//         <h3>Note</h3>
//         <ol>
//           <li>All nominations are treated with strict confidentiality.</li>
//           <li>CIOs are welcome to nominate themselves.</li>
//           <li>
//             For ICT vendors, there is no commercial or sponsorship obligation associated with
//             nominating.
//           </li>
//         </ol>

//         <div className="nominate-wrapper">
//           <div className="nominate-card">
//             <div className="nominate-card-header">NOMINATION FORM</div>

//             <div className="nominate-card-body">
//               <p className="nominate-sub">
//                 You can nominate up to 10 Influential CIOs by clicking on the &quot;Add CIO&quot;
//                 button.
//               </p>

//               <form id="nominate-form" onSubmit={handleSubmit} className="nominate-form" noValidate>
//                 <fieldset className="nominate-fieldset">
//                   <legend className="nominate-legend">Nominator details</legend>

//                   <label className="nominate-label">
//                     Name of the Nominator *
//                     <input
//                       value={nominatorName}
//                       onChange={(e) => {
//                         setNominatorName(e.target.value.replace(/[^A-Za-z\s]/g, ''));
//                         if (errors.nominatorName)
//                           setErrors({ ...errors, nominatorName: undefined });
//                       }}
//                       placeholder="Full Name"
//                       className="nominate-input-field"
//                     />
//                     {errors.nominatorName && (
//                       <div className="registration-error">{errors.nominatorName}</div>
//                     )}
//                   </label>

//                   <label className="nominate-label">
//                     Name of the Nominator&apos;s Company *
//                     <input
//                       value={nominatorCompany}
//                       onChange={(e) => {
//                         setNominatorCompany(e.target.value);
//                         if (errors.nominatorCompany) {
//                           setErrors({ ...errors, nominatorCompany: undefined });
//                         }
//                       }}
//                       className="nominate-input-field"
//                     />
//                     {errors.nominatorCompany && (
//                       <div className="registration-error">{errors.nominatorCompany}</div>
//                     )}
//                   </label>

//                   <label className="nominate-label">
//                     Nominator City *
//                     <input
//                       value={nominatorCity}
//                       onChange={(e) => {
//                         setNominatorCity(e.target.value);
//                         if (errors.nominatorCity)
//                           setErrors({ ...errors, nominatorCity: undefined });
//                       }}
//                       placeholder="eg. Mumbai"
//                       className="nominate-input-field"
//                     />
//                     {errors.nominatorCity && (
//                       <div className="registration-error">{errors.nominatorCity}</div>
//                     )}
//                   </label>

//                   <label className="nominate-label">
//                     Nominator Contact No
//                     <input
//                       type="tel"
//                       value={nominatorContact}
//                       onChange={(e) => {
//                         setNominatorContact(e.target.value.replace(/[^0-9]/g, ''));
//                         if (errors.nominatorContact) {
//                           setErrors({ ...errors, nominatorContact: undefined });
//                         }
//                       }}
//                       maxLength={10}
//                       placeholder="9876543210"
//                       className="nominate-input-field"
//                     />
//                     {errors.nominatorContact && (
//                       <div className="registration-error">{errors.nominatorContact}</div>
//                     )}
//                   </label>

//                   <label className="nominate-label">
//                     Nominator Email ID *
//                     <input
//                       type="email"
//                       value={nominatorEmail}
//                       onChange={(e) => {
//                         setNominatorEmail(e.target.value);
//                         if (errors.nominatorEmail) {
//                           setErrors({ ...errors, nominatorEmail: undefined });
//                         }
//                       }}
//                       placeholder="abc@abc.com"
//                       className="nominate-input-field"
//                     />
//                     {errors.nominatorEmail && (
//                       <div className="registration-error">{errors.nominatorEmail}</div>
//                     )}
//                     <br />
//                    <br />
//                   </label>

//                 </fieldset>

//                 <fieldset className="nominate-fieldset">
//                   <legend className="nominate-legend">CIO nominations (up to {maxCios})</legend>

//                   {cios.map((c, idx) => (
//                     <div
//                       key={idx}
//                       className={`nominate-cio-block ${
//                         animatingCioIndex === idx && animationType === 'add' ? 'cio-slide-in' : ''
//                       } ${
//                         animatingCioIndex === idx && animationType === 'remove'
//                           ? 'cio-slide-out'
//                           : ''
//                       }`}
//                     >
//                       <div className="nominate-cio-top">
//                         <strong className="nominate-cio-title">CIO {idx + 1}</strong>
//                         {cios.length > 1 && (
//                           <button
//                             type="button"
//                             onClick={() => removeCio(idx)}
//                             className="nominate-remove-btn"
//                           >
//                             Remove
//                           </button>
//                         )}
//                       </div>

//                       <label className="nominate-label">
//                         Nominated CIO by Category *
//                         <select
//                           value={c.categoryId}
//                           onChange={(e) => updateCio(idx, 'categoryId', e.target.value)}
//                           className="nominate-input-field"
//                         >
//                           <option value="">- Select Category -</option>
//                           {NOMINATION_CATEGORY_OPTIONS.map((option) => (
//                             <option key={option.id} value={option.id}>
//                               {option.label}
//                             </option>
//                           ))}
//                         </select>
//                         {errors.cios?.[idx]?.categoryId && (
//                           <div className="registration-error">{errors.cios[idx].categoryId}</div>
//                         )}
//                       </label>

//                       <label className="nominate-label">
//                         CIO Contact Name *
//                         <input
//                           value={c.name}
//                           onChange={(e) =>
//                             updateCio(idx, 'name', e.target.value.replace(/[^A-Za-z\s]/g, ''))
//                           }
//                           className="nominate-input-field"
//                         />
//                         {errors.cios?.[idx]?.name && (
//                           <div className="registration-error">{errors.cios[idx].name}</div>
//                         )}
//                       </label>

//                       <label className="nominate-label">
//                         CIO Company Name *
//                         <input
//                           value={c.company}
//                           onChange={(e) => updateCio(idx, 'company', e.target.value)}
//                           className="nominate-input-field"
//                         />
//                         {errors.cios?.[idx]?.company && (
//                           <div className="registration-error">{errors.cios[idx].company}</div>
//                         )}
//                       </label>

//                       <label className="nominate-label">
//                         Contact Email *
//                         <input
//                           type="email"
//                           value={c.email}
//                           onChange={(e) => updateCio(idx, 'email', e.target.value)}
//                           className="nominate-input-field"
//                         />
//                         {errors.cios?.[idx]?.email && (
//                           <div className="registration-error">{errors.cios[idx].email}</div>
//                         )}
//                       </label>

//                       <label className="nominate-label">
//                         Mobile No.
//                         <input
//                           type="tel"
//                           value={c.mobile}
//                           onChange={(e) =>
//                             updateCio(idx, 'mobile', e.target.value.replace(/[^0-9]/g, ''))
//                           }
//                           maxLength={10}
//                           placeholder="9876543210"
//                           className="nominate-input-field"
//                         />
//                         {errors.cios?.[idx]?.mobile && (
//                           <div className="registration-error">{errors.cios[idx].mobile}</div>
//                         )}
//                       </label>
//                     </div>
//                   ))}
//                 </fieldset>

//                 <div className="nominate-add-wrap">
//                   <button
//                     type="button"
//                     onClick={addCio}
//                     disabled={cios.length >= maxCios}
//                     className="nominate-btn nominate-btn-add"
//                   >
//                     + Add CIO
//                   </button>
//                 </div>
//               </form>
//             </div>
//           </div>
//         </div>

//         <div className="nominate-submit-row">
//           {status && (
//             <p className="registration-status" style={{ marginBottom: '15px', color: 'red' }}>
//               {status}
//             </p>
//           )}

//           <button
//             type="submit"
//             form="nominate-form"
//             className="nominate-btn nominate-btn-primary nominate-submit"
//             aria-label="Submit nomination"
//             disabled={isSubmitting}
//           >
//             {isSubmitting ? 'Submitting...' : 'Submit'}
//           </button>

//           <small className="nominate-submit-note">
//             By submitting you agree that nominated CIOs will be contacted. All nominations are
//             confidential.
//           </small>
//         </div>
//       </section>
//     </main>
//   );
// }

'use client';

// import { useState } from 'react';
import Link from 'next/link';
import { MONGODB_ID_REGEX } from '@/constants/nominations.constants';
import CustomDropdownSelect from '@/components/CustomDropdownSelect';
import CountryCodeSelect, { getDialCodeFromCountry } from '@/components/CountryCodeSelect';
import {
  formatNominationErrorMessage,
  getNominationCategories,
  getNominationSubCategories,
  getNominationStatus,
  submitWebsiteNomination,
} from '@/services/nominations.service';
import { useEffect, useState } from 'react';
import type { Country } from 'react-phone-number-input';
import type { NominationLookupOption } from '@/types/nominations.types';

const MIDDLE_EAST_COUNTRY_CODES = [
  { country: 'Bahrain', shortName: 'BH', code: '+973' },
  { country: 'Cyprus', shortName: 'CY', code: '+357' },
  { country: 'Egypt', shortName: 'EG', code: '+20' },
  { country: 'Israel', shortName: 'IL', code: '+972' },
  { country: 'Iraq', shortName: 'IQ', code: '+964' },
  { country: 'Iran', shortName: 'IR', code: '+98' },
  { country: 'Jordan', shortName: 'JO', code: '+962' },
  { country: 'Kuwait', shortName: 'KW', code: '+965' },
  { country: 'Lebanon', shortName: 'LB', code: '+961' },
  { country: 'Oman', shortName: 'OM', code: '+968' },
  { country: 'Palestine', shortName: 'PS', code: '+970' },
  { country: 'Qatar', shortName: 'QA', code: '+974' },
  { country: 'Saudi Arabia', shortName: 'SA', code: '+966' },
  { country: 'Syria', shortName: 'SY', code: '+963' },
  { country: 'Turkey', shortName: 'TR', code: '+90' },
  { country: 'United Arab Emirates', shortName: 'UAE', code: '+971' },
  { country: 'Yemen', shortName: 'YE', code: '+967' },
] as const;

const REQUIRED_FIELDS_MESSAGE = 'Please fill in all required fields.';

type CIOEntry = {
  categoryId: string;
  subcategory: string;
  name: string;
  company: string;
  email: string;
  countryCode: Country;
  mobile: string;
};

type FormErrors = {
  nominatorName?: string;
  nominatorCompany?: string;
  nominatorCity?: string;
  nominatorEmail?: string;
  nominatorContact?: string;
  cios?: {
    [key: number]: {
      categoryId?: string;
      subcategory?: string;
      name?: string;
      company?: string;
      email?: string;
      countryCode?: string;
      mobile?: string;
    };
  };
};

type SubcategoryLoadState = {
  status: 'loading' | 'loaded' | 'error';
  options: NominationLookupOption[];
  error?: string;
};

export default function NominatePage() {
  const [nominatorName, setNominatorName] = useState('');
  const [nominatorCompany, setNominatorCompany] = useState('');
  const [nominatorCity, setNominatorCity] = useState('');
  const [nominatorCountryCode, setNominatorCountryCode] = useState('+971');
  const [nominatorContact, setNominatorContact] = useState('');
  const [nominatorEmail, setNominatorEmail] = useState('');

  const [cios, setCios] = useState<CIOEntry[]>([
    {
      categoryId: '',
      subcategory: '',
      name: '',
      company: '',
      email: '',
      countryCode: 'AE',
      mobile: '',
    },
  ]);

  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [nominationAvailability, setNominationAvailability] = useState<
    'checking' | 'open' | 'closed' | 'error'
  >('checking');
  const [availabilityError, setAvailabilityError] = useState<string | null>(null);
  const [statusRetryCount, setStatusRetryCount] = useState(0);
  const [categoryOptions, setCategoryOptions] = useState<NominationLookupOption[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [categoryLoadError, setCategoryLoadError] = useState<string | null>(null);
  const [categoriesRetryCount, setCategoriesRetryCount] = useState(0);
  const [subcategoriesByCategory, setSubcategoriesByCategory] = useState<
    Record<string, SubcategoryLoadState>
  >({});

  const [animatingCioIndex, setAnimatingCioIndex] = useState<number | null>(null);
  const [animationType, setAnimationType] = useState<'add' | 'remove' | null>(null);

  const maxCios = 10;

  useEffect(() => {
    if (status) {
      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      });
    }
  }, [status]);

  useEffect(() => {
    let isCurrent = true;

    void getNominationStatus()
      .then((isActive) => {
        if (isCurrent) {
          setNominationAvailability(isActive ? 'open' : 'closed');
        }
      })
      .catch((error: unknown) => {
        if (isCurrent) {
          setAvailabilityError(formatNominationErrorMessage(error));
          setNominationAvailability('error');
        }
      });

    return () => {
      isCurrent = false;
    };
  }, [statusRetryCount]);

  useEffect(() => {
    if (nominationAvailability !== 'open') {
      return;
    }

    let isCurrent = true;

    void getNominationCategories()
      .then((options) => {
        if (isCurrent) {
          setCategoryOptions(options);
        }
      })
      .catch((error: unknown) => {
        if (isCurrent) {
          setCategoryLoadError(formatNominationErrorMessage(error));
        }
      })
      .finally(() => {
        if (isCurrent) {
          setIsLoadingCategories(false);
        }
      });

    return () => {
      isCurrent = false;
    };
  }, [categoriesRetryCount, nominationAvailability]);

  const addCio = () => {
    if (cios.length >= maxCios) return;

    setCios((prev) => {
      const newIndex = prev.length;

      setTimeout(() => {
        setAnimationType('add');
        setAnimatingCioIndex(newIndex);

        setTimeout(() => {
          setAnimatingCioIndex(null);
          setAnimationType(null);
        }, 800);
      }, 10);

      return [
        ...prev,
        {
          categoryId: '',
          subcategory: '',
          name: '',
          company: '',
          email: '',
          countryCode: 'AE',
          mobile: '',
        },
      ];
    });
  };

  const removeCio = (idx: number) => {
    setAnimationType('remove');
    setAnimatingCioIndex(idx);

    setTimeout(() => {
      setCios((prev) => prev.filter((_, i) => i !== idx));

      if (errors.cios?.[idx]) {
        const nextCioErrors = { ...errors.cios };
        delete nextCioErrors[idx];
        setErrors({ ...errors, cios: nextCioErrors });
      }

      setAnimatingCioIndex(null);
      setAnimationType(null);
    }, 600);
  };

  const updateCio = (idx: number, key: keyof CIOEntry, value: string) => {
    setCios((prev) => prev.map((c, i) => (i === idx ? { ...c, [key]: value } : c)));

    if (errors.cios?.[idx]?.[key]) {
      setErrors({
        ...errors,
        cios: {
          ...errors.cios,
          [idx]: {
            ...errors.cios[idx],
            [key]: undefined,
          },
        },
      });
    }
  };

  const loadSubcategories = (categoryId: string) => {
    const currentState = subcategoriesByCategory[categoryId];
    if (currentState?.status === 'loading' || currentState?.status === 'loaded') {
      return;
    }

    setSubcategoriesByCategory((previous) => ({
      ...previous,
      [categoryId]: { status: 'loading', options: [] },
    }));

    void getNominationSubCategories(categoryId)
      .then((options) => {
        setSubcategoriesByCategory((previous) => ({
          ...previous,
          [categoryId]: { status: 'loaded', options },
        }));
      })
      .catch((error: unknown) => {
        setSubcategoriesByCategory((previous) => ({
          ...previous,
          [categoryId]: {
            status: 'error',
            options: [],
            error: formatNominationErrorMessage(error),
          },
        }));
      });
  };

  const handleCategoryChange = (index: number, categoryId: string) => {
    setCios((previous) =>
      previous.map((entry, entryIndex) =>
        entryIndex === index ? { ...entry, categoryId, subcategory: '' } : entry,
      ),
    );
    setErrors((previous) => ({
      ...previous,
      cios: {
        ...previous.cios,
        [index]: {
          ...previous.cios?.[index],
          categoryId: undefined,
          subcategory: undefined,
        },
      },
    }));

    if (categoryId) {
      loadSubcategories(categoryId);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^[0-9]{10}$/;
    const nominatorPhoneRegex = /^[0-9]{7,12}$/;
    const nameRegex = /^[A-Za-z\s]+$/;

    const nextErrors: FormErrors = {};
    let hasErrors = false;

    if (!nominatorName.trim()) {
      nextErrors.nominatorName = 'Nominator name is required.';
      hasErrors = true;
    } else if (!nameRegex.test(nominatorName)) {
      nextErrors.nominatorName = 'Only alphabets are allowed.';
      hasErrors = true;
    }

    if (!nominatorCompany.trim()) {
      nextErrors.nominatorCompany = 'Company name is required.';
      hasErrors = true;
    }

    if (!nominatorCity.trim()) {
      nextErrors.nominatorCity = 'City is required.';
      hasErrors = true;
    }

    if (!nominatorEmail.trim()) {
      nextErrors.nominatorEmail = 'Email is required.';
      hasErrors = true;
    } else if (!emailRegex.test(nominatorEmail)) {
      nextErrors.nominatorEmail = 'Enter a valid email.';
      hasErrors = true;
    }

    if (nominatorContact && !nominatorPhoneRegex.test(nominatorContact)) {
      nextErrors.nominatorContact = 'Enter a valid phone number (7–12 digits).';
      hasErrors = true;
    }

    const cioErrorsMap: NonNullable<FormErrors['cios']> = {};

    cios.forEach((c, idx) => {
      const currentCioErrors: NonNullable<FormErrors['cios']>[number] = {};

      if (!c.categoryId) {
        currentCioErrors.categoryId = 'Please select a category.';
        hasErrors = true;
      } else if (!MONGODB_ID_REGEX.test(c.categoryId)) {
        currentCioErrors.categoryId = 'Invalid category. Please select again.';
        hasErrors = true;
      }

      if (!c.subcategory.trim()) {
        currentCioErrors.subcategory = 'Please select a subcategory.';
        hasErrors = true;
      }

      if (!c.name.trim()) {
        currentCioErrors.name = 'CIO name is required.';
        hasErrors = true;
      } else if (!nameRegex.test(c.name)) {
        currentCioErrors.name = 'Only alphabets are allowed.';
        hasErrors = true;
      }

      if (!c.company.trim()) {
        currentCioErrors.company = 'CIO company is required.';
        hasErrors = true;
      }

      if (!c.email.trim()) {
        currentCioErrors.email = 'Email is required.';
        hasErrors = true;
      } else if (!emailRegex.test(c.email)) {
        currentCioErrors.email = 'Enter a valid email address.';
        hasErrors = true;
      }

      if (c.mobile && !phoneRegex.test(c.mobile)) {
        currentCioErrors.mobile = 'Enter a valid 10-digit mobile number.';
        hasErrors = true;
      }

      if (Object.keys(currentCioErrors).length > 0) {
        cioErrorsMap[idx] = currentCioErrors;
      }
    });

    if (Object.keys(cioErrorsMap).length > 0) {
      nextErrors.cios = cioErrorsMap;
    }

    setErrors(nextErrors);

    if (hasErrors) {
      setStatus(REQUIRED_FIELDS_MESSAGE);
      return;
    }

    setStatus(null);
    setIsSubmitting(true);

    try {
      const response = await submitWebsiteNomination({
        nominatorName,
        nominatorCompany,
        nominatorCity,
        nominatorCountryCode,
        nominatorContact,
        nominatorEmail,
        nominees: cios.map((cio) => ({
          categoryId: cio.categoryId,
          subCategoryId: cio.subcategory,
          contactName: cio.name,
          companyName: cio.company,
          contactEmail: cio.email,
          countryCode: getDialCodeFromCountry(cio.countryCode),
          mobileNo: cio.mobile,
        })),
      });

      const apiMessage =
        response && typeof response === 'object' && 'message' in response
          ? String((response as { message?: string }).message)
          : '';

      if (apiMessage) setStatus(apiMessage);

      setSubmitted(true);
    } catch (error) {
      setStatus(
        error instanceof Error ? error.message : 'Failed to submit nomination. Please try again.',
      );
      setSubmitted(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <main className="nominate-page-container">
        <section className="nominate-success-section">
          <h1>CIO Power List 2026 — Nomination Received</h1>
          <p>
            Thank you. Your nomination has been recorded. You will receive a confirmation email
            shortly and the nominated CIO(s) will be notified as described.
          </p>
          <p>
            <Link href="/" className="nominate-home-button">
              Return to home
            </Link>
          </p>
        </section>
      </main>
    );
  }

  if (nominationAvailability === 'checking') {
    return (
      <main className="nominate-page-container" aria-busy="true">
        <div
          className="nominate-status-spinner"
          role="status"
          aria-label="Checking nomination availability"
        />
      </main>
    );
  }

  if (nominationAvailability === 'closed') {
    return (
      <main className="nominate-page-container">
        <section className="nominate-success-section">
          <h1>Nominations are currently closed</h1>
          <p>Please check back later for updates on the nomination period.</p>
          <p>
            <Link href="/" className="nominate-home-button">
              Return to home
            </Link>
          </p>
        </section>
      </main>
    );
  }

  if (nominationAvailability === 'error') {
    return (
      <main className="nominate-page-container">
        <section className="nominate-success-section" aria-live="polite">
          <h1>Unable to check nomination availability</h1>
          <p>{availabilityError || 'Please try again in a moment.'}</p>
          <button
            type="button"
            className="nominate-btn nominate-btn-primary"
            onClick={() => {
              setNominationAvailability('checking');
              setAvailabilityError(null);
              setStatusRetryCount((count) => count + 1);
            }}
          >
            Try again
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="nominate-page-container">
      <section className="nominate-page-content">
        <div className="nominate-wrapper">
          <div className="nominate-card">
            <div className="nominate-card-header">NOMINATION FORM</div>

            <div className="nominate-card-body">
              <p className="nominate-sub">
                You can nominate up to 10 Influential CIOs by clicking on the &quot;Add CIO&quot;
                button.
              </p>

              <form id="nominate-form" onSubmit={handleSubmit} className="nominate-form" noValidate>
                <fieldset className="nominate-fieldset">
                  <legend className="nominate-legend">Nominator details</legend>

                  <label className="nominate-label">
                    <span>Name of the Nominator *</span>
                    <input
                      value={nominatorName}
                      onChange={(e) => {
                        setNominatorName(e.target.value.replace(/[^A-Za-z\s]/g, ''));
                        if (errors.nominatorName) {
                          setErrors({ ...errors, nominatorName: undefined });
                        }
                      }}
                      placeholder="Full Name"
                      className="nominate-input-field"
                    />
                    {errors.nominatorName && (
                      <div className="registration-error">{errors.nominatorName}</div>
                    )}
                  </label>

                  <label className="nominate-label">
                    <span>Name of the Nominators Company *</span>
                    <input
                      value={nominatorCompany}
                      onChange={(e) => {
                        setNominatorCompany(e.target.value);
                        if (errors.nominatorCompany) {
                          setErrors({ ...errors, nominatorCompany: undefined });
                        }
                      }}
                      placeholder="Company Name"
                      className="nominate-input-field"
                    />
                    {errors.nominatorCompany && (
                      <div className="registration-error">{errors.nominatorCompany}</div>
                    )}
                  </label>

                  <label className="nominate-label">
                    <span>Nominator City *</span>
                    <input
                      value={nominatorCity}
                      onChange={(e) => {
                        setNominatorCity(e.target.value);
                        if (errors.nominatorCity) {
                          setErrors({ ...errors, nominatorCity: undefined });
                        }
                      }}
                      placeholder="eg. Dubai"
                      className="nominate-input-field"
                    />
                    {errors.nominatorCity && (
                      <div className="registration-error">{errors.nominatorCity}</div>
                    )}
                  </label>

                  <label className="nominate-label">
                    <span>Nominator Email ID *</span>
                    <input
                      type="email"
                      value={nominatorEmail}
                      onChange={(e) => {
                        setNominatorEmail(e.target.value);
                        if (errors.nominatorEmail) {
                          setErrors({ ...errors, nominatorEmail: undefined });
                        }
                      }}
                      placeholder="abc@abc.com"
                      className="nominate-input-field"
                    />
                    {errors.nominatorEmail && (
                      <div className="registration-error">{errors.nominatorEmail}</div>
                    )}
                  </label>

                  <label className="nominate-label">
                    <span>Country Code *</span>
                    <select
                      value={nominatorCountryCode}
                      onChange={(e) => setNominatorCountryCode(e.target.value)}
                      className="nominate-input-field"
                    >
                      {MIDDLE_EAST_COUNTRY_CODES.map(({ country, shortName, code }) => (
                        <option key={country} value={code}>
                          {shortName} ({code})
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="nominate-label">
                    <span>Nominator Contact No</span>
                    <input
                      type="tel"
                      inputMode="numeric"
                      value={nominatorContact}
                      onChange={(e) => {
                        setNominatorContact(e.target.value.replace(/[^0-9]/g, ''));
                        if (errors.nominatorContact) {
                          setErrors({ ...errors, nominatorContact: undefined });
                        }
                      }}
                      maxLength={12}
                      placeholder="Enter phone number"
                      className="nominate-input-field"
                    />
                    {errors.nominatorContact && (
                      <div className="registration-error">{errors.nominatorContact}</div>
                    )}
                  </label>
                </fieldset>
                <br />
                <fieldset className="nominate-fieldset">
                  <legend className="nominate-legend">You can recommend (up to {maxCios})</legend>

                  {cios.map((c, idx) => {
                    const subcategoryState = c.categoryId
                      ? subcategoriesByCategory[c.categoryId]
                      : undefined;

                    return (
                      <div
                        key={idx}
                        className={`nominate-cio-block ${
                          animatingCioIndex === idx && animationType === 'add' ? 'cio-slide-in' : ''
                        } ${
                          animatingCioIndex === idx && animationType === 'remove'
                            ? 'cio-slide-out'
                            : ''
                        }`}
                      >
                        <div className="nominate-cio-top">
                          <strong className="nominate-cio-title">ICT Vendor {idx + 1}</strong>

                          {cios.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeCio(idx)}
                              className="nominate-remove-btn"
                            >
                              Remove
                            </button>
                          )}
                        </div>

                        <div className="nominate-fieldset">
                          <div className="nominate-label">
                            <span>Nominated CIO by Category *</span>
                            <CustomDropdownSelect
                              ariaLabel={`Recommended ICT Vendor by Category ${idx + 1}`}
                              value={c.categoryId}
                              options={categoryOptions.map((option) => ({
                                value: option.id,
                                label: option.name,
                              }))}
                              placeholder={
                                isLoadingCategories
                                  ? 'Loading categories...'
                                  : categoryLoadError
                                    ? 'Could not load categories'
                                    : categoryOptions.length
                                      ? '- Select Category -'
                                      : 'No categories available'
                              }
                              disabled={isLoadingCategories}
                              onChange={(categoryId) => handleCategoryChange(idx, categoryId)}
                              onOpen={() => {
                                if (categoryLoadError) {
                                  setIsLoadingCategories(true);
                                  setCategoryLoadError(null);
                                  setCategoriesRetryCount((count) => count + 1);
                                }
                              }}
                            />
                            {errors.cios?.[idx]?.categoryId && (
                              <div className="registration-error">
                                {errors.cios[idx].categoryId}
                              </div>
                            )}
                            {categoryLoadError && (
                              <div className="registration-error">
                                {categoryLoadError} Open this field to retry.
                              </div>
                            )}
                          </div>

                          <div className="nominate-label">
                            <span>Nominated CIO by Subcategory *</span>
                            <CustomDropdownSelect
                              ariaLabel={`SubCategory for ICT Vendor ${idx + 1}`}
                              value={c.subcategory}
                              options={
                                subcategoryState?.status === 'loaded'
                                  ? subcategoryState.options.map((option) => ({
                                      value: option.id,
                                      label: option.name,
                                    }))
                                  : []
                              }
                              placeholder={
                                !c.categoryId
                                  ? 'Select Category First'
                                  : subcategoryState?.status === 'loading'
                                    ? 'Loading subcategories...'
                                    : subcategoryState?.status === 'error'
                                      ? 'Could not load subcategories'
                                      : subcategoryState?.options.length
                                        ? '- Select SubCategory -'
                                        : 'No subcategories available'
                              }
                              disabled={
                                !c.categoryId ||
                                !subcategoryState ||
                                subcategoryState.status === 'loading'
                              }
                              onChange={(subcategory) => updateCio(idx, 'subcategory', subcategory)}
                              onOpen={() => {
                                if (subcategoryState?.status === 'error') {
                                  loadSubcategories(c.categoryId);
                                }
                              }}
                            />
                            {errors.cios?.[idx]?.subcategory && (
                              <div className="registration-error">
                                {errors.cios[idx].subcategory}
                              </div>
                            )}
                            {subcategoryState?.status === 'error' && (
                              <div className="registration-error">
                                {subcategoryState.error} Open this field to retry.
                              </div>
                            )}
                            {subcategoryState?.status === 'loaded' &&
                              subcategoryState.options.length === 0 && (
                                <div className="registration-error">
                                  No subcategories are available for this category.
                                </div>
                              )}
                          </div>

                          <label className="nominate-label">
                            <span>CIO Contact Name *</span>
                            <input
                              value={c.name}
                              onChange={(e) =>
                                updateCio(idx, 'name', e.target.value.replace(/[^A-Za-z\s]/g, ''))
                              }
                              placeholder="Enter Vendor Contact Name"
                              className="nominate-input-field"
                            />
                            {errors.cios?.[idx]?.name && (
                              <div className="registration-error">{errors.cios[idx].name}</div>
                            )}
                          </label>

                          <label className="nominate-label">
                            <span>CIO Company Name *</span>
                            <input
                              value={c.company}
                              onChange={(e) => updateCio(idx, 'company', e.target.value)}
                              placeholder="Enter Vendor Company Name"
                              className="nominate-input-field"
                            />
                            {errors.cios?.[idx]?.company && (
                              <div className="registration-error">{errors.cios[idx].company}</div>
                            )}
                          </label>

                          <label className="nominate-label">
                            <span>Country Code</span>
                            <CountryCodeSelect
                              value={c.countryCode}
                              onChange={(country) => updateCio(idx, 'countryCode', country ?? 'AE')}
                              shortCountryNames
                            />
                          </label>

                          <label className="nominate-label">
                            <span>Contact No.</span>
                            <input
                              type="tel"
                              value={c.mobile}
                              onChange={(e) =>
                                updateCio(idx, 'mobile', e.target.value.replace(/[^0-9]/g, ''))
                              }
                              maxLength={10}
                              placeholder="9876543210"
                              className="nominate-input-field"
                            />
                            {errors.cios?.[idx]?.mobile && (
                              <div className="registration-error">{errors.cios[idx].mobile}</div>
                            )}
                          </label>

                          <label className="nominate-label">
                            <span>Contact Email *</span>
                            <input
                              type="email"
                              value={c.email}
                              onChange={(e) => updateCio(idx, 'email', e.target.value)}
                              placeholder="Enter Contact Email"
                              className="nominate-input-field"
                            />
                            {errors.cios?.[idx]?.email && (
                              <div className="registration-error">{errors.cios[idx].email}</div>
                            )}
                          </label>
                        </div>
                      </div>
                    );
                  })}
                </fieldset>

                <div className="nominate-add-wrap">
                  <button
                    type="button"
                    onClick={addCio}
                    disabled={cios.length >= maxCios}
                    className="nominate-btn nominate-btn-add"
                  >
                    + Add Vendor
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        <div className="nominate-submit-row">
          {status && (
            <p
              className={`registration-status ${
                status === REQUIRED_FIELDS_MESSAGE ? 'nominate-required-fields-message' : ''
              }`}
              role="alert"
            >
              {status}
            </p>
          )}

          <button
            type="submit"
            form="nominate-form"
            className="nominate-btn nominate-btn-primary nominate-submit"
            aria-label="Submit nomination"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Submitting...' : 'Submit'}
          </button>
          {/*
          <small className="nominate-submit-note">
            By submitting you agree that nominated CIOs will be contacted. All nominations are
            confidential.
          </small> */}
        </div>
      </section>
    </main>
  );
}
