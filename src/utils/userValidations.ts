// utils/validation.ts
export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function validatePassword(password: string): boolean {
  return password.length >= 6;
}

export function validatePhone(phone: string): boolean {
  return /^[0-9]{10}$/.test(phone.replace(/\s|-/g, ''));
}

export function validateNIC(nic: string): boolean {
  return nic.length >= 9 && nic.length <= 12;
}

export function validateRegister(data: any): string[] {
  const errors: string[] = [];
  
  if (!data.name || data.name.length < 2) errors.push('Name too short');
  if (!validateEmail(data.email)) errors.push('Invalid email');
  if (!validatePassword(data.password)) errors.push('Password too short');
  if (!validateNIC(data.nic)) errors.push('Invalid NIC');
  if (!validatePhone(data.phoneNumber)) errors.push('Invalid phone');
  if (!data.role) errors.push('Role required');
  
  return errors;
}