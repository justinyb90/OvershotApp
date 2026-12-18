/**
 * How players sign in. 'password' works with Supabase's built-in email settings (no emails sent, "Confirm email" off),
 * which is what we use while testing. 'code' (6-digit email code, the plan for launch, CLAUDE.md section 4) needs
 * custom SMTP so the email template can include the code. Set EXPO_PUBLIC_SIGN_IN_METHOD=code in .env to switch.
 */
export const SIGN_IN_METHOD: 'code' | 'password' =
  process.env.EXPO_PUBLIC_SIGN_IN_METHOD === 'code' ? 'code' : 'password';

export const looksLikeEmail = (s: string) => /^\S+@\S+\.\S+$/.test(s.trim());
