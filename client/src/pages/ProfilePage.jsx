import { useState } from 'react';
import { motion } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import {
  HiOutlineUser,
  HiOutlineEnvelope,
  HiOutlineLockClosed,
  HiOutlineCalendarDays,
  HiOutlinePencilSquare,
} from 'react-icons/hi2';
import api from '../services/api.js';
import { updateProfile } from '../redux/slices/authSlice.js';
import Input from '../components/ui/Input.jsx';
import Button from '../components/ui/Button.jsx';
import { staggerContainer, staggerItem } from '../animations/pageTransitions.js';

const ProfilePage = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const [editing, setEditing] = useState(false);
  const [profileData, setProfileData] = useState({ name: user?.name || '', email: user?.email || '' });
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [savingPassword, setSavingPassword] = useState(false);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!profileData.name.trim()) { toast.error('Name is required'); return; }
    setSavingProfile(true);
    try {
      await dispatch(updateProfile({ name: profileData.name })).unwrap();
      toast.success('Profile updated');
      setEditing(false);
    } catch (err) { toast.error(err || 'Failed to update profile'); }
    finally { setSavingProfile(false); }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!passwordData.currentPassword || !passwordData.newPassword) {
      toast.error('Fill all password fields'); return;
    }
    if (passwordData.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters'); return;
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('Passwords do not match'); return;
    }
    setSavingPassword(true);
    try {
      await api.put('/profile/change-password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });
      toast.success('Password changed successfully! 🔐');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to change password'); }
    finally { setSavingPassword(false); }
  };

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
    : 'N/A';

  return (
    <motion.div variants={staggerContainer} initial="initial" animate="animate" className="space-y-6 max-w-4xl">
      {/* Header */}
      <motion.div variants={staggerItem}>
        <h1 className="text-2xl md:text-3xl font-display font-bold" style={{ color: 'var(--text-primary)' }}>Profile</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-tertiary)' }}>Manage your personal information</p>
      </motion.div>

      {/* Profile Card */}
      <motion.div variants={staggerItem} className="glass-card p-6 relative overflow-hidden">
        {/* Background accent */}
        <div className="absolute top-0 left-0 right-0 h-24 rounded-t-2xl"
          style={{ background: 'linear-gradient(135deg, #C5F36B, #8FB938, #59791D)' }} />

        <div className="relative pt-12">
          {/* Avatar */}
          <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 mb-6">
            <div className="w-20 h-20 rounded-2xl bg-primary-500 flex items-center justify-center shadow-lg shadow-primary-500/20 border-4"
              style={{ borderColor: 'var(--bg-card)' }}>
              {user?.avatar ? (
                <img src={user.avatar} alt={user.name} className="w-full h-full rounded-2xl object-cover" />
              ) : (
                <span className="text-dark-950 font-bold text-3xl font-display">
                  {user?.name?.[0]?.toUpperCase() || 'V'}
                </span>
              )}
            </div>
            <div className="text-center sm:text-left">
              <h2 className="text-xl font-display font-bold" style={{ color: 'var(--text-primary)' }}>{user?.name}</h2>
              <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>{user?.email}</p>
              <div className="flex items-center gap-1 mt-1 justify-center sm:justify-start">
                <HiOutlineCalendarDays className="w-3.5 h-3.5" style={{ color: 'var(--text-tertiary)' }} />
                <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>Member since {memberSince}</span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Edit Profile */}
      <motion.div variants={staggerItem} className="glass-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-display font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <HiOutlineUser className="w-5 h-5" style={{ color: '#8FB938' }} />
            Personal Information
          </h2>
          {!editing && (
            <Button variant="ghost" size="sm" icon={HiOutlinePencilSquare} onClick={() => setEditing(true)}>
              Edit
            </Button>
          )}
        </div>

        {editing ? (
          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <Input label="Full Name" value={profileData.name} icon={HiOutlineUser}
              onChange={(e) => setProfileData(p => ({ ...p, name: e.target.value }))} />
            <Input label="Email Address" value={profileData.email} icon={HiOutlineEnvelope} disabled
              containerClassName="opacity-60" />
            <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>Email cannot be changed for security reasons.</p>
            <div className="flex gap-3 pt-2">
              <Button type="button" variant="secondary" onClick={() => { setEditing(false); setProfileData({ name: user?.name || '', email: user?.email || '' }); }}>
                Cancel
              </Button>
              <Button type="submit" isLoading={savingProfile}>Save Changes</Button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="text-xs font-medium mb-1 block" style={{ color: 'var(--text-tertiary)' }}>Full Name</label>
              <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{user?.name}</p>
            </div>
            <div>
              <label className="text-xs font-medium mb-1 block" style={{ color: 'var(--text-tertiary)' }}>Email Address</label>
              <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{user?.email}</p>
            </div>
            <div>
              <label className="text-xs font-medium mb-1 block" style={{ color: 'var(--text-tertiary)' }}>Currency</label>
              <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{user?.currency || 'INR'}</p>
            </div>
          </div>
        )}
      </motion.div>

      {/* Change Password */}
      <motion.div variants={staggerItem} className="glass-card p-6">
        <h2 className="text-base font-display font-bold mb-4 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
          <HiOutlineLockClosed className="w-5 h-5" style={{ color: '#f59e0b' }} />
          Change Password
        </h2>
        <form onSubmit={handleChangePassword} className="space-y-4">
          <Input label="Current Password" type="password" placeholder="Enter current password"
            value={passwordData.currentPassword} icon={HiOutlineLockClosed}
            onChange={(e) => setPasswordData(p => ({ ...p, currentPassword: e.target.value }))} />
          <Input label="New Password" type="password" placeholder="Enter new password (min 6 chars)"
            value={passwordData.newPassword} icon={HiOutlineLockClosed}
            onChange={(e) => setPasswordData(p => ({ ...p, newPassword: e.target.value }))} />
          <Input label="Confirm New Password" type="password" placeholder="Confirm new password"
            value={passwordData.confirmPassword} icon={HiOutlineLockClosed}
            onChange={(e) => setPasswordData(p => ({ ...p, confirmPassword: e.target.value }))} />
          <Button type="submit" isLoading={savingPassword}>Update Password</Button>
        </form>
      </motion.div>
    </motion.div>
  );
};

export default ProfilePage;
