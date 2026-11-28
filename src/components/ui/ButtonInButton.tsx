"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react";

interface BaseProps {
  label: string;
  variant?: "primary" | "secondary";
  className?: string;
  icon?: React.ReactNode;
}

type LinkVariantProps = BaseProps & {
  href: string;
  external?: boolean;
  onClick?: undefined;
  type?: undefined;
  disabled?: undefined;
};

type ButtonVariantProps = BaseProps & {
  href?: undefined;
  external?: undefined;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
};

export type ButtonInButtonProps = LinkVariantProps | ButtonVariantProps;

export function ButtonInButton(props: ButtonInButtonProps) {
  const { label, variant = "primary", className = "", icon } = props;
  const isPrimary = variant === "primary";

  const sharedClasses =
    "group inline-flex min-h-[46px] cursor-pointer items-center justify-between gap-3 rounded-full pl-5 pr-1.5 py-1.5 text-sm font-medium tracking-tight transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 " +
    className;

  const style: React.CSSProperties = isPrimary
    ? {
        backgroundColor: "var(--accent)",
        color: "var(--accent-ink)",
        border: "1px solid transparent",
      }
    : {
        backgroundColor: "var(--surface)",
        color: "var(--ink)",
        border: "1px solid var(--border-strong)",
      };

  const innerBadgeStyle: React.CSSProperties = isPrimary
    ? {
        backgroundColor: "rgba(255, 255, 255, 0.18)",
        color: "var(--accent-ink)",
      }
    : {
        backgroundColor: "var(--surface-muted)",
        color: "var(--ink)",
      };

  const innerContent = (
    <>
      <span className="whitespace-nowrap">{label}</span>
      <span
        aria-hidden="true"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:scale-105"
        style={innerBadgeStyle}
      >
        {icon ?? <ArrowUpRight size={15} weight="regular" />}
      </span>
    </>
  );

  if (props.href !== undefined) {
    if (props.external) {
      return (
        <a
          href={props.href}
          target="_blank"
          rel="noopener noreferrer"
          className={sharedClasses}
          style={style}
        >
          {innerContent}
        </a>
      );
    }
    return (
      <Link href={props.href} className={sharedClasses} style={style}>
        {innerContent}
      </Link>
    );
  }

  return (
    <button
      type={props.type ?? "button"}
      onClick={props.onClick}
      disabled={props.disabled}
      className={sharedClasses}
      style={style}
    >
      {innerContent}
    </button>
  );
}
