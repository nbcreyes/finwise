import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { User, Lock, Save, Eye, EyeOff } from 'lucide-react';
import Layout from '../components/layout/Layout';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import api from '../api/axios';
import { fetchMe } from '../store/slices/authSlice';
import styles from './Profile.module.css';

const Profile = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);

  const [profile, setProfile] = useState({
    name: user?.name || '',
    email: user?.email || '',
  });

  const [passwords, setPasswords] = useState({
    current: '',
    newPass: '',
    confirm: '',
  });

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState(null);
  const [passSaving, setPassSaving] = useState(false);
  const [passMsg, setPassMsg] = useState(null);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileMsg(null);
    try {
      await api.patch('/auth/preferences', {
        name: profile.name,
        email: profile.email,
      });
      dispatch(fetchMe());
      setProfileMsg({ type: 'success', text: 'Profile updated successfully.' });
    } catch {
      setProfileMsg({ type: 'error', text: 'Failed to update profile.' });
    }
    setProfileSaving(false);
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    setPassMsg(null);

    if (passwords.newPass.length < 8) {
      return setPassMsg({ type: 'error', text: 'New password must be at least 8 characters.' });
    }
    if (passwords.newPass !== passwords.confirm) {
      return setPassMsg({ type: 'error', text: 'Passwords do not match.' });
    }

    setPassSaving(true);
    try {
      await api.patch('/auth/password', {
        currentPassword: passwords.current,
        newPassword: passwords.newPass,
      });
      setPasswords({ current: '', newPass: '', confirm: '' });
      setPassMsg({ type: 'success', text: 'Password changed successfully.' });
    } catch (err) {
      setPassMsg({
        type: 'error',
        text: typeof err === 'string' ? err : 'Failed to change password.',
      });
    }
    setPassSaving(false);
  };

  return (
    <Layout title="Profile">
      <div className={styles.wrapper}>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionIcon}>
              <User size={18} />
            </div>
            <div>
              <h2 className={styles.sectionTitle}>Personal Information</h2>
              <p className={styles.sectionSub}>Update your name and email address</p>
            </div>
          </div>

          <form onSubmit={handleProfileSave} className={styles.form}>
            <div className={styles.avatar}>
              {user?.name?.charAt(0).toUpperCase()}
            </div>

            <div className={styles.grid}>
              <Input
                label="Full Name"
                value={profile.name}
                onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
                required
              />
              <Input
                label="Email Address"
                type="email"
                value={profile.email}
                onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))}
                required
              />
            </div>

            {profileMsg && (
              <p className={profileMsg.type === 'success' ? styles.success : styles.error}>
                {profileMsg.text}
              </p>
            )}

            <div className={styles.actions}>
              <Button type="submit" loading={profileSaving}>
                <Save size={15} />Save Changes
              </Button>
            </div>
          </form>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionIcon}>
              <Lock size={18} />
            </div>
            <div>
              <h2 className={styles.sectionTitle}>Change Password</h2>
              <p className={styles.sectionSub}>Keep your account secure with a strong password</p>
            </div>
          </div>

          <form onSubmit={handlePasswordSave} className={styles.form}>
            <Input
              label="Current Password"
              type={showCurrent ? 'text' : 'password'}
              value={passwords.current}
              onChange={(e) => setPasswords((p) => ({ ...p, current: e.target.value }))}
              suffix={
                <button
                  type="button"
                  onClick={() => setShowCurrent((v) => !v)}
                  className={styles.eyeBtn}
                >
                  {showCurrent ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              }
              required
            />

            <div className={styles.grid}>
              <Input
                label="New Password"
                type={showNew ? 'text' : 'password'}
                value={passwords.newPass}
                onChange={(e) => setPasswords((p) => ({ ...p, newPass: e.target.value }))}
                hint="Minimum 8 characters"
                suffix={
                  <button
                    type="button"
                    onClick={() => setShowNew((v) => !v)}
                    className={styles.eyeBtn}
                  >
                    {showNew ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                }
                required
              />
              <Input
                label="Confirm New Password"
                type="password"
                value={passwords.confirm}
                onChange={(e) => setPasswords((p) => ({ ...p, confirm: e.target.value }))}
                required
              />
            </div>

            {passMsg && (
              <p className={passMsg.type === 'success' ? styles.success : styles.error}>
                {passMsg.text}
              </p>
            )}

            <div className={styles.actions}>
              <Button type="submit" loading={passSaving}>
                <Lock size={15} />Change Password
              </Button>
            </div>
          </form>
        </section>

      </div>
    </Layout>
  );
};

export default Profile;