import AuthForm from "@/components/auth/AuthForm";

export const metadata = {
  title: `Doctor Login - ${process.env.NEXT_PUBLIC_WEB_NAME}`,
  description: `Healthcare provider sign in to ${process.env.NEXT_PUBLIC_WEB_NAME} platform. Manage your practice and consultations.`,
};


export default function DoctorLoginPage() {
  return  <AuthForm type='login' userRole='doctor'/>
}