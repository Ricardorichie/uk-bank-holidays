import { router, useLocalSearchParams } from "expo-router";
import React, { useMemo, useState } from "react";
import { Alert, Pressable, StyleSheet, TextInput, View } from "react-native";
import { Text } from "../../components/AppText";
import { ConfirmModal } from "../../components/ConfirmModal";
import { validateDateWithinWindow, validateTitle } from "../../core/validation";
import { useHolidays } from "../../state/HolidaysContext";
import { Sizing } from "../../theme";
import { theme } from "../../theme/theme";

export default function EditHoliday() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, editHoliday, deleteHoliday } = useHolidays();

  const holiday = useMemo(
    () => state.all.find((h) => h.id === id),
    [id, state.all],
  );

  const [title, setTitle] = useState(holiday?.title ?? "");
  const [dateISO, setDateISO] = useState(holiday?.dateISO ?? "");
  const [errors, setErrors] = useState<{ title?: string; dateISO?: string }>(
    {},
  );
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (!holiday) {
    return (
      <View style={styles.container}>
        <Text variant="title" weight="bold" style={styles.h1}>
          Holiday not found
        </Text>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  const runValidation = () => {
    const tErr = validateTitle(title);
    const dErr = validateDateWithinWindow(dateISO, new Date());
    const next = { title: tErr ?? undefined, dateISO: dErr ?? undefined };
    setErrors(next);
    return !tErr && !dErr;
  };

  const onSavePress = () => {
    if (!runValidation()) return;
    setConfirmOpen(true);
  };

  const onConfirmSave = () => {
    setConfirmOpen(false);
    editHoliday(holiday.id, title.trim(), dateISO);
    router.back();
  };

  const onDelete = () => {
    Alert.alert("Delete holiday?", "This removes it from the list.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          deleteHoliday(holiday.id);
          router.back();
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn}>
          <Text weight="bold" style={styles.icon}>
            ←
          </Text>
        </Pressable>
        <Text weight="bold" style={styles.title}>
          Edit Holiday
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <Text weight="medium" style={styles.sub}>
        Personalize your bank holiday entry
      </Text>

      <View style={styles.card}>
        <Text weight="medium" style={styles.label}>
          HOLIDAY NAME
        </Text>
        <View style={styles.inputWrap}>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Holiday name"
            placeholderTextColor="rgba(0,0,0,0.3)"
            style={styles.input}
          />
        </View>
        {errors.title ? <Text style={styles.err}>{errors.title}</Text> : null}

        <Text style={[styles.label, { marginTop: theme.spacing(3) }]}>
          DATE
        </Text>
        <View style={styles.inputWrap}>
          <TextInput
            value={dateISO}
            onChangeText={setDateISO}
            placeholder="YYYY-MM-DD"
            placeholderTextColor="rgba(0,0,0,0.3)"
            style={styles.input}
            autoCapitalize="none"
          />
        </View>
        {errors.dateISO ? (
          <Text style={styles.err}>{errors.dateISO}</Text>
        ) : null}

        {/* This doesn't do anything, just a placeholder to make the UI look good */}
        <Text style={[styles.label, { marginTop: theme.spacing(3) }]}>
          NOTES (OPTIONAL)
        </Text>
        <View
          style={[styles.inputWrap, { height: 110, alignItems: "flex-start" }]}
        >
          <Text style={{ color: "rgba(0,0,0,0.25)" }}>Add your plans...</Text>
        </View>

        <Pressable onPress={onDelete} style={styles.deleteBtn}>
          <Text style={styles.deleteText}>Delete Holiday</Text>
        </Pressable>
      </View>

      <Pressable onPress={onSavePress} style={styles.saveBtn}>
        <Text style={styles.saveText} weight="bold">
          Save Changes
        </Text>
      </Pressable>

      <ConfirmModal
        visible={confirmOpen}
        title="Save changes?"
        message="Please confirm you want to update this holiday."
        confirmText="Save"
        cancelText="Cancel"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={onConfirmSave}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingTop: theme.spacing(7),
    paddingHorizontal: theme.spacing(3),
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: theme.radius.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.05)",
  },
  icon: { fontSize: Sizing.x18 },
  title: { fontSize: Sizing.x18, color: theme.colors.text },
  sub: {
    marginTop: theme.spacing(2),
    color: theme.colors.muted,
  },
  card: {
    marginTop: theme.spacing(3),
    backgroundColor: "#fff",
    borderRadius: theme.radius.md,
    padding: theme.spacing(3),
    borderWidth: 1,
    borderColor: theme.colors.border,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 12 },
    elevation: 2,
  },
  label: {
    color: "rgba(0,0,0,0.55)",
    fontFamily: "Satoshi-Medium",
    letterSpacing: 0.5,
  },
  inputWrap: {
    marginTop: theme.spacing(2),
    backgroundColor: "rgba(17,17,17,0.06)",
    borderRadius: theme.radius.md,
    paddingHorizontal: theme.spacing(2),
    height: 54,
    justifyContent: "center",
  },
  input: { fontSize: Sizing.x16, color: theme.colors.text },
  err: {
    marginTop: theme.spacing(1),
    color: theme.colors.danger,
  },
  deleteBtn: {
    marginTop: theme.spacing(4),
    backgroundColor: "rgba(217,45,32,0.10)",
    borderRadius: theme.radius.lg,
    paddingVertical: theme.spacing(2),
    alignItems: "center",
  },
  deleteText: { color: theme.colors.danger },
  saveBtn: {
    marginTop: theme.spacing(3),
    marginBottom: theme.spacing(3),
    backgroundColor: theme.colors.accent,
    borderRadius: theme.radius.md,
    paddingVertical: theme.spacing(2.2),
    alignItems: "center",
  },
  saveText: { color: "#fff", fontSize: Sizing.x16 },
  backBtn: {
    marginTop: theme.spacing(3),
    backgroundColor: theme.colors.accent,
    padding: theme.spacing(2),
    borderRadius: theme.radius.lg,
    alignItems: "center",
  },
  backText: { color: "#fff" },
  h1: { fontSize: Sizing.x20 + Sizing.x2 },
});
