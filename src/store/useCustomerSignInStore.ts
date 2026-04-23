import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/** Customer OTP sign-in for this browser tab only (sessionStorage). */
interface CustomerSignInState {
  isSignedIn: boolean;
  mobileDigits: string;
  signedInAt: number | null;
  setSignedIn: (mobileDigits: string) => void;
  clearSignedIn: () => void;
}

export const useCustomerSignInStore = create<CustomerSignInState>()(
  persist(
    (set) => ({
      isSignedIn: false,
      mobileDigits: '',
      signedInAt: null,
      setSignedIn: (mobileDigits) =>
        set({
          isSignedIn: true,
          mobileDigits: mobileDigits.replace(/\D/g, '').slice(0, 10),
          signedInAt: Date.now(),
        }),
      clearSignedIn: () =>
        set({ isSignedIn: false, mobileDigits: '', signedInAt: null }),
    }),
    {
      name: 'kiosk-customer-signin',
      storage: createJSONStorage(() => sessionStorage),
      partialize: (s) => ({
        isSignedIn: s.isSignedIn,
        mobileDigits: s.mobileDigits,
        signedInAt: s.signedInAt,
      }),
    }
  )
);
