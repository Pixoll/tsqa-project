import type { JSX } from "react";
import ProfileForm from "../components/profile/ProfileForm";
import Layout from "../components/ui/Layout";

export default function ProfilePage(): JSX.Element {
  return (
    <Layout>
      <div className="px-4 py-6 sm:px-0">
        <ProfileForm/>
      </div>
    </Layout>
  );
}
