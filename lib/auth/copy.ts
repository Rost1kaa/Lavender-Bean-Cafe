export type AuthLocale = "ka" | "en";

export function resolveAuthLocale(locale: unknown): AuthLocale {
  return locale === "en" ? "en" : "ka";
}

const copy = {
  ka: {
    captchaRequired: "გთხოვთ დაადასტუროთ, რომ არ ხართ რობოტი.",
    tooManyAttempts: "ძალიან ბევრი მცდელობაა. სცადეთ მოგვიანებით.",
    oauthCallbackFailed: "Google ავტორიზაცია ვერ შესრულდა. სცადეთ ხელახლა.",
    invalidJsonBody: "მოთხოვნის ფორმატი არასწორია.",
    invalidRequestBody: "მოთხოვნის მონაცემები არასწორია.",
    loginInvalidCredentials: "ელფოსტა ან პაროლი არასწორია.",
    loginUnexpectedError: "შესვლისას დაფიქსირდა შეცდომა.",
    registerUnexpectedError: "რეგისტრაციისას დაფიქსირდა შეცდომა.",
    registerEmailConfirmationSent: "გთხოვთ გადაამოწმოთ ელფოსტა და დაადასტუროთ ანგარიში.",
    resetPasswordRequestSuccess:
      "თუ ანგარიში არსებობს, პაროლის აღდგენის ბმული გამოგზავნილია ელფოსტაზე.",
    resetPasswordRequestError: "პაროლის აღდგენის მოთხოვნა ვერ შესრულდა.",
    passwordStrengthTitle: "პაროლის სიძლიერე",
    passwordWeak: "სუსტი",
    passwordMedium: "საშუალო",
    passwordStrong: "ძლიერი",
    passwordVeryStrong: "ძალიან ძლიერი",
    passwordRequirementsNotMet: "პაროლი უნდა აკმაყოფილებდეს ყველა მოთხოვნას.",
    passwordMinLength: "მინიმუმ 8 სიმბოლო",
    passwordUppercase: "ერთი დიდი ასო",
    passwordLowercase: "ერთი პატარა ასო",
    passwordNumber: "ერთი ციფრი",
    passwordSpecial: "ერთი სპეციალური სიმბოლო",
    googleContinue: "გაგრძელება Google-ით",
  },
  en: {
    captchaRequired: "Please confirm that you are not a robot.",
    tooManyAttempts: "Too many attempts. Please try again later.",
    oauthCallbackFailed: "Google authentication failed. Please try again.",
    invalidJsonBody: "Request body format is invalid.",
    invalidRequestBody: "Request payload is invalid.",
    loginInvalidCredentials: "Email or password is incorrect.",
    loginUnexpectedError: "An error occurred during login.",
    registerUnexpectedError: "An error occurred during registration.",
    registerEmailConfirmationSent: "Please check your email to confirm your account.",
    resetPasswordRequestSuccess:
      "If an account exists, a password reset link has been sent to your email.",
    resetPasswordRequestError: "Unable to process password reset request.",
    passwordStrengthTitle: "Password strength",
    passwordWeak: "Weak",
    passwordMedium: "Medium",
    passwordStrong: "Strong",
    passwordVeryStrong: "Very Strong",
    passwordRequirementsNotMet: "Password must satisfy all requirements.",
    passwordMinLength: "At least 8 characters",
    passwordUppercase: "At least one uppercase letter",
    passwordLowercase: "At least one lowercase letter",
    passwordNumber: "At least one number",
    passwordSpecial: "At least one special character",
    googleContinue: "Continue with Google",
  },
} as const;

export function getAuthCopy(locale: AuthLocale) {
  return copy[locale];
}
