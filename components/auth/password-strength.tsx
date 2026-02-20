"use client";

import {useMemo} from "react";
import {CheckCircle2, Circle} from "lucide-react";
import {getAuthCopy, resolveAuthLocale, type AuthLocale} from "@/lib/auth/copy";
import {
  evaluatePasswordStrength,
  type PasswordRuleState,
  type PasswordStrength,
} from "@/lib/auth/password-strength";
import {cn} from "@/lib/utils";

type PasswordStrengthProps = {
  password: string;
  locale?: AuthLocale;
  className?: string;
};

const levelStyles: Record<
  PasswordStrength,
  {
    barColor: string;
    textColor: string;
    glowClass: string;
    labelKey: "passwordWeak" | "passwordMedium" | "passwordStrong" | "passwordVeryStrong";
  }
> = {
  weak: {
    barColor: "bg-red-500",
    textColor: "text-red-600",
    glowClass: "",
    labelKey: "passwordWeak",
  },
  medium: {
    barColor: "bg-orange-500",
    textColor: "text-orange-600",
    glowClass: "",
    labelKey: "passwordMedium",
  },
  strong: {
    barColor: "bg-violet-500",
    textColor: "text-violet-700",
    glowClass: "shadow-[0_0_16px_rgba(139,92,246,0.35)]",
    labelKey: "passwordStrong",
  },
  veryStrong: {
    barColor: "bg-violet-800",
    textColor: "text-violet-900",
    glowClass: "shadow-[0_0_22px_rgba(109,40,217,0.4)]",
    labelKey: "passwordVeryStrong",
  },
};

type RuleItem = {
  key: keyof PasswordRuleState;
  label: string;
};

export function PasswordStrength({
  password,
  locale = "ka",
  className,
}: PasswordStrengthProps) {
  const resolvedLocale = resolveAuthLocale(locale);
  const copy = useMemo(() => getAuthCopy(resolvedLocale), [resolvedLocale]);
  const result = useMemo(() => evaluatePasswordStrength(password), [password]);
  const style = levelStyles[result.level];

  const rules: RuleItem[] = [
    {key: "minLength", label: copy.passwordMinLength},
    {key: "uppercase", label: copy.passwordUppercase},
    {key: "lowercase", label: copy.passwordLowercase},
    {key: "number", label: copy.passwordNumber},
    {key: "special", label: copy.passwordSpecial},
  ];

  return (
    <div className={cn("space-y-3 rounded-xl border border-violet-200 bg-violet-50/40 p-4", className)}>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-violet-900">{copy.passwordStrengthTitle}</p>
          <p className={cn("text-xs font-semibold transition-colors duration-300", style.textColor)}>
            {copy[style.labelKey]}
          </p>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-violet-100">
          <div
            className={cn(
              "h-full rounded-full transition-[width,background-color,box-shadow] duration-500 ease-out",
              style.barColor,
              style.glowClass,
            )}
            style={{width: `${Math.max(result.score, 4)}%`}}
          />
        </div>
      </div>

      <div className="space-y-1 text-sm">
        {rules.map((rule) => {
          const isMet = result.rules[rule.key];

          return (
            <div
              key={rule.key}
              className={cn(
                "flex items-center gap-2 transition-all duration-300",
                isMet ? "text-emerald-600" : "text-zinc-400",
              )}
            >
              {isMet ? (
                <CheckCircle2 className="h-4 w-4 transition-transform duration-300" />
              ) : (
                <Circle className="h-4 w-4 transition-transform duration-300" />
              )}
              <span>{rule.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
