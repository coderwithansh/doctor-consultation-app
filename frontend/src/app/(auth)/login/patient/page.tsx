import AuthForm from "@/components/auth/AuthForm";

export const metadata = {
  title: `Patient Login - ${process.env.NEXT_PUBLIC_WEB_NAME}`,
  description: `Sign in to your ${process.env.NEXT_PUBLIC_WEB_NAME} account to access healthcare consultations.`
};

export default function PatientLoginPage() {
  return  <AuthForm type='login' userRole='patient'/>
}