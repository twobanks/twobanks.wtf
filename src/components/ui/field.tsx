"use client"

import * as React from "react"
import { Controller, useFormContext } from "react-hook-form"
import { cn } from "@/lib/utils"

interface FieldProps {
  name: string
  className?: string
  children?: React.ReactNode
}

function Field({ name, className, children }: FieldProps) {
  const methods = useFormContext()

  return (
    <Controller
      name={name}
      control={methods.control}
      render={({ field }) => {
        if (React.isValidElement(children)) {
          return React.cloneElement(children as React.ReactElement, {
            ...field,
            "data-slot": "field",
          } as unknown as React.ReactElement)
        }
        return (
          <div data-slot="field" className={cn("w-full", className)}>
            {children}
          </div>
        )
      }}
    />
  )
}

function FieldLabel(props: React.LabelHTMLAttributes<HTMLLabelElement>) {
  const { className, ...rest } = props
  return (
    <label
      data-slot="field-label"
      className={cn("text-sm font-medium text-foreground", className)}
      {...rest}
    />
  )
}

function FieldError({ className, children }: { className?: string; children?: React.ReactNode }) {
  return (
    <span
      data-slot="field-error"
      className={cn("text-xs font-medium text-destructive", className)}
    >
      {children}
    </span>
  )
}

function FieldGroup(props: React.HTMLAttributes<HTMLDivElement>) {
  const { className, ...rest } = props
  return (
    <div
      data-slot="field-group"
      className={cn("flex flex-col gap-1", className)}
      {...rest}
    />
  )
}

export { Field, FieldLabel, FieldError, FieldGroup }
