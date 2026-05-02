import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, Pressable, StyleSheet, ScrollView,
  TextInput, Modal, ActivityIndicator, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, SIZES, SHADOWS } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { userAPI } from '../services/api';

const BRANCH_OPTIONS = ['CS', 'IT', 'ECE', 'EE', 'ME', 'CE', 'Engineering', 'Commerce', 'BBA', 'MBA', 'Law', 'Arts', 'Science', 'Medical', 'Pharmacy', 'Design', 'Architecture', 'Agriculture', 'Journalism', 'Other'];
const INTEREST_OPTIONS = ['Technology', 'AI', 'Internships', 'Startups', 'Exams', 'Finance', 'Career', 'Education', 'Coding', 'Data Science', 'Cybersecurity', 'Blockchain', 'Marketing', 'Research', 'Design', 'Health', 'Cloud', 'Mobile Dev', 'IoT', 'ML', 'Robotics', 'Gaming', 'Social Media', 'Public Speaking'];
const GOAL_OPTIONS = ['Placement', 'Higher Studies', 'Freelancing', 'Startup', 'Upskilling', 'Government Job', 'Abroad', 'Research', 'Creative', 'Side Hustle'];

const SettingsScreen = () => {
  const { user, logout, updateUser } = useAuth();
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [showDeleteAccount, setShowDeleteAccount] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editField, setEditField] = useState('');
  const [editValue, setEditValue] = useState('');
  const [selectedItems, setSelectedItems] = useState([]);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [deletePassword, setDeletePassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showDeletePw, setShowDeletePw] = useState(false);

  const openEditModal = (field) => {
    setEditField(field);
    if (field === 'name') setEditValue(user?.name || '');
    else if (field === 'branch') setSelectedItems(user?.branch ? [user.branch] : []);
    else if (field === 'interests') setSelectedItems([...(user?.interests || [])]);
    else if (field === 'goals') setSelectedItems([...(user?.goals || [])]);
    setShowEditModal(true);
  };

  const handleSaveEdit = async () => {
    setLoading(true);
    try {
      const data = {};
      if (editField === 'name') data.name = editValue.trim();
      else if (editField === 'branch') data.branch = selectedItems[0] || '';
      else if (editField === 'interests') data.interests = selectedItems;
      else if (editField === 'goals') data.goals = selectedItems;
      await updateUser(data);
      setShowEditModal(false);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const toggleItem = (item) => {
    setSelectedItems(prev =>
      prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]
    );
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) return;
    if (newPassword.length < 6 || newPassword !== confirmPassword) return;
    setLoading(true);
    try {
      await userAPI.changePassword({ currentPassword, newPassword });
      setShowChangePassword(false);
      setCurrentPassword(''); setNewPassword(''); setConfirmPassword('');
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleDeleteAccount = async () => {
    if (!deletePassword) return;
    setLoading(true);
    try {
      await userAPI.deleteAccount({ password: deletePassword });
      logout();
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const getEditTitle = () => {
    const map = { name: 'Edit Name', branch: 'Edit Branch', interests: 'Edit Interests', goals: 'Edit Goals' };
    return map[editField] || 'Edit';
  };

  const getOptions = () => {
    if (editField === 'branch') return BRANCH_OPTIONS;
    if (editField === 'interests') return INTEREST_OPTIONS;
    return GOAL_OPTIONS;
  };
  const isSelectionBased = editField === 'interests' || editField === 'goals' || editField === 'branch';

  const toggleBranch = (item) => {
    // Single-select for branch
    setSelectedItems([item]);
  };

  return (
    <View style={styles.container}>
      {/* Clean white header */}
      <View style={styles.header}>
        <View style={styles.profileSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user?.name?.charAt(0)?.toUpperCase() || 'S'}</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{user?.name || 'Student'}</Text>
            <Text style={styles.profileEmail}>{user?.email || ''}</Text>
          </View>
        </View>
        <View style={styles.badgesRow}>
          {user?.branch ? (
            <View style={styles.badge}>
              <Ionicons name="school-outline" size={14} color={COLORS.primary} />
              <Text style={styles.badgeText}>{user.branch}</Text>
            </View>
          ) : null}
          {user?.interests?.length > 0 ? (
            <View style={styles.badge}>
              <Ionicons name="heart-outline" size={14} color={COLORS.primary} />
              <Text style={styles.badgeText}>{user.interests.length} Interests</Text>
            </View>
          ) : null}
        </View>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.sectionLabel}>Account</Text>
        <View style={styles.settingsCard}>
          <EditableItem icon="person-outline" label="Full Name" value={user?.name || ''} onPress={() => openEditModal('name')} />
          <View style={styles.divider} />
          <SettingsItem icon="mail-outline" label="Email" value={user?.email || ''} />
          <View style={styles.divider} />
          <EditableItem icon="school-outline" label="Branch" value={user?.branch || 'Not set'} onPress={() => openEditModal('branch')} />
          <View style={styles.divider} />
          <EditableItem icon="heart-outline" label="Interests" value={user?.interests?.join(', ') || 'Not set'} onPress={() => openEditModal('interests')} />
          <View style={styles.divider} />
          <EditableItem icon="flag-outline" label="Goals" value={user?.goals?.join(', ') || 'Not set'} onPress={() => openEditModal('goals')} />
        </View>

        <Text style={styles.sectionLabel}>Security</Text>
        <View style={styles.settingsCard}>
          <Pressable style={({ hovered }) => [styles.settingsRow, hovered && styles.rowHover]} onPress={() => setShowChangePassword(true)}>
            <View style={styles.settingsLeft}>
              <View style={[styles.iconBg, { backgroundColor: '#EBF5FF' }]}><Ionicons name="key-outline" size={18} color={COLORS.primary} /></View>
              <Text style={styles.settingsLabel}>Change Password</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textLight} />
          </Pressable>
          <View style={styles.divider} />
          <Pressable style={({ hovered }) => [styles.settingsRow, hovered && styles.rowHover]} onPress={() => setShowDeleteAccount(true)}>
            <View style={styles.settingsLeft}>
              <View style={[styles.iconBg, { backgroundColor: '#FEE2E2' }]}><Ionicons name="trash-outline" size={18} color={COLORS.error} /></View>
              <Text style={[styles.settingsLabel, { color: COLORS.error }]}>Delete Account</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textLight} />
          </Pressable>
        </View>

        <Pressable style={({ hovered }) => [styles.logoutButton, hovered && styles.logoutHover]} onPress={() => setShowLogoutModal(true)}>
          <Ionicons name="log-out-outline" size={20} color={COLORS.error} style={{ marginRight: 8 }} />
          <Text style={styles.logoutText}>Logout</Text>
        </Pressable>
      </ScrollView>

      {/* Edit Modal */}
      <Modal visible={showEditModal} transparent animationType="fade" onRequestClose={() => setShowEditModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{getEditTitle()}</Text>
              <TouchableOpacity onPress={() => setShowEditModal(false)} style={styles.modalClose}>
                <Ionicons name="close" size={24} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>
            {isSelectionBased ? (
              <ScrollView style={{ maxHeight: 300 }} showsVerticalScrollIndicator={true} nestedScrollEnabled={true}>
                <View style={styles.chipsContainer}>
                  {getOptions().map(item => (
                    <Pressable key={item} style={({ hovered }) => [styles.chip, selectedItems.includes(item) && styles.chipSelected, hovered && !selectedItems.includes(item) && styles.chipHover]} onPress={() => editField === 'branch' ? toggleBranch(item) : toggleItem(item)}>
                      <Text style={[styles.chipText, selectedItems.includes(item) && styles.chipTextSelected]}>{item}</Text>
                    </Pressable>
                  ))}
                </View>
              </ScrollView>
            ) : (
              <View style={styles.modalInputGroup}>
                <View style={styles.modalInputWrapper}>
                  <TextInput style={styles.modalInput} placeholder={`Enter ${editField}`} placeholderTextColor={COLORS.textLight} value={editValue} onChangeText={setEditValue} autoFocus />
                </View>
              </View>
            )}
            <TouchableOpacity style={styles.modalButton} onPress={handleSaveEdit} disabled={loading} activeOpacity={0.8}>
              <LinearGradient colors={[COLORS.primary, COLORS.primaryDark]} style={styles.modalButtonGradient}>
                {loading ? <ActivityIndicator color={COLORS.white} size="small" /> : <Text style={styles.modalButtonText}>Save Changes</Text>}
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Logout Modal */}
      <Modal visible={showLogoutModal} transparent animationType="fade" onRequestClose={() => setShowLogoutModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Logout</Text>
              <TouchableOpacity onPress={() => setShowLogoutModal(false)} style={styles.modalClose}>
                <Ionicons name="close" size={24} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>
            <Text style={styles.logoutConfirmText}>Are you sure you want to logout?</Text>
            <View style={styles.logoutActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowLogoutModal(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmLogoutBtn} onPress={() => { setShowLogoutModal(false); logout(); }}>
                <Text style={styles.confirmLogoutText}>Logout</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Change Password Modal */}
      <Modal visible={showChangePassword} transparent animationType="fade" onRequestClose={() => setShowChangePassword(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Change Password</Text>
              <TouchableOpacity onPress={() => setShowChangePassword(false)} style={styles.modalClose}>
                <Ionicons name="close" size={24} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>
            {[{ label: 'Current Password', val: currentPassword, set: setCurrentPassword, show: showCurrentPw, toggle: () => setShowCurrentPw(!showCurrentPw) },
              { label: 'New Password', val: newPassword, set: setNewPassword, show: showNewPw, toggle: () => setShowNewPw(!showNewPw) },
              { label: 'Confirm New Password', val: confirmPassword, set: setConfirmPassword, show: false, toggle: null }
            ].map((f, i) => (
              <View key={i} style={styles.modalInputGroup}>
                <Text style={styles.modalLabel}>{f.label}</Text>
                <View style={styles.modalInputWrapper}>
                  <TextInput style={styles.modalInput} placeholder={f.label} placeholderTextColor={COLORS.textLight} value={f.val} onChangeText={f.set} secureTextEntry={f.toggle ? !f.show : true} />
                  {f.toggle && <TouchableOpacity onPress={f.toggle}><Ionicons name={f.show ? 'eye-off-outline' : 'eye-outline'} size={20} color={COLORS.textLight} /></TouchableOpacity>}
                </View>
              </View>
            ))}
            <TouchableOpacity style={styles.modalButton} onPress={handleChangePassword} disabled={loading} activeOpacity={0.8}>
              <LinearGradient colors={[COLORS.primary, COLORS.primaryDark]} style={styles.modalButtonGradient}>
                {loading ? <ActivityIndicator color={COLORS.white} size="small" /> : <Text style={styles.modalButtonText}>Update Password</Text>}
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Delete Account Modal */}
      <Modal visible={showDeleteAccount} transparent animationType="fade" onRequestClose={() => setShowDeleteAccount(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: COLORS.error }]}>Delete Account</Text>
              <TouchableOpacity onPress={() => setShowDeleteAccount(false)} style={styles.modalClose}>
                <Ionicons name="close" size={24} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>
            <View style={styles.warningBox}>
              <Ionicons name="warning-outline" size={20} color={COLORS.error} style={{ marginRight: 10 }} />
              <Text style={styles.warningText}>This action is permanent. All your data will be deleted.</Text>
            </View>
            <View style={styles.modalInputGroup}>
              <Text style={styles.modalLabel}>Enter password to confirm</Text>
              <View style={styles.modalInputWrapper}>
                <TextInput style={styles.modalInput} placeholder="Enter password" placeholderTextColor={COLORS.textLight} value={deletePassword} onChangeText={setDeletePassword} secureTextEntry={!showDeletePw} />
                <TouchableOpacity onPress={() => setShowDeletePw(!showDeletePw)}><Ionicons name={showDeletePw ? 'eye-off-outline' : 'eye-outline'} size={20} color={COLORS.textLight} /></TouchableOpacity>
              </View>
            </View>
            <TouchableOpacity style={styles.deleteButton} onPress={handleDeleteAccount} disabled={loading} activeOpacity={0.8}>
              {loading ? <ActivityIndicator color={COLORS.white} size="small" /> : <Text style={styles.deleteButtonText}>Permanently Delete Account</Text>}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const SettingsItem = ({ icon, label, value }) => (
  <View style={styles.settingsRow}>
    <View style={styles.settingsLeft}>
      <View style={styles.iconBg}><Ionicons name={icon} size={18} color={COLORS.primary} /></View>
      <View><Text style={styles.settingsLabel}>{label}</Text><Text style={styles.settingsValue} numberOfLines={1}>{value}</Text></View>
    </View>
  </View>
);

const EditableItem = ({ icon, label, value, onPress }) => (
  <Pressable style={({ hovered }) => [styles.settingsRow, hovered && styles.rowHover]} onPress={onPress}>
    <View style={styles.settingsLeft}>
      <View style={styles.iconBg}><Ionicons name={icon} size={18} color={COLORS.primary} /></View>
      <View><Text style={styles.settingsLabel}>{label}</Text><Text style={styles.settingsValue} numberOfLines={1}>{value}</Text></View>
    </View>
    <Ionicons name="chevron-forward" size={18} color={COLORS.textLight} />
  </Pressable>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    paddingTop: 56, paddingBottom: 20, paddingHorizontal: SIZES.screenPadding,
    backgroundColor: COLORS.white, borderBottomLeftRadius: 24, borderBottomRightRadius: 24, ...SHADOWS.small,
  },
  profileSection: { flexDirection: 'row', alignItems: 'center' },
  avatar: {
    width: 56, height: 56, borderRadius: 16, backgroundColor: COLORS.primarySoft,
    justifyContent: 'center', alignItems: 'center', marginRight: 14,
  },
  avatarText: { fontSize: SIZES.h2, ...FONTS.bold, color: COLORS.primary },
  profileInfo: { flex: 1 },
  profileName: { fontSize: SIZES.h3, ...FONTS.bold, color: COLORS.text },
  profileEmail: { fontSize: SIZES.bodySmall, ...FONTS.regular, color: COLORS.textSecondary, marginTop: 2 },
  badgesRow: { flexDirection: 'row', marginTop: 14, gap: 8 },
  badge: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: SIZES.radiusFull,
  },
  badgeText: { fontSize: SIZES.caption, ...FONTS.medium, color: COLORS.primary, marginLeft: 6 },
  scrollView: { flex: 1 },
  scrollContent: { padding: SIZES.screenPadding, paddingTop: 20, paddingBottom: 120 },
  sectionLabel: {
    fontSize: SIZES.bodySmall, ...FONTS.semiBold, color: COLORS.textSecondary,
    marginBottom: 10, marginTop: 8, textTransform: 'uppercase', letterSpacing: 0.5,
  },
  settingsCard: { backgroundColor: COLORS.white, borderRadius: SIZES.radius, marginBottom: 20, ...SHADOWS.small },
  settingsRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16,
    ...(Platform.OS === 'web' ? { transition: 'background-color 0.15s ease', cursor: 'pointer' } : {}),
  },
  rowHover: { backgroundColor: COLORS.primarySoft + '40' },
  settingsLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  iconBg: {
    width: 36, height: 36, borderRadius: 10, backgroundColor: COLORS.primarySoft,
    justifyContent: 'center', alignItems: 'center', marginRight: 12,
  },
  settingsLabel: { fontSize: SIZES.bodySmall, ...FONTS.semiBold, color: COLORS.text },
  settingsValue: { fontSize: SIZES.caption, ...FONTS.regular, color: COLORS.textSecondary, marginTop: 2, maxWidth: 200 },
  divider: { height: 1, backgroundColor: COLORS.divider, marginHorizontal: 16 },
  logoutButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: COLORS.white, borderRadius: SIZES.radius, paddingVertical: 16,
    borderWidth: 1, borderColor: '#FEE2E2', ...SHADOWS.small,
    ...(Platform.OS === 'web' ? { transition: 'all 0.2s ease', cursor: 'pointer' } : {}),
  },
  logoutHover: { backgroundColor: '#FEF2F2', borderColor: COLORS.error, transform: [{ scale: 1.01 }] },
  logoutText: { fontSize: SIZES.body, ...FONTS.semiBold, color: COLORS.error },
  logoutConfirmText: { fontSize: SIZES.body, ...FONTS.regular, color: COLORS.textSecondary, marginBottom: 20, textAlign: 'center' },
  logoutActions: { flexDirection: 'row', gap: 12 },
  cancelBtn: {
    flex: 1, paddingVertical: 14, borderRadius: SIZES.radius, backgroundColor: COLORS.background,
    alignItems: 'center',
  },
  cancelBtnText: { fontSize: SIZES.body, ...FONTS.semiBold, color: COLORS.textSecondary },
  confirmLogoutBtn: {
    flex: 1, paddingVertical: 14, borderRadius: SIZES.radius, backgroundColor: COLORS.error,
    alignItems: 'center',
  },
  confirmLogoutText: { fontSize: SIZES.body, ...FONTS.semiBold, color: COLORS.white },
  // Chips
  chipsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  chip: {
    paddingHorizontal: 16, paddingVertical: 10, borderRadius: SIZES.radiusFull,
    backgroundColor: COLORS.background, borderWidth: 1.5, borderColor: COLORS.border,
    ...(Platform.OS === 'web' ? { transition: 'all 0.15s ease', cursor: 'pointer' } : {}),
  },
  chipSelected: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipHover: { backgroundColor: COLORS.primarySoft, borderColor: COLORS.primary + '60' },
  chipText: { fontSize: SIZES.bodySmall, ...FONTS.medium, color: COLORS.textSecondary },
  chipTextSelected: { color: COLORS.white, ...FONTS.semiBold },
  // Modal
  modalOverlay: { flex: 1, backgroundColor: COLORS.overlay, justifyContent: 'center', alignItems: 'center', padding: SIZES.screenPadding },
  modalContent: { backgroundColor: COLORS.white, borderRadius: SIZES.radiusMd, padding: 24, width: '100%', maxWidth: 400 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: SIZES.h3, ...FONTS.bold, color: COLORS.text },
  modalClose: { padding: 4 },
  modalInputGroup: { marginBottom: 16 },
  modalLabel: { fontSize: SIZES.bodySmall, ...FONTS.semiBold, color: COLORS.text, marginBottom: 8 },
  modalInputWrapper: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.inputBg,
    borderRadius: SIZES.radius, borderWidth: 1, borderColor: COLORS.inputBorder, paddingHorizontal: 14, height: 48,
  },
  modalInput: { flex: 1, fontSize: SIZES.bodySmall, color: COLORS.text, ...FONTS.regular, outlineStyle: 'none' },
  modalButton: { marginTop: 8, borderRadius: SIZES.radius, overflow: 'hidden' },
  modalButtonGradient: { paddingVertical: 14, borderRadius: SIZES.radius, alignItems: 'center' },
  modalButtonText: { fontSize: SIZES.body, ...FONTS.semiBold, color: COLORS.white },
  warningBox: {
    flexDirection: 'row', alignItems: 'flex-start', backgroundColor: '#FEF2F2',
    borderRadius: SIZES.radiusSm, padding: 14, marginBottom: 16,
  },
  warningText: { flex: 1, fontSize: SIZES.bodySmall, ...FONTS.regular, color: COLORS.error, lineHeight: 20 },
  deleteButton: { marginTop: 8, backgroundColor: COLORS.error, borderRadius: SIZES.radius, paddingVertical: 14, alignItems: 'center' },
  deleteButtonText: { fontSize: SIZES.body, ...FONTS.semiBold, color: COLORS.white },
});

export default SettingsScreen;
