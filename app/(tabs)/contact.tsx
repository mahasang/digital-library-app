import { radius, shadows, spacing, typography } from "@/constants/theme";
import { useT } from "@/contexts/LanguageContext";
import { useTheme } from "@/hooks/useTheme";
import { supabase } from "@/lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import { Fragment, useMemo, useState } from "react";
import { ActivityIndicator, Alert, Linking, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { Text } from "@/components/ui/Text";
import { PressableScale } from "@/components/ui/PressableScale";

export default function ContactScreen() {
  const { colors } = useTheme();
  const t = useT();
  const styles = useMemo(() => createStyles(colors), [colors]);

  // ── Form state ──
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const contacts = [
    {
      icon: "mail-outline",
      title: t("contact_email"),
      sub: "info@digitallibrary.la",
      action: () => Linking.openURL("mailto:info@digitallibrary.la"),
    },
    {
      icon: "call-outline",
      title: t("contact_phone"),
      sub: "+856 20 XXXX XXXX",
      action: () => Linking.openURL("tel:+85620XXXXXXXX"),
    },
    {
      icon: "globe-outline",
      title: t("contact_website"),
      sub: "digital-library-sls.vercel.app",
      action: () => Linking.openURL("https://digital-library-sls.vercel.app"),
    },
    {
      icon: "logo-facebook",
      title: "Facebook",
      sub: "Digital Library Lao",
      action: () => Linking.openURL("https://facebook.com"),
    },
    {
      icon: "chatbubble-outline",
      title: "LINE",
      sub: "@digitallibrary",
      action: () => Linking.openURL("https://line.me"),
    },
  ];

  const hours = [
    { day: t("hours_mon_fri"), time: "08:00 – 17:00" },
    { day: t("hours_sat"), time: "08:00 – 12:00" },
    { day: t("hours_sun"), time: t("hours_closed") },
  ];

  async function handleSend() {
    if (
      !firstName.trim() ||
      !lastName.trim() ||
      !email.trim() ||
      !message.trim()
    ) {
      Alert.alert("", t("contact_form_required"));
      return;
    }
    setSending(true);
    try {
      const { error } = await supabase.from("contact_messages").insert({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        email: email.trim(),
        phone: phone.trim() || null,
        message: message.trim(),
      });
      if (error) throw error;
      setSent(true);
      setFirstName("");
      setLastName("");
      setEmail("");
      setPhone("");
      setMessage("");
    } catch {
      Alert.alert("", t("contact_form_error"));
    } finally {
      setSending(false);
    }
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t("contact_title")}</Text>
        <Text style={styles.headerSub}>{t("contact_sub")}</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* ── ช่องทางติดต่อ ── */}
        <Text style={styles.sectionLabel}>{t("contact_channels")}</Text>
        <View style={styles.card}>
          {contacts.map((c, i) => (
            <Fragment key={c.title}>
              <PressableScale style={styles.item} onPress={c.action}>
                <View style={styles.iconBox}>
                  <Ionicons
                    name={c.icon as any}
                    size={20}
                    color={colors.primary}
                  />
                </View>
                <View style={styles.itemText}>
                  <Text style={styles.itemTitle}>{c.title}</Text>
                  <Text style={styles.itemSub}>{c.sub}</Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color={colors.text.muted}
                />
              </PressableScale>
              {i < contacts.length - 1 && <View style={styles.divider} />}
            </Fragment>
          ))}
        </View>

        {/* ── Contact Form ── */}
        <Text style={styles.sectionLabel}>{t("contact_form_title")}</Text>
        <View style={styles.card}>
          <View style={styles.formInner}>
            {sent ? (
              <View style={styles.successBox}>
                <Ionicons
                  name="checkmark-circle"
                  size={40}
                  color={colors.primary}
                />
                <Text style={styles.successText}>
                  {t("contact_form_success")}
                </Text>
                <PressableScale
                  onPress={() => setSent(false)}
                  style={styles.sendBtn}
                >
                  <Text style={styles.sendBtnText}>
                    {t("contact_form_send")}
                  </Text>
                </PressableScale>
              </View>
            ) : (
              <>
                <View style={styles.row}>
                  <View style={styles.halfField}>
                    <Text style={styles.fieldLabel}>
                      {t("contact_form_firstname")} *
                    </Text>
                    <TextInput
                      style={styles.input}
                      value={firstName}
                      onChangeText={setFirstName}
                      placeholder={t("contact_form_firstname")}
                      placeholderTextColor={colors.text.muted}
                      editable={!sending}
                    />
                  </View>
                  <View style={styles.halfField}>
                    <Text style={styles.fieldLabel}>
                      {t("contact_form_lastname")} *
                    </Text>
                    <TextInput
                      style={styles.input}
                      value={lastName}
                      onChangeText={setLastName}
                      placeholder={t("contact_form_lastname")}
                      placeholderTextColor={colors.text.muted}
                      editable={!sending}
                    />
                  </View>
                </View>

                <Text style={styles.fieldLabel}>
                  {t("contact_form_email")} *
                </Text>
                <TextInput
                  style={styles.input}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="example@gmail.com"
                  placeholderTextColor={colors.text.muted}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  editable={!sending}
                />

                <Text style={styles.fieldLabel}>{t("contact_form_phone")}</Text>
                <TextInput
                  style={styles.input}
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="+856 20 XXXX XXXX"
                  placeholderTextColor={colors.text.muted}
                  keyboardType="phone-pad"
                  editable={!sending}
                />

                <Text style={styles.fieldLabel}>
                  {t("contact_form_message")} *
                </Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={message}
                  onChangeText={setMessage}
                  placeholder={t("contact_form_message")}
                  placeholderTextColor={colors.text.muted}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                  editable={!sending}
                />

                <PressableScale
                  style={[styles.sendBtn, sending && styles.sendBtnDisabled]}
                  onPress={handleSend}
                  disabled={sending}
                >
                  {sending ? (
                    <ActivityIndicator color={colors.text.inverse} size="small" />
                  ) : (
                    <Text style={styles.sendBtnText}>
                      {t("contact_form_send")}
                    </Text>
                  )}
                </PressableScale>
              </>
            )}
          </View>
        </View>

        {/* ── เวลาทำการ ── */}
        <Text style={styles.sectionLabel}>{t("contact_hours")}</Text>
        <View style={styles.card}>
          {hours.map((h, i) => (
            <Fragment key={h.day}>
              <View style={styles.item}>
                <View style={styles.iconBox}>
                  <Ionicons
                    name="time-outline"
                    size={20}
                    color={colors.primary}
                  />
                </View>
                <Text style={styles.itemTitle}>{h.day}</Text>
                <Text style={[styles.itemSub, { marginLeft: "auto" as any }]}>
                  {h.time}
                </Text>
              </View>
              {i < hours.length - 1 && <View style={styles.divider} />}
            </Fragment>
          ))}
        </View>

        {/* ── ที่อยู่ / Map ── */}
        <Text style={styles.sectionLabel}>{t("contact_location")}</Text>
        <PressableScale
          style={styles.mapCard}
          onPress={() =>
            Linking.openURL("https://maps.google.com/?q=Vientiane,Laos")
          }
        >
          <View style={styles.mapPlaceholder}>
            <Ionicons name="map-outline" size={48} color={colors.primary} />
          </View>
          <View style={styles.mapInfo}>
            <View style={styles.iconBox}>
              <Ionicons
                name="location-outline"
                size={20}
                color={colors.primary}
              />
            </View>
            <View style={styles.itemText}>
              <Text style={styles.itemTitle}>{t("contact_vientiane")}</Text>
              <Text style={styles.itemSub}>{t("contact_open_map")}</Text>
            </View>
          </View>
        </PressableScale>
      </ScrollView>
    </View>
  );
}

function createStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
      backgroundColor: colors.primary,
      paddingTop: spacing.xxl,
      paddingBottom: spacing.lg,
      paddingHorizontal: spacing.lg,
    },
    headerTitle: { ...typography.h2, color: colors.text.inverse },
    headerSub: {
      ...typography.body,
      color: "rgba(255,255,255,0.8)",
      marginTop: 4,
    },
    scroll: {
      padding: spacing.lg,
      gap: spacing.sm,
      paddingBottom: spacing.xxl,
    },
    sectionLabel: {
      ...typography.label,
      color: colors.text.secondary,
      marginTop: spacing.sm,
      marginBottom: spacing.xs,
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
      ...shadows.sm,
    },
    item: {
      flexDirection: "row",
      alignItems: "center",
      padding: spacing.md,
      gap: spacing.md,
    },
    iconBox: {
      width: 40,
      height: 40,
      borderRadius: radius.md,
      backgroundColor: colors.primaryLight,
      alignItems: "center",
      justifyContent: "center",
    },
    itemText: { flex: 1 },
    itemTitle: { ...typography.label, color: colors.text.primary },
    itemSub: {
      ...typography.caption,
      color: colors.text.secondary,
      marginTop: 2,
    },
    divider: {
      height: 1,
      backgroundColor: colors.border,
      marginHorizontal: spacing.md,
    },
    mapCard: {
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
      ...shadows.sm,
    },
    mapPlaceholder: {
      height: 120,
      backgroundColor: colors.primaryLight,
      alignItems: "center",
      justifyContent: "center",
    },
    mapInfo: {
      flexDirection: "row",
      alignItems: "center",
      padding: spacing.md,
      gap: spacing.md,
    },
    // ── Form ──
    formInner: { padding: spacing.md, gap: spacing.sm },
    row: { flexDirection: "row", gap: spacing.sm },
    halfField: { flex: 1 },
    fieldLabel: {
      ...typography.caption,
      color: colors.text.secondary,
      marginBottom: 4,
    },
    input: {
      borderWidth: 1.5,
      borderColor: colors.border,
      borderRadius: radius.md,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      ...typography.body,
      color: colors.text.primary,
      backgroundColor: colors.background,
      marginBottom: spacing.sm,
    },
    textArea: { height: 100, textAlignVertical: "top" },
    sendBtn: {
      backgroundColor: colors.primary,
      borderRadius: radius.md,
      paddingVertical: spacing.md,
      alignItems: "center",
      marginTop: spacing.xs,
    },
    sendBtnDisabled: { opacity: 0.6 },
    sendBtnText: { ...typography.label, color: colors.text.inverse },
    successBox: {
      alignItems: "center",
      gap: spacing.md,
      paddingVertical: spacing.lg,
    },
    successText: {
      ...typography.body,
      color: colors.text.primary,
      textAlign: "center",
    },
  });
}
