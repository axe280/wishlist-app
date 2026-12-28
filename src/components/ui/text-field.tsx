"use client";

import * as React from "react";

export interface TextFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  required?: boolean;
}

export const TextField = ({
  label,
  value,
  onChange,
  placeholder,
  required = false,
}: TextFieldProps) => {
  return (
    <label className="block text-sm font-medium">
      {label}
      <input
        className="mt-2 w-full rounded border border-stone-200 bg-white px-3 py-2.5 text-base outline-none focus:border-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:focus:border-amber-100"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        required={required}
      />
    </label>
  );
};

TextField.displayName = "TextField";