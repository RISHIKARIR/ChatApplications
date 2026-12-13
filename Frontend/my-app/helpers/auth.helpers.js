export function validateLoginForm(loginForm) {
  const newErrors = {};

  if (!loginForm.email.trim()) {
    newErrors.email = "Gamertag or email is required";
  }

  if (!loginForm.password) {
    newErrors.password = "Secret passcode cannot be empty";
  } else if (loginForm.password.length < 6) {
    newErrors.password = "Passcode must be at least 6 characters";
  }

  return newErrors;
}

export function validateSignupForm(signupForm) {
  const newErrors = {};

  if (!signupForm.name.trim()) {
    newErrors.name = "Gamertag is required";
  }

  if (!signupForm.email.trim()) {
    newErrors.email = "Player email is required";
  }

  if (!signupForm.password) {
    newErrors.password = "Passcode cannot be empty";
  } else if (signupForm.password.length < 8) {
    newErrors.password = "Passcode must be at least 8 characters";
  }

  if (!signupForm.confirmpassword) {
    newErrors.confirmpassword = "Confirm passcode is required";
  } else if (signupForm.password !== signupForm.confirmpassword) {
    newErrors.confirmpassword = "Passcodes do not match";
  }

  return newErrors;
}
