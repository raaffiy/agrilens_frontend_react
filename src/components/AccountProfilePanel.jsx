import { useState } from 'react';
import { User, Lock, ShieldCheck, Save, KeyRound } from 'lucide-react';
import { useApp } from '../context/useApp';
import { apiFetch } from '../services/api';
import {
  BTN_PRIMARY,
  BTN_SECONDARY,
  CARD_CLASS,
  DashboardModal,
  INPUT_CLASS,
  LABEL_CLASS,
  StatusBadge,
} from './dashboard/DashboardUI';

export const ChangePasswordModal = ({ onClose }) => {
  const { showToast } = useApp();
  const [passForm, setPassForm] = useState({ old_password: '', new_password: '', confirm_password: '' });
  const [passError, setPassError] = useState('');
  const [passSaving, setPassSaving] = useState(false);

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setPassError('');
    if (passForm.new_password.length < 8) {
      setPassError('Password baru minimal 8 karakter.');
      return;
    }
    if (passForm.new_password !== passForm.confirm_password) {
      setPassError('Konfirmasi password tidak cocok.');
      return;
    }
    setPassSaving(true);
    try {
      await apiFetch('/api/update-password', {
        method: 'POST',
        body: JSON.stringify({
          old_password: passForm.old_password,
          new_password: passForm.new_password,
        }),
      });
      setPassForm({ old_password: '', new_password: '', confirm_password: '' });
      showToast('Password berhasil diperbarui!', 'success');
      onClose();
    } catch (err) {
      setPassError(err.message);
    } finally {
      setPassSaving(false);
    }
  };

  return (
    <DashboardModal
      title="Ganti Password"
      subtitle="Masukkan password lama dan buat password baru minimal 8 karakter"
      onClose={onClose}
      maxWidth="max-w-md"
    >
      <form onSubmit={handleUpdatePassword} className="space-y-4">
        <div>
          <label className={LABEL_CLASS}>Password Lama</label>
          <input
            type="password"
            required
            value={passForm.old_password}
            onChange={(e) => setPassForm({ ...passForm, old_password: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Password Baru (min. 8 karakter)</label>
          <input
            type="password"
            required
            value={passForm.new_password}
            onChange={(e) => setPassForm({ ...passForm, new_password: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Konfirmasi Password Baru</label>
          <input
            type="password"
            required
            value={passForm.confirm_password}
            onChange={(e) => setPassForm({ ...passForm, confirm_password: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>

        {passError && (
          <p className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3">
            {passError}
          </p>
        )}

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className={`flex-1 ${BTN_SECONDARY}`}>
            Batal
          </button>
          <button type="submit" disabled={passSaving} className={`flex-1 ${BTN_PRIMARY}`}>
            <KeyRound className="w-4 h-4" />
            {passSaving ? 'Menyimpan...' : 'Simpan'}
          </button>
        </div>
      </form>
    </DashboardModal>
  );
};

const AccountProfilePanel = () => {
  const { user, updateUser, showToast } = useApp();
  const [nama, setNama] = useState(user?.nama || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);
  const [showPassModal, setShowPassModal] = useState(false);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiFetch('/api/update-profile', {
        method: 'POST',
        body: JSON.stringify({ nama, phone }),
      });
      if (res.user) {
        updateUser(res.user);
      }
      showToast('Profil akun berhasil diperbarui!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className={`lg:col-span-4 ${CARD_CLASS} p-7 flex flex-col items-center justify-center text-center`}>
        <div className="w-24 h-24 rounded-2xl bg-[#DCEBDD] text-[#246B45] flex items-center justify-center text-4xl font-bold mb-4">
          {user?.nama?.charAt(0)?.toUpperCase() || 'U'}
        </div>
        <h3 className="text-lg font-bold text-[#1D2922]">{user?.nama}</h3>
        <p className="text-xs text-[#78847B] mt-1">{user?.email}</p>
        <StatusBadge tone="green" className="mt-4 uppercase tracking-wider">
          <ShieldCheck className="w-3.5 h-3.5" />
          Role: {user?.role}
        </StatusBadge>
      </div>

      <div className={`lg:col-span-8 ${CARD_CLASS} p-6 sm:p-7`}>
        <div className="flex items-center gap-2.5 mb-6 pb-4 border-b border-[#E7ECE7]">
          <div className="w-9 h-9 rounded-xl bg-[#DCEBDD] text-[#246B45] flex items-center justify-center">
            <User className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-base font-bold text-[#1D2922]">Informasi Akun & Keamanan</h4>
            <p className="text-xs text-[#78847B]">Perbarui nama lengkap, nomor HP, atau kata sandi akun</p>
          </div>
        </div>

        <form onSubmit={handleUpdateProfile} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={LABEL_CLASS}>Nama Lengkap</label>
              <input
                type="text"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                required
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className={LABEL_CLASS}>Nomor HP</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0812xxxxxxxx"
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div>
            <label className={LABEL_CLASS}>Email (Tetap)</label>
            <input
              type="text"
              value={user?.email || ''}
              disabled
              className="w-full bg-[#F7F9F5] border border-[#E7ECE7] rounded-xl px-3.5 py-2.5 text-sm text-[#78847B] cursor-not-allowed"
            />
          </div>

          <div className="pt-4 border-t border-[#E7ECE7] flex flex-col sm:flex-row gap-3">
            <button type="submit" disabled={saving} className={BTN_PRIMARY}>
              <Save className="w-4 h-4" />
              {saving ? 'Menyimpan...' : 'Simpan Profil'}
            </button>
            <button type="button" onClick={() => setShowPassModal(true)} className={BTN_SECONDARY}>
              <Lock className="w-4 h-4 text-amber-600" />
              Ganti Password
            </button>
          </div>
        </form>
      </div>

      {showPassModal && <ChangePasswordModal onClose={() => setShowPassModal(false)} />}
    </div>
  );
};

export default AccountProfilePanel;
