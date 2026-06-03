import AuthForm from "@/components/auth/AuthForm";

export const metadata = {
  title: `Join ${process.env.NEXT_PUBLIC_WEB_NAME} as Healthcare Provider`,
  description: `Register as a healthcare provider on ${process.env.NEXT_PUBLIC_WEB_NAME} to offer online consultations.`,
};


export default function DoctorSignUpPage() {
  return  <AuthForm type='signup' userRole='doctor'/>
}