import DashboardLayout from '../../components/DashboardLayout';
import AccountProfilePanel from '../../components/AccountProfilePanel';

const Profile = () => (
  <DashboardLayout title="Profil Admin" subtitle="Kelola informasi akun dan keamanan administrator">
    <AccountProfilePanel />
  </DashboardLayout>
);

export default Profile;
