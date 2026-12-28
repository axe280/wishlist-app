"use client";

import * as React from "react";

export const Label = React.forwardRef<
  HTMLLabelElement,
  React.LabelHTMLAttributes<HTMLLabelElement>
>((props, ref) => {
  return (
    <label ref={ref} className="block text-sm font-medium">
      {props.children}
    </label>
  );
});

Label.displayName = "Label";