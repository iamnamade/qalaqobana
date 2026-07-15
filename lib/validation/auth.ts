export interface RegisterFormValues {
  confirmPassword: string;
  email: string;
  name: string;
  password: string;
  termsAccepted: boolean;
}

export interface LoginFormValues {
  email: string;
  password: string;
  rememberMe: boolean;
}

export type RegisterFieldName = keyof RegisterFormValues;
export type RegisterFormErrors = Partial<
  Record<RegisterFieldName, string | undefined>
>;
export type LoginFieldName = keyof LoginFormValues;
export type LoginFormErrors = Partial<Record<LoginFieldName, string | undefined>>;

export interface PasswordStrengthResult {
  label: "სუსტი" | "საშუალო" | "ძლიერი" | "ძალიან ძლიერი";
  percent: number;
  score: 0 | 1 | 2 | 3 | 4;
}

const namePattern = /^[\p{L}](?:[\p{L}\s'-]*[\p{L}])?$/u;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const letterPattern = /\p{L}/u;
const digitPattern = /\d/;
const specialCharacterPattern = /[^\p{L}\p{N}]/u;
const latinLowerCasePattern = /[a-z]/;
const latinUpperCasePattern = /[A-Z]/;

export const initialRegisterFormValues: RegisterFormValues = {
  confirmPassword: "",
  email: "",
  name: "",
  password: "",
  termsAccepted: false,
};

export const initialLoginFormValues: LoginFormValues = {
  email: "",
  password: "",
  rememberMe: true,
};

export function normalizeRegisterFormValues(
  values: RegisterFormValues,
): RegisterFormValues {
  return {
    ...values,
    email: values.email.trim(),
    name: values.name.trim(),
  };
}

export function normalizeLoginFormValues(
  values: LoginFormValues,
): LoginFormValues {
  return {
    ...values,
    email: values.email.trim(),
  };
}

export function validateRegisterField(
  field: RegisterFieldName,
  values: RegisterFormValues,
): string | undefined {
  const normalizedValues = normalizeRegisterFormValues(values);

  switch (field) {
    case "name": {
      if (!normalizedValues.name) {
        return "სახელი აუცილებელია";
      }

      if (normalizedValues.name.length < 2) {
        return "სახელი უნდა შეიცავდეს მინიმუმ 2 სიმბოლოს";
      }

      if (normalizedValues.name.length > 40) {
        return "სახელი არ უნდა აღემატებოდეს 40 სიმბოლოს";
      }

      if (!namePattern.test(normalizedValues.name)) {
        return "გამოიყენე მხოლოდ ასოები, გამოტოვება, დეფისი ან აპოსტროფი";
      }

      return undefined;
    }

    case "email": {
      if (!normalizedValues.email) {
        return "ელ. ფოსტა აუცილებელია";
      }

      if (!emailPattern.test(normalizedValues.email)) {
        return "შეიყვანე სწორი ელ. ფოსტის მისამართი";
      }

      return undefined;
    }

    case "password": {
      if (!values.password) {
        return "პაროლი აუცილებელია";
      }

      if (values.password.length < 8) {
        return "პაროლი უნდა შეიცავდეს მინიმუმ 8 სიმბოლოს";
      }

      if (!letterPattern.test(values.password) || !digitPattern.test(values.password)) {
        return "პაროლი უნდა შეიცავდეს მინიმუმ ერთ ასოს და ერთ ციფრს";
      }

      return undefined;
    }

    case "confirmPassword": {
      if (!values.confirmPassword) {
        return "პაროლის გამეორება აუცილებელია";
      }

      if (values.confirmPassword !== values.password) {
        return "პაროლები ერთმანეთს არ ემთხვევა";
      }

      return undefined;
    }

    case "termsAccepted": {
      if (!values.termsAccepted) {
        return "რეგისტრაციისთვის საჭიროა პირობებზე დათანხმება";
      }

      return undefined;
    }
  }
}

export function validateRegisterForm(
  values: RegisterFormValues,
): RegisterFormErrors {
  return {
    confirmPassword: validateRegisterField("confirmPassword", values),
    email: validateRegisterField("email", values),
    name: validateRegisterField("name", values),
    password: validateRegisterField("password", values),
    termsAccepted: validateRegisterField("termsAccepted", values),
  };
}

export function hasRegisterFormErrors(errors: RegisterFormErrors) {
  return Object.values(errors).some(Boolean);
}

export function getPasswordStrength(password: string): PasswordStrengthResult {
  if (!password) {
    return {
      label: "სუსტი",
      percent: 0,
      score: 0,
    };
  }

  let score = 0;

  if (password.length >= 8) {
    score += 1;
  }

  if (letterPattern.test(password) && digitPattern.test(password)) {
    score += 1;
  }

  const hasMixedLatinCase =
    latinLowerCasePattern.test(password) && latinUpperCasePattern.test(password);
  const hasSpecialCharacter = specialCharacterPattern.test(password);

  if (password.length >= 12 || hasSpecialCharacter || hasMixedLatinCase) {
    score += 1;
  }

  if (
    password.length >= 16 ||
    (hasSpecialCharacter &&
      hasMixedLatinCase &&
      digitPattern.test(password) &&
      password.length >= 10)
  ) {
    score += 1;
  }

  const safeScore = Math.max(1, Math.min(score, 4)) as 1 | 2 | 3 | 4;

  return {
    label:
      safeScore === 1
        ? "სუსტი"
        : safeScore === 2
          ? "საშუალო"
          : safeScore === 3
            ? "ძლიერი"
            : "ძალიან ძლიერი",
    percent: safeScore * 25,
    score: safeScore,
  };
}

export function validateLoginField(
  field: LoginFieldName,
  values: LoginFormValues,
): string | undefined {
  const normalizedValues = normalizeLoginFormValues(values);

  switch (field) {
    case "email": {
      if (!normalizedValues.email) {
        return "ელ. ფოსტა აუცილებელია";
      }

      if (!emailPattern.test(normalizedValues.email)) {
        return "შეიყვანე სწორი ელ. ფოსტის მისამართი";
      }

      return undefined;
    }

    case "password": {
      if (!values.password) {
        return "პაროლი აუცილებელია";
      }

      return undefined;
    }

    case "rememberMe": {
      return undefined;
    }
  }
}

export function validateLoginForm(values: LoginFormValues): LoginFormErrors {
  return {
    email: validateLoginField("email", values),
    password: validateLoginField("password", values),
  };
}

export function hasLoginFormErrors(errors: LoginFormErrors) {
  return Object.values(errors).some(Boolean);
}
