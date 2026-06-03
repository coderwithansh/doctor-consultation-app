import ProfilePage from "@/components/ProfilePage/ProfilePage";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: `Patient Profile | ${process.env.NEXT_PUBLIC_WEB_NAME}`,
  description: `View and manage your doctor profile in ${process.env.NEXT_PUBLIC_WEB_NAME} platform.`,
};

export default function Page() {
  return  <ProfilePage userType='patient'/>
}