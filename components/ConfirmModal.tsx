import React from "react";
import { Modal, Pressable, StyleSheet, View } from "react-native";
import { theme } from "../theme/theme";
import { Text } from "./AppText";

type ConfirmModalProps = {
  visible: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmModal({
  visible,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text weight="bold" style={styles.title}>
            {title}
          </Text>
          <Text weight="medium" style={styles.msg}>
            {message}
          </Text>

          <View style={styles.row}>
            <Pressable onPress={onCancel} style={[styles.btn, styles.btnGhost]}>
              <Text
                weight="medium"
                style={[styles.btnText, styles.btnTextGhost]}
              >
                {cancelText}
              </Text>
            </Pressable>
            <Pressable
              onPress={onConfirm}
              style={[styles.btn, styles.btnSolid]}
            >
              <Text
                weight="medium"
                style={[styles.btnText, styles.btnTextSolid]}
              >
                {confirmText}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    alignItems: "center",
    justifyContent: "center",
    padding: theme.spacing(3),
  },
  card: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    padding: theme.spacing(3),
  },
  title: { fontSize: 18, fontWeight: "800", color: theme.colors.text },
  msg: {
    marginTop: theme.spacing(1),
    color: theme.colors.muted,
    fontSize: 14,
    lineHeight: 20,
  },
  row: {
    flexDirection: "row",
    gap: theme.spacing(2),
    marginTop: theme.spacing(3),
  },
  btn: {
    flex: 1,
    borderRadius: theme.radius.pill,
    paddingVertical: theme.spacing(1.5),
    alignItems: "center",
  },
  btnGhost: { backgroundColor: theme.colors.accentSoft },
  btnSolid: { backgroundColor: theme.colors.accent },
  btnText: { fontWeight: "800" },
  btnTextGhost: { color: theme.colors.text },
  btnTextSolid: { color: "#fff" },
});
