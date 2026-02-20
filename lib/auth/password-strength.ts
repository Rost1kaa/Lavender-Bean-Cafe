export type PasswordStrength = "weak" | "medium" | "strong" | "veryStrong";

export type PasswordRuleState = {
  minLength: boolean;
  uppercase: boolean;
  lowercase: boolean;
  number: boolean;
  special: boolean;
};

export type PasswordStrengthResult = {
  rules: PasswordRuleState;
  score: number;
  level: PasswordStrength;
  isValid: boolean;
};

const uppercasePattern = /[A-Z]/;
const lowercasePattern = /[a-z]/;
const numberPattern = /[0-9]/;
const specialPattern = /[^A-Za-z0-9]/;

export function evaluatePasswordRules(password: string): PasswordRuleState {
  return {
    minLength: password.length >= 8,
    uppercase: uppercasePattern.test(password),
    lowercase: lowercasePattern.test(password),
    number: numberPattern.test(password),
    special: specialPattern.test(password),
  };
}

export function isPasswordValid(rules: PasswordRuleState): boolean {
  return Object.values(rules).every(Boolean);
}

export function getPasswordScore(rules: PasswordRuleState, passwordLength: number): number {
  const ruleScore = Object.values(rules).filter(Boolean).length * 15;

  let lengthBonus = 0;
  if (passwordLength >= 12) {
    lengthBonus = 25;
  } else if (passwordLength >= 10) {
    lengthBonus = 15;
  } else if (passwordLength >= 8) {
    lengthBonus = 5;
  }

  return Math.min(100, ruleScore + lengthBonus);
}

export function getPasswordStrengthFromScore(score: number): PasswordStrength {
  if (score < 40) {
    return "weak";
  }

  if (score < 65) {
    return "medium";
  }

  if (score < 85) {
    return "strong";
  }

  return "veryStrong";
}

export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  const rules = evaluatePasswordRules(password);
  const score = getPasswordScore(rules, password.length);

  return {
    rules,
    score,
    level: getPasswordStrengthFromScore(score),
    isValid: isPasswordValid(rules),
  };
}
