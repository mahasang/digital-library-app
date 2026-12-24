import { AboutSection } from "@/components/account/AboutSection";
import { ChangePasswordModal } from "@/components/account/ChangePasswordModal";
import { EditProfileModal } from "@/components/account/EditProfileModal";
import { AppearanceRows } from "@/components/account/AppearanceRows";
import { createMenuStyles } from "@/components/account/menuStyles";
import { Button } from "@/components/ui/Button";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { FadeInView } from "@/components/ui/FadeInView";
import { radius, shadows, spacing, typography } from "@/constants/theme";
import { useT } from "@/contexts/LanguageContext";
import type { TranslationKey } from "@/constants/translations";
import { useSession } from "@/hooks/useSession";
import { useTheme } from "@/hooks/useTheme";
import { signOut } from "@/lib/auth";
import {
  clearPushToken,
  getNotificationPreferences,
  updateNotificationPreference,
} from "@/lib/notifications";
import { getMyProfile, uploadAvatar, UserProfile } from "@/lib/profile";
import { supabase } from "@/lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useMemo, useState } from "react";
import { Alert, ScrollView, StyleSheet, Switch, View } from "react-native";
import { Text } from "@/components/ui/Text";
import { PressableScale } from "@/components/ui/PressableScale";

// date_of_birth เก็บเป็น 'YYYY-MM-DD' string — แปลงผ่าน getFullYear/getMonth/getDate
// แทน toISOString()/new Date(string) ตรงๆ เพื่อไม่ให้เลื่อนวันจาก UTC conversion
function parseYMD(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}
function formatYMD(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

const ROLE_KEYS: Record<string, TranslationKey> = {
  guest: "role_guest",
  member: "role_member",
  staff: "role_staff",
  librarian: "role_librarian",
  admin: "role_admin",
  super_admin: "role_super_admin",
};

export default function AccountScreen() {
  const { colors, isDark } = useTheme();
  const t = useT();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const session = useSession();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(false);

  const [editVisible, setEditVisible] = useState(false);
  const [editName, setEditName] = useState("");
  const [editOrg, setEditOrg] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editDate, setEditDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [editAddress, setEditAddress] = useState("");
  const [editLoading, setEditLoading] = useState(false);
  const [avatarLoading, setAvatarLoading] = useState(false);

  const [pwVisible, setPwVisible] = useState(false);
  const [pwCurrent, setPwCurrent] = useState("");
  const [pwNew, setPwNew] = useState("");
  const [pwConfirm, setPwConfirm] = useState("");
  const [pwLoading, setPwLoading] = useState(false);

  const [notifPrefs, setNotifPrefs] = useState<{
    new_research_push_enabled: boolean;
    comment_push_enabled: boolean;
    system_push_enabled: boolean;
    new_blog_push_enabled: boolean;
  } | null>(null);

  useEffect(() => {
    if (session) {
      getMyProfile().then(setProfile);
      getNotificationPreferences().then(setNotifPrefs);
    }
  }, [session]);

  if (session === undefined) return null;

  if (!session) {
    return (
      <View style={styles.container}>
        <StatusBar style={isDark ? "light" : "dark"} />
        <View style={styles.header}>
          <Text style={styles.headerTitle}>{t("tab_settings")}</Text>
          <PressableScale accessibilityLabel={t('notif_title')}
            onPress={() => router.push("/notifications" as any)}
            style={styles.notifBtn}
          >
            <Ionicons
              name="notifications-outline"
              size={22}
              color={colors.primary}
            />
          </PressableScale>
        </View>
        <ScrollView contentContainerStyle={styles.scroll}>
          {/* Login/Register Card */}
          <View style={styles.loginCard}>
            <View style={styles.loginCardIcon}>
              <Ionicons
                name="person-circle-outline"
                size={48}
                color={colors.primary}
              />
            </View>
            <Text style={styles.loginCardTitle}>{t("account_guest")}</Text>
            <Text style={styles.loginCardSub}>{t("account_guest_sub")}</Text>
            <PressableScale
              style={styles.loginCardBtn}
              onPress={() => router.push("/(auth)/login")}
            >
              <Text style={styles.loginCardBtnText}>{t("login_btn")}</Text>
            </PressableScale>
            <PressableScale
              style={styles.loginCardBtnOutline}
              onPress={() => router.push("/(auth)/register")}
            >
              <Text style={styles.loginCardBtnOutlineText}>
                {t("register_btn")}
              </Text>
            </PressableScale>
          </View>

          {/* Settings card สำหรับ guest */}
          <View style={styles.menuCard}>
            <AppearanceRows />
          </View>

          {/* ── About section ── */}
          <AboutSection />
        </ScrollView>
      </View>
    );
  }

  async function handleLogout() {
    Alert.alert(t("account_logout"), t("account_logout_q"), [
      { text: t("common_cancel"), style: "cancel" },
      {
        text: t("account_logout"),
        style: "destructive",
        onPress: async () => {
          setLoading(true);
          await clearPushToken(); // ล้าง token ก่อน logout
          const { error } = await signOut();
          setLoading(false);
          if (error) {
            Alert.alert(t("common_error"), error.message);
            return;
          }
          // replace ทั้ง stack กลับไปหน้าแรก ป้องกัน back กลับมา login
          router.replace("/(tabs)" as any);
        },
      },
    ]);
  }

  async function handleDeleteAccount() {
    Alert.alert(t("account_delete"), t("account_delete_warn"), [
      { text: t("common_cancel"), style: "cancel" },
      {
        text: t("account_delete"),
        style: "destructive",
        onPress: async () => {
          await clearPushToken();
          const { error } = await supabase.rpc("delete_own_account");
          if (error) {
            Alert.alert(t("common_error"), error.message);
            return;
          }
          await signOut();
          router.replace("/(tabs)" as any);
        },
      },
    ]);
  }

  function openEdit() {
    setEditName(profile?.full_name ?? "");
    setEditOrg(profile?.organization_name ?? "");
    setEditPhone(profile?.phone ?? "");
    setEditDate(
      profile?.date_of_birth ? parseYMD(profile.date_of_birth) : null,
    );
    setEditAddress(profile?.address ?? "");
    setEditVisible(true);
  }

  async function saveProfile() {
    setEditLoading(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setEditLoading(false);
      Alert.alert(t("common_error"), t("common_no_user"));
      return;
    }
    const dateOfBirth = editDate ? formatYMD(editDate) : null;
    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: editName.trim(),
        organization_name: editOrg.trim(),
        phone: editPhone.trim() || null,
        date_of_birth: dateOfBirth,
        address: editAddress.trim() || null,
      })
      .eq("id", user.id);
    setEditLoading(false);
    if (error) {
      Alert.alert(t("common_error"), t("common_save_error"));
      return;
    }
    setProfile((p) =>
      p
        ? {
            ...p,
            full_name: editName.trim(),
            organization_name: editOrg.trim(),
            phone: editPhone.trim() || null,
            date_of_birth: dateOfBirth,
            address: editAddress.trim() || null,
          }
        : p,
    );
    setEditVisible(false);
  }

  async function pickAndUploadAvatar() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(t("common_error"), t("account_avatar_permission"));
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.8,
      allowsEditing: true,
      aspect: [1, 1],
    });
    if (result.canceled || !result.assets[0]) return;

    const asset = result.assets[0];
    const mimeType = asset.mimeType ?? "image/jpeg";

    setAvatarLoading(true);
    const { url, error } = await uploadAvatar(asset.uri, mimeType);
    setAvatarLoading(false);

    if (error || !url) {
      Alert.alert(t("common_error"), t("account_avatar_error"));
      return;
    }
    setProfile((p) => (p ? { ...p, avatar_url: url } : p));
  }

  async function changePassword() {
    if (!pwCurrent) {
      Alert.alert(t("common_error"), t("common_pw_req"));
      return;
    }
    if (!pwNew || pwNew.length < 8) {
      Alert.alert(t("common_error"), t("val_pw_short"));
      return;
    }
    if (pwNew !== pwConfirm) {
      Alert.alert(t("common_error"), t("val_pw_mismatch"));
      return;
    }
    setPwLoading(true);

    // ຢືນຢັນຕົວຕົນດ້ວຍລະຫັດຜ່ານປັດຈຸບັນກ່ອນ — supabase.auth.updateUser() ບໍ່ໄດ້ກວດສອບໃຫ້ເອງ
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user?.email) {
      setPwLoading(false);
      Alert.alert(t("common_error"), t("common_auth_error"));
      return;
    }
    const { error: reauthError } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: pwCurrent,
    });
    if (reauthError) {
      setPwLoading(false);
      Alert.alert(t("common_error"), t("common_pw_wrong"));
      return;
    }

    const { error } = await supabase.auth.updateUser({ password: pwNew });
    setPwLoading(false);
    if (error) {
      Alert.alert(t("common_error"), t("common_pw_error"));
      return;
    }
    Alert.alert(t("common_success"), t("common_pw_changed"));
    setPwVisible(false);
    setPwCurrent("");
    setPwNew("");
    setPwConfirm("");
  }

  return (
    <View style={styles.container}>
      <StatusBar style={isDark ? "light" : "dark"} />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t("account_title")}</Text>
        <PressableScale accessibilityLabel={t('notif_title')}
          onPress={() => router.push("/notifications" as any)}
          style={styles.notifBtn}
        >
          <Ionicons
            name="notifications-outline"
            size={22}
            color={colors.primary}
          />
        </PressableScale>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        <FadeInView style={styles.fadeGroup}>
          <View style={styles.profileCard}>
            <PressableScale
              onPress={pickAndUploadAvatar}
              disabled={avatarLoading}
              style={styles.avatarWrap}
            >
              <UserAvatar
                uri={profile?.avatar_url}
                seed={session.user.id}
                size={64}
                transition={200}
              />
              <View style={styles.avatarEditBadge}>
                <Ionicons name="camera" size={12} color={colors.text.inverse} />
              </View>
            </PressableScale>
            <View style={styles.profileInfo}>
              <Text style={styles.fullName}>
                {profile?.full_name ?? t("account_no_name")}
              </Text>
              <Text style={styles.email}>{profile?.email ?? "—"}</Text>
              {profile?.role && (
                <View style={styles.roleBadge}>
                  <Text style={styles.roleText}>
                    {ROLE_KEYS[profile.role] ? t(ROLE_KEYS[profile.role]) : profile.role}
                  </Text>
                </View>
              )}
            </View>
            <PressableScale accessibilityLabel={t('account_edit')} style={styles.editProfileBtn} onPress={openEdit}>
              <Ionicons
                name="pencil-outline"
                size={18}
                color={colors.primary}
              />
            </PressableScale>
          </View>

          {profile?.organization_name && (
            <View style={styles.infoRow}>
              <Ionicons
                name="business-outline"
                size={18}
                color={colors.primary}
              />
              <Text style={styles.infoText}>{profile.organization_name}</Text>
            </View>
          )}

          <View style={styles.menuCard}>
            <PressableScale
              style={styles.menuItem}
              onPress={() => router.push("/favorites" as any)}
            >
              <Ionicons name="heart-outline" size={20} color={colors.primary} />
              <Text style={styles.menuText}>{t("tab_favorites")}</Text>
              <Ionicons
                name="chevron-forward"
                size={16}
                color={colors.text.muted}
              />
            </PressableScale>
            <View style={styles.divider} />
            <PressableScale
              style={styles.menuItem}
              onPress={() => router.push("/history" as any)}
            >
              <Ionicons name="time-outline" size={20} color={colors.primary} />
              <Text style={styles.menuText}>{t("account_history")}</Text>
              <Ionicons
                name="chevron-forward"
                size={16}
                color={colors.text.muted}
              />
            </PressableScale>
            <View style={styles.divider} />
            <PressableScale
              style={styles.menuItem}
              onPress={() => setPwVisible(true)}
            >
              <Ionicons
                name="lock-closed-outline"
                size={20}
                color={colors.primary}
              />
              <Text style={styles.menuText}>{t("account_change_pw")}</Text>
              <Ionicons
                name="chevron-forward"
                size={16}
                color={colors.text.muted}
              />
            </PressableScale>
            <View style={styles.divider} />
            <AppearanceRows />

            {/* Notification settings */}
            {notifPrefs && (
              <>
                <View style={styles.divider} />
                <View style={styles.menuItem}>
                  <Ionicons
                    name="notifications-outline"
                    size={20}
                    color={colors.primary}
                  />
                  <Text style={styles.menuText}>{t("notif_settings")}</Text>
                </View>
                {[
                  {
                    key: "new_research_push_enabled" as const,
                    label: t("notif_new_research"),
                  },
                  {
                    key: "new_blog_push_enabled" as const,
                    label: t("notif_new_blog"),
                  },
                  {
                    key: "comment_push_enabled" as const,
                    label: t("notif_comment"),
                  },
                  {
                    key: "system_push_enabled" as const,
                    label: t("notif_system"),
                  },
                ].map((item) => (
                  <View
                    key={item.key}
                    style={[styles.menuItem, { paddingLeft: spacing.xl }]}
                  >
                    <Text
                      style={[
                        styles.menuText,
                        { flex: 1, color: colors.text.secondary },
                      ]}
                    >
                      {item.label}
                    </Text>
                    <Switch
                      value={notifPrefs[item.key]}
                      onValueChange={async (val) => {
                        setNotifPrefs((prev) =>
                          prev ? { ...prev, [item.key]: val } : prev,
                        );
                        await updateNotificationPreference(item.key, val);
                      }}
                      trackColor={{
                        false: colors.border,
                        true: colors.primary + "80",
                      }}
                      thumbColor={
                        notifPrefs[item.key]
                          ? colors.primary
                          : colors.text.muted
                      }
                    />
                  </View>
                ))}
              </>
            )}
          </View>

          {/* ── About section ── */}
          <AboutSection>
            <View style={styles.divider} />
            <PressableScale
              style={styles.menuItem}
              onPress={handleDeleteAccount}
            >
              <Ionicons name="trash-outline" size={20} color={colors.error} />
              <Text style={[styles.menuText, { color: colors.error }]}>
                {t("account_delete")}
              </Text>
            </PressableScale>
          </AboutSection>

          <Button
            title={t("account_logout")}
            onPress={handleLogout}
            loading={loading}
            variant="outline"
            style={styles.logoutBtn}
          />
        </FadeInView>
      </ScrollView>

      {/* Edit Profile Modal */}
      <EditProfileModal
        editVisible={editVisible}
        setEditVisible={setEditVisible}
        editName={editName}
        setEditName={setEditName}
        editOrg={editOrg}
        setEditOrg={setEditOrg}
        editPhone={editPhone}
        setEditPhone={setEditPhone}
        editDate={editDate}
        setEditDate={setEditDate}
        showDatePicker={showDatePicker}
        setShowDatePicker={setShowDatePicker}
        editAddress={editAddress}
        setEditAddress={setEditAddress}
        editLoading={editLoading}
        saveProfile={saveProfile}
      />

      {/* Change Password Modal */}
      <ChangePasswordModal
        pwVisible={pwVisible}
        setPwVisible={setPwVisible}
        pwCurrent={pwCurrent}
        setPwCurrent={setPwCurrent}
        pwNew={pwNew}
        setPwNew={setPwNew}
        pwConfirm={pwConfirm}
        setPwConfirm={setPwConfirm}
        pwLoading={pwLoading}
        changePassword={changePassword}
      />
    </View>
  );
}

function createStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    ...createMenuStyles(colors),
    container: { flex: 1, backgroundColor: colors.background },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.xxl,
      paddingBottom: spacing.md,
      backgroundColor: colors.surface,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    headerTitle: { ...typography.h3, color: colors.text.primary },
    notifBtn: {
      width: 44,
      height: 44,
      borderRadius: radius.md,
      backgroundColor: colors.primaryLight,
      alignItems: "center",
      justifyContent: "center",
    },
    scroll: { padding: spacing.lg, gap: spacing.md },
    fadeGroup: { gap: spacing.md },
    profileCard: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.md,
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      padding: spacing.lg,
      borderWidth: 1,
      borderColor: colors.border,
      ...shadows.sm,
    },
    avatarWrap: {
      position: "relative",
    },
    avatarEditBadge: {
      position: "absolute",
      bottom: -2,
      right: -2,
      width: 22,
      height: 22,
      borderRadius: 11,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 2,
      borderColor: colors.surface,
    },
    profileInfo: { flex: 1, gap: 4 },
    fullName: { ...typography.h3, color: colors.text.primary },
    email: { ...typography.bodySmall, color: colors.text.secondary },
    roleBadge: {
      alignSelf: "flex-start",
      backgroundColor: colors.primaryLight,
      borderRadius: radius.full,
      paddingHorizontal: spacing.sm,
      paddingVertical: 2,
      marginTop: 4,
    },
    roleText: { ...typography.caption, color: colors.primary },
    infoRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.sm,
      backgroundColor: colors.surface,
      borderRadius: radius.md,
      padding: spacing.md,
      borderWidth: 1,
      borderColor: colors.border,
    },
    infoText: { ...typography.body, color: colors.text.secondary, flex: 1 },
    logoutBtn: { borderColor: colors.error },
    loginCard: {
      backgroundColor: colors.surface,
      borderRadius: radius.xl,
      padding: spacing.lg,
      alignItems: "center",
      gap: spacing.sm,
      borderWidth: 1,
      borderColor: colors.border,
      ...shadows.sm,
    },
    loginCardIcon: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: colors.primaryLight,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: spacing.xs,
    },
    loginCardTitle: { ...typography.h3, color: colors.text.primary },
    loginCardSub: {
      ...typography.bodySmall,
      color: colors.text.secondary,
      textAlign: "center",
    },
    loginCardBtn: {
      width: "100%",
      height: 48,
      borderRadius: radius.md,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
      marginTop: spacing.xs,
    },
    loginCardBtnText: { ...typography.label, color: colors.text.inverse },
    loginCardBtnOutline: {
      width: "100%",
      height: 48,
      borderRadius: radius.md,
      borderWidth: 1.5,
      borderColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    loginCardBtnOutlineText: { ...typography.label, color: colors.primary },
    editProfileBtn: {
      position: "absolute",
      top: spacing.md,
      right: spacing.md,
      padding: spacing.xs,
    },
  });
}
