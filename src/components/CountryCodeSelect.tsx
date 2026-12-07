'use client';

import { useMemo } from 'react';
import en from 'react-phone-number-input/locale/en.json';
import { getCountries, getCountryCallingCode, type Country } from 'react-phone-number-input';

type CountryCodeSelectProps = {
  value: Country | undefined;
  onChange: (country: Country | undefined) => void;
  disabled?: boolean;
  id?: string;
  shortCountryNames?: boolean;
};

export function getDialCodeFromCountry(country: Country | undefined): string {
  if (!country) return '';
  try {
    return `+${getCountryCallingCode(country)}`;
  } catch {
    return '';
  }
}

export default function CountryCodeSelect({
  value,
  onChange,
  disabled,
  id,
  shortCountryNames = false,
}: CountryCodeSelectProps) {
  const options = useMemo(() => {
    const countryOptions = getCountries().map((country: Country) => {
      const dialCode = getDialCodeFromCountry(country);
      const countryLabel = shortCountryNames
        ? country === 'AE'
          ? 'UAE'
          : country
        : ((en as Record<string, string>)[country] ?? country);

      return {
        country,
        dialCode,
        countryLabel,
        label: `${countryLabel} (${dialCode})`,
      };
    });

    return shortCountryNames
      ? countryOptions.sort((first, second) =>
          first.countryLabel.localeCompare(second.countryLabel),
        )
      : countryOptions;
  }, [shortCountryNames]);

  return (
    <select
      id={id}
      className="registration-country-select"
      value={value ?? ''}
      disabled={disabled}
      onChange={(e) => {
        const next = e.target.value as Country;
        onChange(next || undefined);
      }}
    >
      <option value="" disabled>
        Select country code
      </option>
      {options.map(({ country, label }: { country: Country; label: string }) => (
        <option key={country} value={country}>
          {label}
        </option>
      ))}
    </select>
  );
}
