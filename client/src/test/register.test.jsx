import { registerSchema } from '../pages/public/Register';
const base = { name: 'Asha Rao', email: 'asha@example.com', phone: '', password: 'Secret123', confirmPassword: 'Secret123' };
describe('registerSchema', () => {
  it('accepts valid input', () => expect(registerSchema.safeParse(base).success).toBe(true));
  it('rejects mismatched passwords', () => { const r = registerSchema.safeParse({ ...base, confirmPassword: 'nope' }); expect(r.error.issues[0].message).toBe('Passwords do not match'); });
  it('rejects weak passwords and bad emails', () => {
    expect(registerSchema.safeParse({ ...base, password: 'abcdefgh', confirmPassword: 'abcdefgh' }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, email: 'x' }).success).toBe(false);
  });
});
